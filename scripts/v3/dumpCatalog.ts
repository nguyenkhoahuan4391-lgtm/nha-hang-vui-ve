import fs from 'node:fs';
import path from 'node:path';
import { ALL_FURNITURE_ITEMS } from '../../src/constants/starterData';
import { ALL_EXTENDED_RECIPES } from '../../src/data/recipes';
import { createInitialStaffRoster } from '../../src/data/staffCandidates';
import { GACHA_EXCLUSIVE_STAFF } from '../../src/data/gachaExclusives';
import { ACHIEVEMENT_EXCLUSIVE_STAFF } from '../../src/data/achievementExclusives';
import { PLATINUM_FAME_FURNITURE } from '../../src/data/platinumRewardsV226';
import { SEASON_LIST } from '../../src/data/seasonalEvents';

const outDir = path.resolve(process.cwd(), 'assets/v3');
fs.mkdirSync(outDir, { recursive: true });

const floors = ALL_FURNITURE_ITEMS.filter((x) => x.category === 'floor');
const walls = ALL_FURNITURE_ITEMS.filter((x) => x.category === 'wall');
const platIds = new Set(PLATINUM_FAME_FURNITURE.map((x) => x.id));
const furniture = ALL_FURNITURE_ITEMS.filter(
  (x) => x.category !== 'floor' && x.category !== 'wall' && !platIds.has(x.id)
);

const uniqueFurnVariants = new Set(furniture.map((x) => x.visualVariant));
const staffCandidates = createInitialStaffRoster();

const furnByCat: Record<string, number> = {};
for (const f of furniture) furnByCat[f.category] = (furnByCat[f.category] ?? 0) + 1;

const recipesByCuisine: Record<string, number> = {};
for (const r of ALL_EXTENDED_RECIPES) {
  const key = r.seasonId ? 'seasonal' : r.gachaRarity ? 'gacha' : r.isAchievementExclusive ? 'achievement' : r.cuisine;
  recipesByCuisine[key] = (recipesByCuisine[key] ?? 0) + 1;
}

const dump = {
  summary: {
    floors: floors.length,
    walls: walls.length,
    furnitureItems: furniture.length,
    furnitureByCategory: furnByCat,
    uniqueFurnitureVariants: uniqueFurnVariants.size,
    platinumFameItems: PLATINUM_FAME_FURNITURE.length,
    recipes: ALL_EXTENDED_RECIPES.length,
    recipesByCuisine,
    staffCandidates: staffCandidates.length,
    gachaStaff: GACHA_EXCLUSIVE_STAFF.length,
    achievementStaff: ACHIEVEMENT_EXCLUSIVE_STAFF.length,
    seasons: SEASON_LIST.length,
  },
  floors,
  walls,
  furniture,
  platinumFame: PLATINUM_FAME_FURNITURE,
  recipes: ALL_EXTENDED_RECIPES,
  staffCandidates,
  gachaStaff: GACHA_EXCLUSIVE_STAFF,
  achievementStaff: ACHIEVEMENT_EXCLUSIVE_STAFF,
};

const outPath = path.join(outDir, 'catalog_dump.json');
fs.writeFileSync(outPath, JSON.stringify(dump, null, 2), 'utf8');
console.log(JSON.stringify(dump.summary, null, 2));
