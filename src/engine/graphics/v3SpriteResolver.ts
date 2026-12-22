import type { Direction, FurnitureCatalogItem, SceneAgent, SeasonId } from '../../types/game';
import { getV3SpriteFrame, preloadAtlasGroup } from './v3AtlasLoader';

// ============================================================================
// ÁNH XẠ 100% ĐỐI TƯỢNG TRONG GAME SANG MÃ SPRITE BLENDER CYCLES V3.0.0
// (Kiến trúc Lô 1, Nhân vật Chibi Lô 2, Nội thất Lô 3, 270 Món Lô 4, Bạch Kim Lô 5, Icon Lô 6)
// ============================================================================

const RADIAL_DECOR_VARIANTS = new Set<string>([
  'bonsai_pot',
  'blossom_tree',
  'lantern_stand',
  'gacha_lantern_kyoto_moon',
  'gacha_koi_rockery',
  'gacha_fountain_lion',
  'shop_decor_t5_fountain',
  'shop_decor_t2_porcelain',
  'shop_decor_t3_marble_urn',
  'shop_decor_t4_column',
  'shop_decor_t5_ice_sculpture',
  'gacha_decor_venice_chandelier',
  'gacha_decor_celestial_orb',
  'ach_decor_michelin_trophy',
  'gacha_decor_nordic_lighthouse',
  'gacha_decor_fiesta_pinata',
]);

const RADIAL_SEASONAL_IDS = new Set<string>([
  'sdec_xmas_tree',
  'sdec_ny_firework',
  'sdec_tet_blossom',
  'sdec_val_candle',
  'sdec_304_lotus',
  'sdec_ma_lantern',
  'sdec_ma_moon',
  'sdec_hal_lamp',
]);

const RADIAL_TABLE_VARIANTS = new Set<string>([
  'round_table',
  'gacha_table_parasol',
  'gacha_table_santorini_dome',
  'gacha_table_morocco_lantern',
]);

const RADIAL_PLATINUM_IDS = new Set<string>([
  'plat_fame_star_pedestal',
  'plat_fame_jade_fountain',
]);

export function resolveFurnitureV3SpriteId(item: FurnitureCatalogItem, rot: Direction): string {
  if (item.id.startsWith('plat_fame_')) {
    preloadAtlasGroup('lot5_platinum');
    const r = RADIAL_PLATINUM_IDS.has(item.id) ? 0 : rot;
    return `plat_${item.id}_r${r}`;
  }

  // Lazy-load đúng nhóm Atlas theo phân loại vật phẩm đang hiện trên màn
  if (item.gachaRarity || item.isAchievementExclusive) {
    preloadAtlasGroup('lot3_excl');
  } else if (item.category === 'stove' || item.category === 'counter' || item.category === 'wc') {
    preloadAtlasGroup('lot3_kitchen');
  } else if (item.category === 'table' || item.category === 'chair') {
    preloadAtlasGroup('lot3_dining');
  } else {
    preloadAtlasGroup('lot3_decor');
  }

  let effRot: Direction = rot;
  if (item.category === 'table' && item.width === 1 && item.depth === 1 && RADIAL_TABLE_VARIANTS.has(item.visualVariant)) {
    effRot = 0;
  } else if (item.category === 'decor') {
    if (RADIAL_SEASONAL_IDS.has(item.id) || RADIAL_DECOR_VARIANTS.has(item.visualVariant)) {
      effRot = 0;
    }
  }
  const candidate = `furn_${item.id}_r${effRot}`;
  if (getV3SpriteFrame(candidate)) return candidate;
  return `furn_${item.id}_r0`;
}

export function resolveDishV3SpriteId(recipeId: string): string {
  const candidate = `dish_${recipeId}`;
  const frame = getV3SpriteFrame(candidate);
  if (frame) {
    preloadAtlasGroup(frame.sheetId.startsWith('lot4_dishes_b') ? 'lot4_dishes_b' : 'lot4_dishes_a');
  } else {
    preloadAtlasGroup('lot4_dishes_a');
    preloadAtlasGroup('lot4_dishes_b');
  }
  return candidate;
}

function hashAgentIndex(id: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return h % mod;
}

export function resolveChibiV3SpriteId(
  agent: SceneAgent,
  seasonId: SeasonId | null
): string {
  let archetype = 'chibi_cust_0';

  if (agent.kind === 'owner') {
    archetype = 'chibi_owner';
  } else if (agent.kind === 'customer' || agent.kind === 'pedestrian') {
    if (agent.isNobleCustomer) {
      archetype = 'chibi_vip_noble';
    } else {
      archetype = `chibi_cust_${hashAgentIndex(agent.id, 10)}`;
    }
  } else {
    // Nhân viên: ưu tiên tạo hình Độc quyền Hòm / Bạch Kim -> Lễ hội -> Vai trò Shop
    const sk = agent.exclusiveSkillId;
    if (sk === 'imperial_gold_plate' || sk === 'double_plate_fire' || sk === 'mateo_compress_overflow6') {
      archetype = 'chibi_excl_king';
    } else if (sk === 'arthur_platinum_aura' || sk === 'henri_multitask_heal' || sk === 'wave_noble_summon') {
      archetype = 'chibi_excl_butler';
    } else if (sk === 'celestine_prism_butler' || sk === 'orion_orbital_kitchen_balance' || sk === 'elena_combo3_tip') {
      archetype = 'chibi_excl_celestial';
    } else if (sk === 'lorenzo_table_serenade' || sk === 'minhchau_clean_fortune') {
      archetype = 'chibi_excl_venice';
    } else if (sk === 'kenji_dual_prep' || sk === 'minjae_direct_table' || sk === 'bjorn_chain_pour_counter') {
      archetype = 'chibi_excl_asia';
    } else if (sk === 'radius_clean_tip' || sk === 'mai_lemongrass_exp' || sk === 'ut_hau_chain_recycle' || sk === 'yasmin_urgent_rescue') {
      archetype = 'chibi_excl_nonla';
    } else if (seasonId === 'christmas' && !agent.gachaRarity) {
      archetype = 'chibi_staff_xmas';
    } else if (seasonId === 'halloween' && !agent.gachaRarity) {
      archetype = 'chibi_staff_halloween';
    } else if (agent.kind === 'chef') {
      archetype = 'chibi_chef';
    } else if (agent.kind === 'janitor') {
      archetype = 'chibi_janitor';
    } else {
      archetype = 'chibi_waiter';
    }
  }

  const isGuest = agent.kind === 'customer' || agent.kind === 'pedestrian';
  const isWalking = agent.state === 'walking' || agent.state === 'leaving';
  const isSitting = agent.state === 'sitting' || agent.state === 'eating';
  const isWorking =
    !isGuest &&
    (Boolean(agent.carryingColor) ||
      Boolean(agent.carryingDishes?.length) ||
      Boolean(agent.platingPhase) ||
      agent.state === 'working');

  let pose: string;
  if (isGuest && isSitting) {
    pose = 'sit_eat';
  } else if (isWorking) {
    pose = 'work';
  } else if (isWalking) {
    pose = Math.floor(agent.animPhase * 6) % 2 === 0 ? 'walk_a' : 'walk_b';
  } else {
    pose = 'idle';
  }

  return `${archetype}_${pose}_r${agent.facing}`;
}
