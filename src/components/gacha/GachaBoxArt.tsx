import React from 'react';
import type { GachaBoxDef } from '../../types/game';
import { CHEST_PALETTES, renderChestCulturalMotif } from './GachaBoxArtThemes';

// ============================================================================
// COMPONENT VẼ TAY 12 RƯƠNG KHO BÁU ĐỘC BẢN 2.5D (SVG SẮC NÉT DPR 3)
// Có hiệu ứng nhún nhẹ khi hover & rung nắp khi đang quay Hòm
// ============================================================================

interface GachaBoxArtProps {
  boxArtId: string;
  rarityTier: GachaBoxDef['rarityTier'];
  size?: number;
  isSpinning?: boolean;
  className?: string;
}

const TIER_HALO: Readonly<Record<GachaBoxDef['rarityTier'], string>> = {
  purple: 'rgba(147, 51, 234, 0.24)',
  red: 'rgba(220, 38, 38, 0.24)',
  gold: 'rgba(234, 179, 8, 0.30)',
  diamond: 'rgba(56, 189, 248, 0.36)',
};

export const GachaBoxArt: React.FC<GachaBoxArtProps> = ({
  boxArtId,
  rarityTier,
  size = 48,
  isSpinning = false,
  className = '',
}) => {
  const pal = CHEST_PALETTES[boxArtId] ?? CHEST_PALETTES.chest_pho_quen;
  const halo = TIER_HALO[rarityTier];

  return (
    <span
      data-box-art={boxArtId}
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 ${
        isSpinning ? 'animate-bounce' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 96 96"
        width={size}
        height={size}
        role="img"
        aria-hidden="true"
        className="overflow-visible select-none"
      >
        {/* Bóng tiếp xúc & ánh nền tier dịu */}
        <ellipse cx="48" cy="80" rx="34" ry="9" fill="rgba(74,46,27,0.22)" />
        <ellipse cx="48" cy="50" rx="36" ry="28" fill={halo} />

        {/* Thân rương 2.5D mặt trước & mặt hông phải tạo khối */}
        <path
          d="M17 44 L73 44 L73 74 Q73 78 69 78 L21 78 Q17 78 17 74 Z"
          fill={pal.bodyFront}
          stroke="#4A2E1B"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <polygon
          points="73,44 82,39 82,69 73,75"
          fill={pal.bodySide}
          stroke="#4A2E1B"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Dải đai viền theo màu Tier bọc thân rương */}
        <rect x="21" y="44" width="6.5" height="33" fill={pal.trim} stroke="#4A2E1B" strokeWidth="1.6" />
        <rect x="62.5" y="44" width="6.5" height="33" fill={pal.trim} stroke="#4A2E1B" strokeWidth="1.6" />
        <rect x="17" y="70.5" width="56" height="6.5" rx="2" fill={pal.trim} stroke="#4A2E1B" strokeWidth="1.7" />

        {/* Nắp rương cong 2.5D có độ dày + vệt highlight bóng */}
        <g style={isSpinning ? { transformOrigin: '48px 44px', transform: 'rotate(-4deg)' } : undefined}>
          <path
            d="M14 44 L17 29 Q45 20 75 29 L78 44 Z"
            fill={pal.lidFront}
            stroke="#4A2E1B"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M17 29 Q45 20 75 29 L82 25 Q54 16 25 24 Z"
            fill={pal.lidTop}
            stroke="#4A2E1B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon
            points="75,29 82,25 84,39 78,44"
            fill={pal.bodySide}
            stroke="#4A2E1B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="20" y="29" width="6.5" height="15" fill={pal.trim} stroke="#4A2E1B" strokeWidth="1.5" />
          <rect x="63.5" y="29" width="6.5" height="15" fill={pal.trim} stroke="#4A2E1B" strokeWidth="1.5" />
          <rect x="14" y="40.5" width="64" height="5" rx="2" fill={pal.trim} stroke="#4A2E1B" strokeWidth="1.8" />
          <path
            d="M27 32 Q45 26 62 31"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.48"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Họa tiết văn hóa đặc trưng của từng Hòm */}
        {renderChestCulturalMotif(boxArtId)}

        {/* Ổ khóa trung tâm + viên ngọc sáng */}
        <rect
          x="41.5"
          y="42"
          width="13"
          height="14.5"
          rx="3.5"
          fill={pal.lock}
          stroke="#4A2E1B"
          strokeWidth="2"
        />
        <circle cx="48" cy="49.2" r="3.1" fill={pal.gem} stroke="#4A2E1B" strokeWidth="1.3" />
      </svg>
    </span>
  );
};
