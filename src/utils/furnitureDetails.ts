import { GACHA_RARITY_META } from '../data/gachaBoxes';
import { SEASON_MAP } from '../data/seasonalEvents';
import { getTableMaxSeats } from '../engine/diningHelpers';
import type { FurnitureCatalogItem, FurnitureCategory } from '../types/game';

// ============================================================================
// HÀM ĐỒNG BỘ CHỈ SỐ, VÙNG ĐẶT & SKILL/NỘI TẠI CHO FLOOR INSPECT + KHO ĐỒ
// ============================================================================

export interface FurnitureStatChip {
  label: string;
  tone: 'amber' | 'sky' | 'emerald' | 'purple' | 'stone';
}

export function getCategoryLabelVi(category: FurnitureCategory): string {
  switch (category) {
    case 'stove':
      return 'Bếp nấu';
    case 'counter':
      return 'Quầy thức ăn';
    case 'table':
      return 'Bàn ăn';
    case 'chair':
      return 'Ghế ngồi';
    case 'decor':
      return 'Đồ trang trí';
    case 'wc':
      return 'Tiện nghi WC';
    case 'floor':
      return 'Gạch sàn';
    case 'wall':
      return 'Tường quán';
  }
}

export function getPlacementZoneLabelVi(category: FurnitureCategory): string {
  switch (category) {
    case 'table':
    case 'chair':
      return 'Sảnh chính & Vỉa hè Ô 1–2';
    case 'decor':
      return 'Sảnh chính & Vỉa hè Ô 3–4';
    case 'stove':
      return 'Chỉ đặt trong Nhà bếp';
    case 'counter':
    case 'wc':
      return 'Chỉ đặt trong Sảnh chính';
    case 'floor':
    case 'wall':
      return 'Ốp toàn bộ quán';
  }
}

export function getStoveCookReductionPct(item: FurnitureCatalogItem): number {
  if (item.passiveId === 'dragon_stove_40') return 40;
  return Math.round((item.cookSpeedBonus ?? 0) * 100);
}

export function getFurnitureStatChips(item: FurnitureCatalogItem): FurnitureStatChip[] {
  const chips: FurnitureStatChip[] = [];

  if (item.category === 'stove') {
    const pct = getStoveCookReductionPct(item);
    chips.push({
      label: pct > 0 ? `Giảm ${pct}% giờ nấu` : 'Tốc độ nấu chuẩn',
      tone: pct > 0 ? 'amber' : 'stone',
    });
  } else if (item.category === 'counter') {
    chips.push({
      label: `Sức chứa ${item.counterCapacity ?? 30} đĩa`,
      tone: 'amber',
    });
  } else if (item.category === 'table') {
    chips.push({
      label: `Tối đa ${getTableMaxSeats(item)} khách`,
      tone: 'sky',
    });
  } else if (item.category === 'chair') {
    chips.push({
      label: '1 chỗ ngồi ghép bàn',
      tone: 'sky',
    });
  } else if (item.category === 'wc') {
    chips.push({
      label: 'Tiện nghi giữ khách vui',
      tone: 'emerald',
    });
  }

  chips.push({
    label: `Sang trọng +${item.luxury}`,
    tone: 'purple',
  });

  if (item.width > 1 || item.depth > 1) {
    chips.push({
      label: `Cỡ ${item.width}×${item.depth} ô`,
      tone: 'stone',
    });
  }

  return chips;
}

export function getStatChipClassName(tone: FurnitureStatChip['tone']): string {
  switch (tone) {
    case 'amber':
      return 'bg-[#FEF3C7] text-[#9A3412] border-[#D97706]/40';
    case 'sky':
      return 'bg-[#E0F2FE] text-[#0369A1] border-[#0284C7]/40';
    case 'emerald':
      return 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]/40';
    case 'purple':
      return 'bg-[#FAF5FF] text-[#7E22CE] border-[#9333EA]/35';
    case 'stone':
      return 'bg-[#F5F5F4] text-[#57534E] border-[#A8A29E]/50';
  }
}

export function getFurnitureOriginBadge(item: FurnitureCatalogItem): {
  label: string;
  bg: string;
  text: string;
  border: string;
  isLuxury: boolean;
} | null {
  if (item.isAchievementExclusive) {
    return {
      label: '❖ Bạch Kim Thành Tựu',
      bg: '#047857',
      text: '#ECFDF5',
      border: '#10B981',
      isLuxury: true,
    };
  }
  if (item.gachaRarity && item.gachaRarity !== 'common') {
    const rm = GACHA_RARITY_META[item.gachaRarity];
    return {
      label: `◆ ${rm.label}`,
      bg: rm.badgeBg,
      text: '#FFFFFF',
      border: rm.border,
      isLuxury: true,
    };
  }
  if (item.seasonId) {
    const s = SEASON_MAP.get(item.seasonId);
    return {
      label: `Lễ hội: ${s?.shortName ?? item.seasonId}`,
      bg: '#FEF3C7',
      text: '#9A3412',
      border: '#D97706',
      isLuxury: false,
    };
  }
  return null;
}

export function getRegularItemFunctionSummary(item: FurnitureCatalogItem): string {
  switch (item.category) {
    case 'stove': {
      const pct = getStoveCookReductionPct(item);
      return pct > 0
        ? `Nấu được mọi công thức đã mở khóa với tốc độ rút ngắn ${pct}% thời gian nấu; phần đĩa dư khi quầy đầy sẽ tự động chờ bưng an toàn trên bếp.`
        : 'Nấu được mọi công thức đã mở khóa theo tốc độ tiêu chuẩn; phần đĩa dư khi quầy đầy sẽ tự động chờ bưng an toàn trên bếp.';
    }
    case 'counter':
      return `Trưng bày tối đa ${item.counterCapacity ?? 30} đĩa cùng món để Phục vụ và Chủ quán bưng ra bàn cho khách.`;
    case 'table':
      return `Phục vụ tối đa ${getTableMaxSeats(item)} khách cùng lúc khi kê đủ ghế sát cạnh; đặt được trong quán hoặc 2 ô vỉa hè sát quán.`;
    case 'chair':
      return 'Kê sát 4 cạnh của Bàn ăn (trong quán hoặc Ô 1–2 vỉa hè) để tạo chỗ ngồi cho khách vào thưởng thức món.';
    case 'decor':
      return `Tăng +${item.luxury} Độ sang trọng nâng cấp diện mạo nhà hàng; đặt được trong quán hoặc 2 ô vỉa hè ngoài (Ô 3–4).`;
    case 'wc':
      return `Tăng +${item.luxury} Độ sang trọng và đảm bảo tiện nghi phục vụ thực khách ngay bên trong quán.`;
    default:
      return item.description;
  }
}
