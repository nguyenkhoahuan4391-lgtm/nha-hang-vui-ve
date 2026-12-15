import { FastForward, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { GACHA_RARITY_META } from '../../data/gachaBoxes';
import { GACHA_EXCLUSIVE_STAFF_MAP } from '../../data/gachaExclusives';
import { RECIPE_MAP } from '../../data/recipes';
import { soundEngine } from '../../engine/audio';
import type { GachaBoxDef, GachaBoxRewardEntry, GachaSpinResult } from '../../types/game';
import { DishArtwork } from '../DishArtwork';
import { FurnitureArtwork } from '../FurnitureArtwork';

// ============================================================================
// BĂNG CHUYỀN QUAY HÒM KIỂU CS:GO / CS2 (TICK WEB AUDIO + BỎ QUA HIỆU ỨNG)
// ============================================================================

const CARD_W = 92;
const CARD_GAP = 6;
const SLOT_STEP = CARD_W + CARD_GAP;
const TOTAL_SLOTS = 46;
const WIN_INDEX = 36;
const SPIN_DURATION_MS = 3900;

interface GachaRouletteStripProps {
  box: GachaBoxDef;
  spinSeq: number;
  activeResult: GachaSpinResult | null;
  onSpinFinish: () => void;
}

function buildStripEntries(
  box: GachaBoxDef,
  winner: GachaBoxRewardEntry | null
): GachaBoxRewardEntry[] {
  const arr: GachaBoxRewardEntry[] = [];
  for (let i = 0; i < TOTAL_SLOTS; i++) {
    if (winner && i === WIN_INDEX) {
      arr.push(winner);
    } else {
      arr.push(box.rewards[(i * 7 + Math.floor(Math.random() * box.rewards.length)) % box.rewards.length]);
    }
  }
  return arr;
}

function getEntryTitle(entry: GachaBoxRewardEntry): string {
  if (entry.kind === 'furniture') return CATALOG_MAP.get(entry.targetId)?.name ?? entry.targetId;
  if (entry.kind === 'recipe') return RECIPE_MAP.get(entry.targetId)?.name ?? entry.targetId;
  return GACHA_EXCLUSIVE_STAFF_MAP.get(entry.targetId)?.name ?? entry.targetId;
}

export const GachaRouletteStrip: React.FC<GachaRouletteStripProps> = ({
  box,
  spinSeq,
  activeResult,
  onSpinFinish,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [strip, setStrip] = useState<GachaBoxRewardEntry[]>(() => buildStripEntries(box, null));
  const [offsetX, setOffsetX] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const animStateRef = useRef<{ rafId: number; targetOffset: number; finished: boolean }>({
    rafId: 0,
    targetOffset: 0,
    finished: true,
  });

  useEffect(() => {
    if (!activeResult || spinSeq === 0) {
      setStrip(buildStripEntries(box, null));
      setOffsetX(0);
      setSpinning(false);
      return;
    }

    const nextStrip = buildStripEntries(box, activeResult.reward);
    setStrip(nextStrip);
    setSpinning(true);

    const viewW = viewportRef.current?.clientWidth ?? 440;
    const jitter = (Math.random() - 0.5) * (CARD_W * 0.42);
    const targetOffset = Math.max(0, WIN_INDEX * SLOT_STEP + CARD_W * 0.5 - viewW * 0.5 + jitter);
    animStateRef.current = { rafId: 0, targetOffset, finished: false };

    const startTime = performance.now();
    let lastTickSlot = -1;

    const tick = (now: number) => {
      if (animStateRef.current.finished) return;
      const t = Math.min(1, (now - startTime) / SPIN_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3.6);
      const curX = targetOffset * eased;
      setOffsetX(curX);

      const centerSlot = Math.floor((curX + viewW * 0.5) / SLOT_STEP);
      if (centerSlot !== lastTickSlot) {
        lastTickSlot = centerSlot;
        soundEngine.playSfx('gacha_tick');
      }

      if (t < 1) {
        animStateRef.current.rafId = window.requestAnimationFrame(tick);
      } else {
        animStateRef.current.finished = true;
        setSpinning(false);
        onSpinFinish();
      }
    };

    animStateRef.current.rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(animStateRef.current.rafId);
    };
  }, [spinSeq, activeResult, box, onSpinFinish]);

  const handleSkip = () => {
    if (!spinning) return;
    window.cancelAnimationFrame(animStateRef.current.rafId);
    animStateRef.current.finished = true;
    setOffsetX(animStateRef.current.targetOffset);
    setSpinning(false);
    onSpinFinish();
  };

  return (
    <div className="space-y-1.5">
      <div
        ref={viewportRef}
        className="relative h-[108px] rounded-2xl bg-gradient-to-b from-[#1E130D] via-[#2A1B12] to-[#1A100B] border-2 border-[#4A2E1B] overflow-hidden shadow-[inset_0_4px_14px_rgba(0,0,0,0.65),0_3px_0_#4A2E1B]"
      >
        {/* Hiệu ứng tối viền 2 bên chuẩn CS2 giúp hút ánh nhìn vào vùng dừng kim giữa */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#170E09]/90 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#170E09]/90 to-transparent z-10" />

        {/* Kim chỉ chính giữa chuẩn CS:GO / CS2 kèm ánh sáng dừng kim */}
        <div
          className={`pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 z-20 transition-all duration-300 ${
            !spinning && activeResult
              ? 'w-1.5 bg-[#FEF08A] shadow-[0_0_18px_4px_#FACC15]'
              : 'w-1 bg-[#FACC15] shadow-[0_0_12px_#FACC15]'
          }`}
        />
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[10px] border-l-transparent border-r-transparent border-t-[#FACC15] z-20" />
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-b-[10px] border-l-transparent border-r-transparent border-b-[#FACC15] z-20" />

        <div
          className="flex items-center h-full px-1 will-change-transform"
          style={{
            gap: `${CARD_GAP}px`,
            transform: `translate3d(${-offsetX}px, 0, 0)`,
          }}
        >
          {strip.map((entry, idx) => {
            const rm = GACHA_RARITY_META[entry.rarity];
            const furn = entry.kind === 'furniture' ? CATALOG_MAP.get(entry.targetId) : null;
            const rec = entry.kind === 'recipe' ? RECIPE_MAP.get(entry.targetId) : null;
            const staff = entry.kind === 'staff' ? GACHA_EXCLUSIVE_STAFF_MAP.get(entry.targetId) : null;

            return (
              <div
                key={`${idx}_${entry.targetId}`}
                style={{
                  width: `${CARD_W}px`,
                  borderColor: rm.border,
                  backgroundColor: rm.bg,
                }}
                className="h-[88px] rounded-xl border-2 shrink-0 p-1 flex flex-col items-center justify-between text-center"
              >
                <div className="h-[50px] flex items-center justify-center">
                  {furn && <FurnitureArtwork item={furn} size={44} />}
                  {rec && <DishArtwork recipe={rec} size={44} />}
                  {staff && (
                    <div
                      style={{ backgroundColor: staff.appearance.outfitColor, borderColor: rm.border }}
                      className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-white font-black text-xs shadow"
                    >
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div className="w-full text-[9px] font-extrabold text-[#4A2E1B] truncate leading-tight">
                  {getEntryTitle(entry)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {spinning && (
        <div className="flex justify-end">
          <button
            type="button"
            data-testid="gacha-skip-btn"
            onClick={handleSkip}
            className="min-h-8 px-3 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#4A2E1B] text-xs font-extrabold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
          >
            <FastForward className="w-3.5 h-3.5" /> Bỏ qua hiệu ứng
          </button>
        </div>
      )}
    </div>
  );
};
