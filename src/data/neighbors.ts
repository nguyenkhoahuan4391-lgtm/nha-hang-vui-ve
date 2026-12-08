import type {
  FloorHazard,
  GridSize,
  NeighborDailyState,
  NeighborRestaurant,
  PlacedFurniture,
} from '../types/game';

// ============================================================================
// 10 NHÀ HÀNG HÀNG XÓM AI ZING ME (LV 5 -> LV 95, ĐỦ 6 CHỦ ĐỀ & BỐ CỤC RIÊNG)
// ============================================================================

export const DAILY_HELP_LIMIT_PER_KIND = 2;
export const DAILY_TASTE_LIMIT = 1;
export const DAILY_PRANK_LIMIT = 2;

export function getTodayDayKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildNeighborLayout(
  prefix: string,
  size: GridSize,
  opts: {
    stoveId: string;
    counterId: string;
    tableId: string;
    chairId: string;
    decorA: string;
    decorB: string;
    wcId: string;
    dishA: string;
    dishB: string;
  }
): PlacedFurniture[] {
  const items: PlacedFurniture[] = [
    {
      uid: `${prefix}_st1`, itemId: opts.stoveId, gx: 1, gy: 0, rotation: 0,
      stoveState: { recipeId: opts.dishA, startedAt: 1, finishAt: 2, spoilAt: null, servingsReady: 20, status: 'cooking' },
    },
    {
      uid: `${prefix}_st2`, itemId: opts.stoveId, gx: 2, gy: 0, rotation: 0,
      stoveState: { recipeId: opts.dishB, startedAt: 1, finishAt: 2, spoilAt: null, servingsReady: 20, status: 'ready', antiSpoilProtected: true },
    },
    {
      uid: `${prefix}_ct1`, itemId: opts.counterId, gx: 4, gy: 1, rotation: 0,
      counterState: { recipeId: opts.dishA, servingsRemaining: 18, maxServings: 40, starLevel: 3, unitPrice: 85 },
    },
    {
      uid: `${prefix}_ct2`, itemId: opts.counterId, gx: 5, gy: 1, rotation: 0,
      counterState: { recipeId: opts.dishB, servingsRemaining: 16, maxServings: 40, starLevel: 4, unitPrice: 120 },
    },
    { uid: `${prefix}_dc1`, itemId: opts.decorA, gx: 0, gy: 0, rotation: 0 },
    { uid: `${prefix}_dc2`, itemId: opts.decorB, gx: 0, gy: size - 2, rotation: 0 },
    { uid: `${prefix}_wc`, itemId: opts.wcId, gx: size - 1, gy: 1, rotation: 1 },
  ];

  // Rải cụm bàn ghế thoáng đẹp theo quy mô mặt bằng quán hàng xóm
  const tableRows = size >= 14 ? [3, 6, 9] : [3, 5];
  const tableCols = size >= 12 ? [2, 5, 8] : [2, 5];
  let idx = 1;
  for (const gy of tableRows) {
    for (const gx of tableCols) {
      if (gx + 1 >= size || gy + 1 >= size) continue;
      items.push({ uid: `${prefix}_tb${idx}`, itemId: opts.tableId, gx, gy, rotation: 0, activeDishId: idx % 2 === 0 ? opts.dishA : null });
      items.push({ uid: `${prefix}_ch${idx}a`, itemId: opts.chairId, gx: gx - 1, gy, rotation: 0 });
      items.push({ uid: `${prefix}_ch${idx}b`, itemId: opts.chairId, gx: gx + 1, gy, rotation: 2 });
      idx++;
    }
  }
  return items;
}

function makeDefaultHazards(prefix: string, size: GridSize): FloorHazard[] {
  return [
    { id: `${prefix}_hz_t1`, kind: 'trash', gx: 1, gy: size - 2, seed: 0.4 },
    { id: `${prefix}_hz_t2`, kind: 'trash', gx: size - 2, gy: size - 2, seed: 1.7 },
    { id: `${prefix}_hz_r1`, kind: 'roach', gx: 3, gy: 2, seed: 2.3 },
    { id: `${prefix}_hz_r2`, kind: 'roach', gx: size - 2, gy: 2, seed: 3.9 },
  ];
}

export const AI_NEIGHBORS: readonly NeighborRestaurant[] = [
  {
    id: 'nb_01', name: 'Bếp Cô Ba Sài Gòn', ownerName: 'Cô Ba', level: 5, gridSize: 8, theme: 'vietnam',
    floorId: 'floor_vn_terracotta', wallId: 'wall_vn_cream',
    motto: 'Cơm tấm nóng hổi, trà đá miễn phí mời bà con!',
    ownerAppearance: { skinColor: '#FFE5CC', hairStyle: 'bun', hairColor: '#4A2E1B', outfitColor: '#EA580C', accentColor: '#FEF08A' },
    furniture: buildNeighborLayout('nb01', 8, {
      stoveId: 'stove_vn_clay', counterId: 'counter_vn_bamboo', tableId: 'table_vn_wood', chairId: 'chair_vn_wood',
      decorA: 'decor_bonsai', decorB: 'decor_lantern', wcId: 'wc_cozy_wood', dishA: 'vn_10', dishB: 'vn_02',
    }),
    defaultHazards: makeDefaultHazards('nb01', 8),
  },
  {
    id: 'nb_02', name: 'Quán Phở Ông Tám', ownerName: 'Ông Tám', level: 12, gridSize: 10, theme: 'vietnam',
    floorId: 'floor_vn_bat_trang', wallId: 'wall_vn_bamboo',
    motto: 'Nước phở ninh 12 tiếng thơm nức đầu ngõ!',
    ownerAppearance: { skinColor: '#F6CCA2', hairStyle: 'short', hairColor: '#57534E', outfitColor: '#B45309', accentColor: '#FFFBEB' },
    furniture: buildNeighborLayout('nb02', 10, {
      stoveId: 'stove_vn_bronze', counterId: 'counter_vn_bamboo', tableId: 'table_vn_rattan', chairId: 'chair_vn_brocade',
      decorA: 'decor_lantern', decorB: 'decor_vn_lotus', wcId: 'wc_cozy_wood', dishA: 'vn_11', dishB: 'vn_15',
    }),
    defaultHazards: makeDefaultHazards('nb02', 10),
  },
  {
    id: 'nb_03', name: 'Trà Sữa Minh Anh', ownerName: 'Minh Anh', level: 20, gridSize: 10, theme: 'sakura',
    floorId: 'floor_sakura_tatami', wallId: 'wall_sakura_blush',
    motto: 'Trà sữa trân châu đường hổ & bánh ngọt tuổi teen!',
    ownerAppearance: { skinColor: '#FFE5CC', hairStyle: 'ponytail', hairColor: '#6D3B1E', outfitColor: '#EC4899', accentColor: '#FFF1F2' },
    furniture: buildNeighborLayout('nb03', 10, {
      stoveId: 'stove_sakura_teppan', counterId: 'counter_sakura_sushi', tableId: 'table_sakura_round', chairId: 'chair_sakura_cushion',
      decorA: 'decor_lucky_cat', decorB: 'decor_sakura_tree', wcId: 'wc_sakura_shoji', dishA: 'dr_04', dishB: 'ds_10',
    }),
    defaultHazards: makeDefaultHazards('nb03', 10),
  },
  {
    id: 'nb_04', name: 'Tiệm Bánh Bảo Ngọc', ownerName: 'Bảo Ngọc', level: 28, gridSize: 12, theme: 'classic_euro',
    floorId: 'floor_euro_checker', wallId: 'wall_euro_wainscot',
    motto: 'Tiramisu, Macaron Pháp và hương cà phê sáng.',
    ownerAppearance: { skinColor: '#FFF1E6', hairStyle: 'bob', hairColor: '#78350F', outfitColor: '#9333EA', accentColor: '#FEF3C7' },
    furniture: buildNeighborLayout('nb04', 12, {
      stoveId: 'stove_euro_bistro', counterId: 'counter_euro_patisserie', tableId: 'table_euro_bistro', chairId: 'chair_velvet_red',
      decorA: 'decor_euro_rose', decorB: 'decor_euro_lamp', wcId: 'wc_euro_marble', dishA: 'ds_09', dishB: 'ds_14',
    }),
    defaultHazards: makeDefaultHazards('nb04', 12),
  },
  {
    id: 'nb_05', name: 'Lẩu Nướng Huy Hoàng', ownerName: 'Huy Hoàng', level: 38, gridSize: 12, theme: 'tropical_sea',
    floorId: 'floor_sea_deck', wallId: 'wall_sea_breeze',
    motto: 'Hải sản tươi sống nướng than hồng sát biển!',
    ownerAppearance: { skinColor: '#FAD5B0', hairStyle: 'spiky', hairColor: '#292524', outfitColor: '#0284C7', accentColor: '#FEF08A' },
    furniture: buildNeighborLayout('nb05', 12, {
      stoveId: 'stove_sea_steam', counterId: 'counter_sea_tiki', tableId: 'table_sea_driftwood', chairId: 'chair_sea_deck',
      decorA: 'decor_sea_palm', decorB: 'decor_sea_lighthouse', wcId: 'wc_sea_cabin', dishA: 'sf_11', dishB: 'kr_13',
    }),
    defaultHazards: makeDefaultHazards('nb05', 12),
  },
  {
    id: 'nb_06', name: 'Sushi Hoa Đào Thảo', ownerName: 'Thanh Thảo', level: 48, gridSize: 14, theme: 'sakura',
    floorId: 'floor_sakura_hinoki', wallId: 'wall_sakura_fuji',
    motto: 'Sashimi cá hồi Na Uy & Ramen nóng chuẩn Tokyo.',
    ownerAppearance: { skinColor: '#FFE5CC', hairStyle: 'bun', hairColor: '#3B2314', outfitColor: '#E11D48', accentColor: '#FCE7F3' },
    furniture: buildNeighborLayout('nb06', 14, {
      stoveId: 'stove_sakura_master', counterId: 'counter_sakura_lacquer', tableId: 'table_sakura_chabudai', chairId: 'chair_sakura_zen',
      decorA: 'decor_sakura_tree', decorB: 'decor_sakura_pine', wcId: 'wc_sakura_shoji', dishA: 'jp_14', dishB: 'jp_09',
    }),
    defaultHazards: makeDefaultHazards('nb06', 14),
  },
  {
    id: 'nb_07', name: 'Tửu Lâu Kim Long', ownerName: 'Chú Phát', level: 60, gridSize: 14, theme: 'royal_china',
    floorId: 'floor_china_imperial', wallId: 'wall_china_crimson',
    motto: 'Vịt quay Bắc Kinh da giòn & Dimsum hoàng cung!',
    ownerAppearance: { skinColor: '#FAD5B0', hairStyle: 'short', hairColor: '#292524', outfitColor: '#DC2626', accentColor: '#FACC15' },
    furniture: buildNeighborLayout('nb07', 14, {
      stoveId: 'stove_china_dragon', counterId: 'counter_china_jade', tableId: 'table_china_round', chairId: 'chair_china_throne',
      decorA: 'decor_china_fortune', decorB: 'decor_china_peony', wcId: 'wc_china_pavilion', dishA: 'cn_17', dishB: 'cn_18',
    }),
    defaultHazards: makeDefaultHazards('nb07', 14),
  },
  {
    id: 'nb_08', name: 'Ốc Đảo Hải Sản Tuấn', ownerName: 'Anh Tuấn', level: 72, gridSize: 16, theme: 'tropical_sea',
    floorId: 'floor_sea_lagoon', wallId: 'wall_sea_resort',
    motto: 'Tôm hùm phô mai & Cua sốt ớt Singapore trứ danh.',
    ownerAppearance: { skinColor: '#F6CCA2', hairStyle: 'short', hairColor: '#451A03', outfitColor: '#0EA5E9', accentColor: '#FFFDF9' },
    furniture: buildNeighborLayout('nb08', 16, {
      stoveId: 'stove_sea_poseidon', counterId: 'counter_sea_ice', tableId: 'table_sea_parasol', chairId: 'chair_sea_coral',
      decorA: 'decor_sea_dolphin', decorB: 'decor_sea_bougainvillea', wcId: 'wc_sea_cabin', dishA: 'sf_19', dishB: 'sf_14',
    }),
    defaultHazards: makeDefaultHazards('nb08', 16),
  },
  {
    id: 'nb_09', name: 'Bistro Hoàng Gia Nam', ownerName: 'Hoàng Nam', level: 84, gridSize: 16, theme: 'classic_euro',
    floorId: 'floor_euro_versailles', wallId: 'wall_euro_bordeaux',
    motto: 'Bít tết Ribeye, Gan ngỗng Pháp & Vang cổ điển.',
    ownerAppearance: { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#4A2E1B', outfitColor: '#1E293B', accentColor: '#F59E0B' },
    furniture: buildNeighborLayout('nb09', 16, {
      stoveId: 'stove_euro_michelin', counterId: 'counter_euro_patisserie', tableId: 'table_euro_walnut', chairId: 'chair_euro_louis',
      decorA: 'decor_euro_statue', decorB: 'decor_euro_olive', wcId: 'wc_euro_marble', dishA: 'we_24', dishB: 'we_23',
    }),
    defaultHazards: makeDefaultHazards('nb09', 16),
  },
  {
    id: 'nb_10', name: 'Lầu Xuân Phú Quý Tết', ownerName: 'Bà Nội Xuân', level: 95, gridSize: 18, theme: 'festive',
    floorId: 'floor_festive_gold', wallId: 'wall_festive_firework',
    motto: 'Quốc yến đoàn viên bốn mùa xuân lộc ngập tràn!',
    ownerAppearance: { skinColor: '#FFE5CC', hairStyle: 'bun', hairColor: '#9CA3AF', outfitColor: '#E11D48', accentColor: '#FDE047' },
    furniture: buildNeighborLayout('nb10', 18, {
      stoveId: 'stove_festive_star', counterId: 'counter_festive_spring', tableId: 'table_festive_tet', chairId: 'chair_festive_lucky',
      decorA: 'decor_festive_blossom', decorB: 'decor_festive_lantern', wcId: 'wc_festive_ribbon', dishA: 'lg_01', dishB: 'lg_10',
    }),
    defaultHazards: makeDefaultHazards('nb10', 18),
  },
];

export const NEIGHBOR_MAP: ReadonlyMap<string, NeighborRestaurant> = new Map(
  AI_NEIGHBORS.map((n) => [n.id, n])
);

export function ensureDailyNeighborStates(
  existing: Record<string, NeighborDailyState> | undefined,
  nowMs: number = Date.now()
): Record<string, NeighborDailyState> {
  const today = getTodayDayKey(nowMs);
  const next: Record<string, NeighborDailyState> = {};

  for (const nb of AI_NEIGHBORS) {
    const prev = existing?.[nb.id];
    if (prev && prev.dayKey === today) {
      next[nb.id] = prev;
    } else {
      next[nb.id] = {
        dayKey: today,
        friendlyPoints: prev?.friendlyPoints ?? 15,
        sweptCount: 0,
        stompedCount: 0,
        tastedCount: 0,
        prankedCount: 0,
        activeHazards: nb.defaultHazards.map((h) => ({ ...h })),
      };
    }
  }
  return next;
}
