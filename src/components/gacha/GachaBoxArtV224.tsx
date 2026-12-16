import React from 'react';
import type { ChestPalette } from './GachaBoxArtThemes';

// ============================================================================
// 5 BỘ MÀU & HỌA TIẾT VĂN HÓA ĐỘC BẢN CHO 5 CHIẾC RƯƠNG MỚI V2.2.4 (TỔNG 17 RƯƠNG)
// (Chợ Nổi Mekong, Fiesta Mexico, Ma-rốc, Bến Cảng Bắc Âu & Cung Điện Kim Cương)
// ============================================================================

export const CHEST_PALETTES_V224: Readonly<Record<string, ChestPalette>> = {
  chest_mekong: {
    bodyTop: '#B45309', bodyFront: '#92400E', bodySide: '#78350F',
    lidTop: '#9333EA', lidFront: '#7E22CE', trim: '#C084FC', lock: '#FDE047', gem: '#22C55E',
  },
  chest_fiesta: {
    bodyTop: '#DC2626', bodyFront: '#B91C1C', bodySide: '#7F1D1D',
    lidTop: '#EA580C', lidFront: '#C2410C', trim: '#FACC15', lock: '#FEF08A', gem: '#22C55E',
  },
  chest_morocco: {
    bodyTop: '#991B1B', bodyFront: '#7F1D1D', bodySide: '#450A0A',
    lidTop: '#B45309', lidFront: '#92400E', trim: '#F59E0B', lock: '#FDE047', gem: '#38BDF8',
  },
  chest_nordic: {
    bodyTop: '#92400E', bodyFront: '#78350F', bodySide: '#451A03',
    lidTop: '#475569', lidFront: '#334155', trim: '#DC2626', lock: '#E2E8F0', gem: '#38BDF8',
  },
  chest_diamond: {
    bodyTop: '#E0F2FE', bodyFront: '#7DD3FC', bodySide: '#0284C7',
    lidTop: '#F0F9FF', lidFront: '#38BDF8', trim: '#E2E8F0', lock: '#FFFFFF', gem: '#0EA5E9',
  },
  chest_celestial: {
    bodyTop: '#1E3A8A', bodyFront: '#172554', bodySide: '#0F172A',
    lidTop: '#1D4ED8', lidFront: '#1E3A8A', trim: '#D97706', lock: '#FDE68A', gem: '#38BDF8',
  },
};

export function renderChestCulturalMotifV224(boxArtId: string): React.ReactNode {
  switch (boxArtId) {
    case 'chest_mekong':
      // Mũi ghe bầu cong, sóng nước phù sa & chùm trái cây miền Tây
      return (
        <>
          <path d="M16 40 Q32 34 48 39 T78 38" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 65 Q34 61 46 65 T70 65" fill="none" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="32" cy="31" r="4.2" fill="#22C55E" stroke="#4A2E1B" strokeWidth="1.3" />
          <circle cx="38" cy="29" r="3.6" fill="#FACC15" stroke="#4A2E1B" strokeWidth="1.2" />
          <circle cx="62" cy="31" r="4.2" fill="#EC4899" stroke="#4A2E1B" strokeWidth="1.3" />
        </>
      );
    case 'chest_fiesta':
      // Dây cờ giấy Papel Picado nhiều màu & nón Sombrero mini trên nắp rương
      return (
        <>
          <ellipse cx="48" cy="25" rx="14" ry="4" fill="#FACC15" stroke="#4A2E1B" strokeWidth="1.6" />
          <path d="M42 25 A6 7 0 0 1 54 25 Z" fill="#DC2626" stroke="#4A2E1B" strokeWidth="1.5" />
          <polygon points="24,46 31,46 27.5,54" fill="#22C55E" stroke="#4A2E1B" strokeWidth="1.1" />
          <polygon points="34,46 41,46 37.5,54" fill="#FACC15" stroke="#4A2E1B" strokeWidth="1.1" />
          <polygon points="55,46 62,46 58.5,54" fill="#38BDF8" stroke="#4A2E1B" strokeWidth="1.1" />
          <polygon points="65,46 72,46 68.5,54" fill="#EC4899" stroke="#4A2E1B" strokeWidth="1.1" />
        </>
      );
    case 'chest_morocco':
      // Vòm cung Ả Rập khảm kính màu hổ phách & hoa văn sao 8 cánh
      return (
        <>
          <path d="M35 34 Q48 16 61 34 Z" fill="#F59E0B" stroke="#4A2E1B" strokeWidth="1.7" />
          <path d="M40 33 Q48 22 56 33 Z" fill="#38BDF8" stroke="#4A2E1B" strokeWidth="1.2" />
          <polygon points="29,56 32,53 35,56 32,59" fill="#FDE047" stroke="#4A2E1B" strokeWidth="1.1" />
          <polygon points="61,56 64,53 67,56 64,59" fill="#38BDF8" stroke="#4A2E1B" strokeWidth="1.1" />
        </>
      );
    case 'chest_nordic':
      // Mỏ neo đồng & đường viền chạm khắc Viking Bắc Âu
      return (
        <>
          <path d="M22 33 L30 28 L38 33 M58 33 L66 28 L74 33" fill="none" stroke="#E2E8F0" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="48" y1="18" x2="48" y2="33" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M41 28 Q48 36 55 28" fill="none" stroke="#FDE047" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="48" cy="18" r="2.6" fill="#38BDF8" stroke="#4A2E1B" strokeWidth="1.2" />
        </>
      );
    case 'chest_diamond':
      // Viên kim cương đa diện lăng kính lam băng tỏa ánh tinh thể trên đỉnh rương
      return (
        <>
          <polygon points="48,9 60,21 48,34 36,21" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.9" strokeLinejoin="round" />
          <polygon points="48,9 54,21 48,34 42,21" fill="#38BDF8" opacity="0.72" />
          <line x1="36" y1="21" x2="60" y2="21" stroke="#FFFFFF" strokeWidth="1.6" />
          <polygon points="26,56 31,51 36,56 31,61" fill="#FFFFFF" opacity="0.85" stroke="#0284C7" strokeWidth="1.2" />
          <polygon points="60,56 65,51 70,56 65,61" fill="#FFFFFF" opacity="0.85" stroke="#0284C7" strokeWidth="1.2" />
          <path d="M24 18 L26 14 L28 18 L26 22 Z" fill="#7DD3FC" />
          <path d="M68 18 L70 14 L72 18 L70 22 Z" fill="#E0F2FE" />
        </>
      );
    case 'chest_celestial':
      // Rương gỗ mun xanh đêm sao viền đồng ánh trăng, vòng tinh cầu hoàng đạo & chòm sao phát sáng
      return (
        <>
          <circle cx="48" cy="21" r="11" fill="none" stroke="#FDE68A" strokeWidth="1.9" />
          <ellipse cx="48" cy="21" rx="14.5" ry="5" fill="none" stroke="#38BDF8" strokeWidth="1.6" transform="rotate(-18 48 21)" />
          <circle cx="48" cy="21" r="4.6" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1.5" />
          <circle cx="46.5" cy="19.5" r="1.4" fill="#FFFFFF" />
          <path d="M25 57 L31 53 L36 58 M60 58 L65 53 L71 57" fill="none" stroke="#BAE6FD" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="25" cy="57" r="1.7" fill="#FEF08A" />
          <circle cx="31" cy="53" r="1.9" fill="#FFFFFF" />
          <circle cx="36" cy="58" r="1.5" fill="#7DD3FC" />
          <circle cx="60" cy="58" r="1.5" fill="#7DD3FC" />
          <circle cx="65" cy="53" r="1.9" fill="#FFFFFF" />
          <circle cx="71" cy="57" r="1.7" fill="#FEF08A" />
        </>
      );
    default:
      return null;
  }
}
