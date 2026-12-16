import { CATALOG_MAP } from '../constants/starterData';
import type { GridSize, PlacedFurniture, SceneAgent, TutorialStep } from '../types/game';
import { createCustomerAgent, createPedestrianAgent } from './agentFactory';
import { computePopularitySpawnMultiplier } from './customerReviews';
import { hasKyotoMoonLantern, hasParisCounterStocked } from './simExclusiveHelpers';
import { isNordicLighthouseRushEligible } from './v224Mechanics';

// ============================================================================
// BỘ ĐIỀU PHỐI SINH KHÁCH & KHÁCH BỘ HÀNH V2.2.4 (THÊM HẢI ĐĂNG BẮC ÂU GỌI 3 KHÁCH)
// ============================================================================

export interface SpawnerTimers {
  spawnCooldown: number;
  pedestrianCooldown: number;
  nobleSummonCooldown: number;
  parisAromaCooldown: number;
  lighthouseCooldown: number;
  nextCustomerSeq: number;
}

export function tickRestaurantSpawners(
  timers: SpawnerTimers,
  agents: SceneAgent[],
  dt: number,
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  popularity: number,
  tutorialStep: TutorialStep,
  doubleSpawnActive: boolean
): void {
  if (tutorialStep === 'done' || tutorialStep >= 3) {
    timers.pedestrianCooldown -= dt;
    if (timers.pedestrianCooldown <= 0) {
      let pedCount = 0;
      for (let i = 0; i < agents.length; i++) {
        if (agents[i].kind === 'pedestrian') pedCount++;
      }
      if (pedCount < 3) {
        timers.pedestrianCooldown = 3.2;
        agents.push(createPedestrianAgent(timers.nextCustomerSeq++, gridSize));
      }
    }
  }

  let totalCounterPlates = 0;
  let chairCount = 0;
  for (let i = 0; i < furniture.length; i++) {
    const f = furniture[i];
    const cat = CATALOG_MAP.get(f.itemId)?.category;
    if (cat === 'counter') totalCounterPlates += f.counterState?.servingsRemaining ?? 0;
    else if (cat === 'chair') chairCount++;
  }
  if (totalCounterPlates <= 0 || chairCount === 0 || (tutorialStep !== 'done' && tutorialStep < 3)) {
    return;
  }

  let activeCust = 0;
  let hasWaveSailor = false;
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (a.kind === 'customer') activeCust++;
    if (a.exclusiveSkillId === 'wave_noble_summon' && a.stamina > 0) hasWaveSailor = true;
  }

  if (tutorialStep === 3) {
    let dirtyTotal = 0;
    for (let i = 0; i < furniture.length; i++) dirtyTotal += furniture[i].dirtyPlates ?? 0;
    if (activeCust === 0 && dirtyTotal === 0) {
      agents.push(createCustomerAgent(timers.nextCustomerSeq++, gridSize, false));
    }
    return;
  }

  const maxCust = Math.min(20, Math.min(totalCounterPlates, Math.max(1, chairCount)));

  if (hasWaveSailor) {
    timers.nobleSummonCooldown -= dt;
    if (timers.nobleSummonCooldown <= 0 && activeCust < maxCust) {
      timers.nobleSummonCooldown = 26;
      agents.push(createCustomerAgent(timers.nextCustomerSeq++, gridSize, true));
      return;
    }
  }

  if (hasParisCounterStocked(furniture)) {
    timers.parisAromaCooldown -= dt;
    if (timers.parisAromaCooldown <= 0 && activeCust < maxCust) {
      timers.parisAromaCooldown = 20;
      agents.push(createCustomerAgent(timers.nextCustomerSeq++, gridSize, false));
      return;
    }
  }

  // Hải Đăng Cảng Bắc Âu: khi số bàn trống > 50% -> kéo tốp 3 khách cùng lúc (CD 40s)
  timers.lighthouseCooldown = Math.max(0, timers.lighthouseCooldown - dt);
  if (timers.lighthouseCooldown <= 0 && activeCust < maxCust && isNordicLighthouseRushEligible(furniture, agents)) {
    timers.lighthouseCooldown = 40;
    const toSpawn = Math.min(3, maxCust - activeCust);
    for (let k = 0; k < toSpawn; k++) {
      agents.push(createCustomerAgent(timers.nextCustomerSeq++, gridSize, false));
    }
    return;
  }

  timers.spawnCooldown -= dt;
  const baseInterval =
    Math.max(1.6, 4.4 - (popularity / 100) * 2.4) * computePopularitySpawnMultiplier(popularity);
  const kyotoFactor = hasKyotoMoonLantern(furniture) ? 0.7 : 1;
  const interval = (doubleSpawnActive ? baseInterval * 0.5 : baseInterval) * kyotoFactor;

  if (timers.spawnCooldown <= 0 && activeCust < maxCust) {
    timers.spawnCooldown = interval;
    agents.push(createCustomerAgent(timers.nextCustomerSeq++, gridSize, false));
  }
}
