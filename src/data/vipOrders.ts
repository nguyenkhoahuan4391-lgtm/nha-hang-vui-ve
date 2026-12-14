import { ALL_RECIPES, checkRecipeUnlocked } from './recipes';
import type {
  ChibiAppearance,
  ConsumableId,
  RecipeMastery,
  VipOrder,
  VipOrderTier,
} from '../types/game';

// ============================================================================
// ĐƠN ĐẶT TIỆC VIP HẰNG NGÀY (CHỈ YÊU CẦU COMBO 2-3 MÓN NGƯỜI CHƠI ĐÃ MỞ KHÓA)
// ============================================================================

export function getTodayDayKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface VipClientProfile {
  tier: VipOrderTier;
  clientName: string;
  title: string;
  comboCount: number;
  plateScale: number;
  starReward: number;
  consumable: ConsumableId;
  appearance: ChibiAppearance;
}

const VIP_PROFILES: readonly VipClientProfile[] = [
  {
    tier: 'casual',
    clientName: 'Chú Bảy Khu Phố',
    title: 'Đơn Tiệc Họp Mặt Gia Đình',
    comboCount: 2,
    plateScale: 5,
    starReward: 1,
    consumable: 'energy_drink',
    appearance: { skinColor: '#FAD5B0', hairStyle: 'short', hairColor: '#4A2E1B', outfitColor: '#16A34A', accentColor: '#FEF08A' },
  },
  {
    tier: 'premium',
    clientName: 'Doanh Nhân Ngọc Lan',
    title: 'Đơn Tiệc Chiêu Đãi Đối Tác',
    comboCount: 2,
    plateScale: 8,
    starReward: 2,
    consumable: 'spice_speed',
    appearance: { skinColor: '#FFE5CC', hairStyle: 'bob', hairColor: '#5C3A21', outfitColor: '#0284C7', accentColor: '#E0F2FE' },
  },
  {
    tier: 'royal',
    clientName: 'Giám Khảo Ẩm Thực Minh Quân',
    title: 'Đơn Đại Yến Thượng Khách 5★',
    comboCount: 3,
    plateScale: 10,
    starReward: 4,
    consumable: 'rush_ticket',
    appearance: { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#292524', outfitColor: '#DC2626', accentColor: '#FACC15' },
  },
];

// Bộ tạo số giả ngẫu nhiên tất định theo hạt giống ngày + số lần đổi đơn
function seededRandom(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDailyVipOrders(
  dayKey: string,
  playerLevel: number,
  masteryMap: Record<string, RecipeMastery>,
  refreshSeed = 0
): VipOrder[] {
  const unlockedRecipes = ALL_RECIPES.filter(
    (r) => checkRecipeUnlocked(r, playerLevel, masteryMap).unlocked
  );

  // Luôn có ít nhất 5 món Lv.1 mở sẵn; phòng thủ an toàn tuyệt đối
  const pool = unlockedRecipes.length > 0 ? unlockedRecipes : ALL_RECIPES.slice(0, 5);
  const rand = seededRandom(`${dayKey}:lv${playerLevel}:r${refreshSeed}`);

  return VIP_PROFILES.map((profile, idx) => {
    const count = Math.min(profile.comboCount, pool.length);
    const shuffled = [...pool].sort(() => rand() - 0.5);
    const chosen = shuffled.slice(0, count);

    let totalValue = 0;
    let totalExpBase = 0;
    const requirements = chosen.map((rec) => {
      const plates = Math.max(3, Math.round(profile.plateScale + rand() * 4));
      totalValue += plates * rec.basePricePerPlate;
      totalExpBase += rec.expReward;
      return {
        recipeId: rec.id,
        platesRequired: plates,
        platesDelivered: 0,
      };
    });

    const tierMultiplier = idx === 0 ? 1.45 : idx === 1 ? 1.7 : 2.1;
    return {
      id: `vip_${dayKey}_${profile.tier}_${refreshSeed}`,
      tier: profile.tier,
      clientName: profile.clientName,
      title: profile.title,
      appearance: profile.appearance,
      requirements,
      rewardCoins: Math.max(350, Math.round(totalValue * tierMultiplier)),
      rewardExp: Math.max(80, Math.round(totalExpBase * 0.85 + (idx + 1) * 90)),
      rewardStars: profile.starReward,
      rewardConsumable: profile.consumable,
      completed: false,
    };
  });
}
