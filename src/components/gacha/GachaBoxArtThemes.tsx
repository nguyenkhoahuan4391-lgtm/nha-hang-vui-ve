import React from 'react';
import type { GachaBoxDef } from '../../types/game';
import { CHEST_PALETTES_V224, renderChestCulturalMotifV224 } from './GachaBoxArtV224';

// ============================================================================
// BẢNG MÀU & HỌA TIẾT ĐỘC BẢN CHO 12 CHIẾC RƯƠNG KHO BÁU (SVG 2.5D VẼ TAY)
// + BỘ METADATA LỌC TIER ĐỘNG (TỰ THÍCH ỨNG KHI THÊM HÒM / TIER TƯƠNG LAI)
// ============================================================================

export type GachaTierFilterId = 'all' | GachaBoxDef['rarityTier'];

export interface GachaTierChipMeta {
  id: GachaTierFilterId;
  label: string;
  dotColor: string;
  activeDotColor: string;
  activeBg: string;
  border: string;
}

const TIER_DISPLAY_MAP: Readonly<
  Record<GachaBoxDef['rarityTier'], Omit<GachaTierChipMeta, 'id'>>
> = {
  purple: { label: 'Tím', dotColor: '#8B5CF6', activeDotColor: '#EDE9FE', activeBg: '#7E22CE', border: '#8B5CF6' },
  red: { label: 'Đỏ', dotColor: '#DC2626', activeDotColor: '#FEE2E2', activeBg: '#B91C1C', border: '#DC2626' },
  gold: { label: 'Vàng', dotColor: '#EAB308', activeDotColor: '#FEF9C3', activeBg: '#CA8A04', border: '#EAB308' },
  diamond: { label: 'Xanh Lam', dotColor: '#0284C7', activeDotColor: '#E0F2FE', activeBg: '#0284C7', border: '#0284C7' },
};

export function buildDynamicGachaTierChips(
  boxes: readonly GachaBoxDef[]
): { meta: GachaTierChipMeta; count: number }[] {
  const counts = new Map<GachaBoxDef['rarityTier'], number>();
  const order: GachaBoxDef['rarityTier'][] = [];
  for (const b of boxes) {
    if (!counts.has(b.rarityTier)) order.push(b.rarityTier);
    counts.set(b.rarityTier, (counts.get(b.rarityTier) ?? 0) + 1);
  }
  const chips: { meta: GachaTierChipMeta; count: number }[] = [
    {
      meta: {
        id: 'all',
        label: 'Tất cả',
        dotColor: '#EA580C',
        activeDotColor: '#FDBA74',
        activeBg: '#4A2E1B',
        border: '#5C3A21',
      },
      count: boxes.length,
    },
  ];
  for (const tier of order) {
    const style = TIER_DISPLAY_MAP[tier];
    chips.push({
      meta: { id: tier, ...style },
      count: counts.get(tier) ?? 0,
    });
  }
  return chips;
}

export interface ChestPalette {
  bodyTop: string;
  bodyFront: string;
  bodySide: string;
  lidTop: string;
  lidFront: string;
  trim: string;
  lock: string;
  gem: string;
}

export const CHEST_PALETTES: Readonly<Record<string, ChestPalette>> = {
  chest_pho_quen: {
    bodyTop: '#B45309', bodyFront: '#92400E', bodySide: '#78350F',
    lidTop: '#C2410C', lidFront: '#9A3412', trim: '#A855F7', lock: '#FDE047', gem: '#C084FC',
  },
  chest_vuon_xanh: {
    bodyTop: '#A16207', bodyFront: '#854D0E', bodySide: '#713F12',
    lidTop: '#65A30D', lidFront: '#4D7C0F', trim: '#C084FC', lock: '#E2E8F0', gem: '#A855F7',
  },
  chest_bangkok: {
    bodyTop: '#7E22CE', bodyFront: '#581C87', bodySide: '#3B0764',
    lidTop: '#9333EA', lidFront: '#6B21A8', trim: '#FACC15', lock: '#FDE047', gem: '#F472B6',
  },
  chest_a_dong: {
    bodyTop: '#DC2626', bodyFront: '#B91C1C', bodySide: '#7F1D1D',
    lidTop: '#EF4444', lidFront: '#991B1B', trim: '#F59E0B', lock: '#FDE047', gem: '#FEF08A',
  },
  chest_seoul: {
    bodyTop: '#475569', bodyFront: '#334155', bodySide: '#1E293B',
    lidTop: '#991B1B', lidFront: '#7F1D1D', trim: '#FB7185', lock: '#38BDF8', gem: '#F43F5E',
  },
  chest_dai_duong: {
    bodyTop: '#9A5B2C', bodyFront: '#7C431C', bodySide: '#5A2E12',
    lidTop: '#0284C7', lidFront: '#0369A1', trim: '#F43F5E', lock: '#FDE047', gem: '#67E8F9',
  },
  chest_santorini: {
    bodyTop: '#F8FAFC', bodyFront: '#E2E8F0', bodySide: '#CBD5E1',
    lidTop: '#0284C7', lidFront: '#0369A1', trim: '#FB923C', lock: '#FACC15', gem: '#EF4444',
  },
  chest_paris: {
    bodyTop: '#FFFBEB', bodyFront: '#FEF3C7', bodySide: '#FDE68A',
    lidTop: '#D97706', lidFront: '#B45309', trim: '#FACC15', lock: '#78350F', gem: '#F59E0B',
  },
  chest_kyoto: {
    bodyTop: '#292524', bodyFront: '#1C1917', bodySide: '#0C0A09',
    lidTop: '#44403C', lidFront: '#292524', trim: '#FACC15', lock: '#FDE047', gem: '#F9A8D4',
  },
  chest_phoenix: {
    bodyTop: '#B91C1C', bodyFront: '#991B1B', bodySide: '#7F1D1D',
    lidTop: '#F59E0B', lidFront: '#D97706', trim: '#FEF08A', lock: '#FACC15', gem: '#EA580C',
  },
  chest_hoang_kim: {
    bodyTop: '#FDE047', bodyFront: '#FACC15', bodySide: '#CA8A04',
    lidTop: '#FEF08A', lidFront: '#EAB308', trim: '#FFFBEB', lock: '#92400E', gem: '#DC2626',
  },
  chest_venice: {
    bodyTop: '#1E3A8A', bodyFront: '#172554', bodySide: '#0F172A',
    lidTop: '#2563EB', lidFront: '#1D4ED8', trim: '#FACC15', lock: '#FEF08A', gem: '#38BDF8',
  },
  ...CHEST_PALETTES_V224,
};

export function renderChestCulturalMotif(boxArtId: string): React.ReactNode {
  switch (boxArtId) {
    case 'chest_pho_quen':
      return (
        <>
          <path d="M18 35 Q48 20 78 35" fill="none" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="32" cy="57" rx="5.5" ry="6.5" fill="#EF4444" stroke="#4A2E1B" strokeWidth="1.5" />
          <line x1="32" y1="63.5" x2="32" y2="68" stroke="#FDE047" strokeWidth="1.6" />
        </>
      );
    case 'chest_vuon_xanh':
      return (
        <>
          <path d="M22 39 Q34 26 52 33 Q64 25 74 37" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="31" r="4.2" fill="#C084FC" stroke="#4A2E1B" strokeWidth="1.3" />
          <circle cx="66" cy="31" r="4.5" fill="#E879F9" stroke="#4A2E1B" strokeWidth="1.3" />
          <circle cx="71" cy="37" r="3.2" fill="#A855F7" stroke="#4A2E1B" strokeWidth="1.2" />
        </>
      );
    case 'chest_bangkok':
      return (
        <>
          <polygon points="48,11 41,28 55,28" fill="#FACC15" stroke="#4A2E1B" strokeWidth="1.7" />
          <circle cx="29" cy="40" r="2.6" fill="#FDE047" />
          <circle cx="40" cy="42" r="2.6" fill="#F472B6" />
          <circle cx="56" cy="42" r="2.6" fill="#38BDF8" />
          <circle cx="67" cy="40" r="2.6" fill="#FDE047" />
        </>
      );
    case 'chest_a_dong':
      return (
        <>
          <path d="M24 58 Q30 52 36 58" fill="none" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
          <path d="M60 58 Q66 52 72 58" fill="none" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
          <line x1="48" y1="61" x2="48" y2="71" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="64" r="2.2" fill="#FDE047" />
        </>
      );
    case 'chest_seoul':
      return (
        <>
          <line x1="23" y1="45" x2="73" y2="45" stroke="#FB7185" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="23" y1="68" x2="73" y2="68" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="48" cy="56" r="5.5" fill="#DC2626" stroke="#38BDF8" strokeWidth="1.6" />
          <path d="M48 50.5 A5.5 5.5 0 0 1 48 61.5 A2.8 2.8 0 0 1 48 56 A2.8 2.8 0 0 0 48 50.5 Z" fill="#2563EB" />
        </>
      );
    case 'chest_dai_duong':
      return (
        <>
          <path d="M26 62 Q31 53 36 62 Z" fill="#FB7185" stroke="#4A2E1B" strokeWidth="1.3" />
          <circle cx="66" cy="59" r="4.2" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
          <path d="M48 22 L48 31 M44 28 Q48 33 52 28" fill="none" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'chest_santorini':
      return (
        <>
          <path d="M35 30 A13 12 0 0 1 61 30 Z" fill="#0284C7" stroke="#4A2E1B" strokeWidth="1.7" />
          <circle cx="48" cy="24" r="4.2" fill="#FDE047" />
          <path d="M24 62 Q32 58 40 62 T56 62 T72 62" fill="none" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'chest_paris':
      return (
        <>
          <circle cx="48" cy="56" r="7.5" fill="#FFFDF7" stroke="#92400E" strokeWidth="1.8" />
          <line x1="48" y1="56" x2="48" y2="51.5" stroke="#4A2E1B" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="48" y1="56" x2="52" y2="57" stroke="#DC2626" strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    case 'chest_kyoto':
      return (
        <>
          <circle cx="64" cy="30" r="6.5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.4" />
          <path d="M22 36 Q38 29 53 35" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
          <circle cx="30" cy="32" r="3" fill="#F9A8D4" />
          <circle cx="38" cy="30" r="2.7" fill="#FBCFE8" />
          <circle cx="45" cy="34" r="2.5" fill="#F472B6" />
        </>
      );
    case 'chest_phoenix':
      return (
        <>
          <path d="M26 34 Q38 19 48 31 Q58 19 70 34" fill="none" stroke="#FEF08A" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="48,16 44,27 52,27" fill="#EA580C" stroke="#4A2E1B" strokeWidth="1.4" />
          <circle cx="48" cy="55" r="4.5" fill="#F97316" stroke="#FEF08A" strokeWidth="1.6" />
        </>
      );
    case 'chest_hoang_kim':
      return (
        <>
          <polygon points="36,28 39,17 44,23 48,14 52,23 57,17 60,28" fill="#FACC15" stroke="#4A2E1B" strokeWidth="1.7" />
          <circle cx="48" cy="24" r="2.2" fill="#DC2626" />
          <circle cx="48" cy="55" r="6.2" fill="#D97706" stroke="#4A2E1B" strokeWidth="1.5" />
          <circle cx="46" cy="54" r="1.1" fill="#FEF9C3" />
          <circle cx="50" cy="54" r="1.1" fill="#FEF9C3" />
        </>
      );
    case 'chest_venice':
      return (
        <>
          <polygon points="27,54 33,49 35,58 29,62" fill="#38BDF8" opacity="0.88" />
          <polygon points="69,54 63,49 61,58 67,62" fill="#F472B6" opacity="0.88" />
          <path d="M35 30 Q48 21 61 30 Q57 38 48 35 Q39 38 35 30 Z" fill="#FACC15" stroke="#4A2E1B" strokeWidth="1.6" />
          <ellipse cx="43.5" cy="30.5" rx="2.4" ry="1.4" fill="#1E3A8A" />
          <ellipse cx="52.5" cy="30.5" rx="2.4" ry="1.4" fill="#1E3A8A" />
          <path d="M59 27 Q68 15 62 12" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    default:
      return renderChestCulturalMotifV224(boxArtId);
  }
}
