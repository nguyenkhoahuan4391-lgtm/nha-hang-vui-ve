import { Clock, Coins, Crown, Flame, ListPlus, Lock, Sparkles, Star } from 'lucide-react';
import React from 'react';
import {
  calculateStarServings,
  calculateStarUnitPrice,
  formatDurationVi,
  getStarThresholds,
} from '../../constants/balance';
import { GACHA_RARITY_META } from '../../data/gachaBoxes';
import type { RecipeUnlockCheck } from '../../data/recipes';
import {
  applyAwakeningCookTimeSec,
  applyAwakeningServings,
  applyAwakeningUnitPrice,
  AWAKENING_BRANCH_META,
  isDishEligibleForAwakening,
} from '../../engine/dishAwakening';
import { canAffordCookingIngredient } from '../../store/financeAndPayroll';
import type { DishAwakeningBranch, RecipeDef, RecipeMastery } from '../../types/game';
import { DishArtwork } from '../DishArtwork';

// ============================================================================
// THẺ MÓN ĂN TRONG SỔ THỰC ĐƠN V2.2.2 (TINH LUYỆN 3 NHÁNH + XẾP HÀNG HANOK)
// ============================================================================

interface CookbookRecipeCardProps {
  recipe: RecipeDef;
  unlock: RecipeUnlockCheck;
  mastery: RecipeMastery | undefined;
  masteryMap: Record<string, RecipeMastery>;
  awakenedDishes: Record<string, DishAwakeningBranch>;
  coins: number;
  isOnStove: boolean;
  isOnCounter: boolean;
  isTutorialFirst: boolean;
  isHanokQueueMode: boolean;
  onCookOrQueue: () => void;
  onOpenAwaken: () => void;
}

export const CookbookRecipeCard: React.FC<CookbookRecipeCardProps> = ({
  recipe,
  unlock,
  mastery,
  masteryMap,
  awakenedDishes,
  coins,
  isOnStove,
  isOnCounter,
  isTutorialFirst,
  isHanokQueueMode,
  onCookOrQueue,
  onOpenAwaken,
}) => {
  const cookedCount = mastery?.cooksCompleted ?? 0;
  const star = mastery?.starLevel ?? 1;
  const branch = awakenedDishes[recipe.id];
  const branchMeta = branch ? AWAKENING_BRANCH_META[branch] : null;
  const canAwaken = isDishEligibleForAwakening(recipe.id, masteryMap, awakenedDishes);

  const baseServ = calculateStarServings(recipe.baseServings, star);
  const phoAdjusted = recipe.exclusivePassive === 'pho_hot_stone' ? Math.round(baseServ * 1.4) : baseServ;
  const servings = applyAwakeningServings(phoAdjusted, branch);
  const unitPrice = applyAwakeningUnitPrice(calculateStarUnitPrice(recipe.basePricePerPlate, star), branch);
  const effectiveCookSec = applyAwakeningCookTimeSec(recipe.cookTimeSec, branch);
  const effectiveCost =
    recipe.exclusivePassive === 'chicken_hotpot_50cost'
      ? Math.max(1, Math.round(recipe.ingredientCost * 0.5))
      : recipe.ingredientCost;
  const netProfit = servings * unitPrice - effectiveCost;
  const thresholds = getStarThresholds(recipe.cookTimeSec);
  const nextStarTarget = star < 5 ? thresholds[star - 1] : thresholds[4];
  const canAfford = isHanokQueueMode || canAffordCookingIngredient(coins, effectiveCost);

  const sheenCls = recipe.isAchievementExclusive
    ? 'luxury-dish-sheen luxury-sheen-platinum'
    : recipe.gachaRarity === 'diamond'
      ? 'luxury-dish-sheen luxury-sheen-diamond'
      : recipe.gachaRarity === 'gold'
        ? 'luxury-dish-sheen luxury-sheen-gold'
        : recipe.gachaRarity === 'red'
          ? 'luxury-dish-sheen luxury-sheen-red'
          : recipe.gachaRarity === 'purple'
            ? 'luxury-dish-sheen luxury-sheen-purple'
            : '';

  const cardTheme = recipe.isAchievementExclusive
    ? 'bg-gradient-to-br from-[#ECFDF5] to-[#F8FAFC] border-[#10B981]'
    : recipe.gachaRarity === 'diamond'
      ? 'bg-gradient-to-br from-[#F0F9FF] to-[#E0F2FE] border-[#0284C7]'
      : recipe.gachaRarity === 'gold'
        ? 'bg-[#FEFCE8] border-[#EAB308]'
        : recipe.gachaRarity === 'red'
          ? 'bg-[#FEF2F2] border-[#DC2626]'
          : recipe.gachaRarity === 'purple'
            ? 'bg-[#FAF5FF] border-[#9333EA]'
            : recipe.isLegendary
              ? 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] border-[#D97706]'
              : unlock.unlocked
                ? 'bg-white border-[#5C3A21]/35'
                : 'bg-[#F5F5F4] border-[#A8A29E]/70 opacity-88';

  return (
    <div
      data-recipe-id={recipe.id}
      data-recipe-unlocked={unlock.unlocked ? '1' : '0'}
      data-awakened={branch ?? ''}
      className={`rounded-2xl p-2.5 border-2 flex items-center gap-2.5 shadow-sm hover:shadow-md transition-shadow ${cardTheme} ${sheenCls}`}
    >
      <div className="relative shrink-0 bg-[#FFF8EC] border border-[#5C3A21]/25 rounded-2xl p-1">
        <DishArtwork recipe={recipe} size={54} />
        {cookedCount === 0 && unlock.unlocked && (
          <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.2 rounded-md bg-[#E11D48] text-white text-[9px] font-extrabold">
            x2 EXP
          </span>
        )}
        {mastery?.hasCrown && (
          <Crown className="w-4 h-4 text-[#D97706] fill-[#FACC15] absolute -top-1.5 -right-1.5" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <h3 className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">{recipe.name}</h3>
          <span className="flex items-center gap-0.5 text-[11px] font-extrabold text-[#D97706] shrink-0">
            <Star className="w-3 h-3 fill-[#FACC15] text-[#EAB308]" />
            {cookedCount > 0 ? `${star}★` : '0★'}
          </span>
        </div>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-[#5C3A21]">
          <span className="px-1.5 py-0.1 rounded bg-[#FDECC8] text-[10px] font-bold text-[#7C5134]">
            {recipe.isAchievementExclusive
              ? '❖ Bạch Kim'
              : recipe.seasonId
                ? 'Mùa lễ hội'
                : recipe.gachaRarity && recipe.gachaRarity !== 'common'
                  ? GACHA_RARITY_META[recipe.gachaRarity].label
                  : `Lv.${recipe.unlockLevel}`}
          </span>
          {branchMeta && (
            <span
              data-testid={`awaken-badge-${recipe.id}`}
              style={{
                backgroundColor: branchMeta.badgeBg,
                color: branchMeta.badgeText,
                borderColor: branchMeta.badgeBorder,
              }}
              className="px-1.5 py-0.1 rounded border text-[10px] font-black"
            >
              {branchMeta.icon} {branchMeta.shortLabel}
            </span>
          )}
          {isOnStove && (
            <span className="px-1.5 py-0.1 rounded bg-[#FEE2E2] text-[10px] font-extrabold text-[#B91C1C]">
              Đang trên bếp
            </span>
          )}
          {isOnCounter && (
            <span className="px-1.5 py-0.1 rounded bg-[#FEF3C7] text-[10px] font-extrabold text-[#B45309]">
              Đang trên quầy
            </span>
          )}
          <span className="flex items-center gap-0.5">
            <Clock className="w-3 h-3 text-[#EA580C]" />
            {isTutorialFirst && unlock.unlocked ? (
              <span className="font-extrabold text-[#EA580C]">5 giây (Hướng dẫn)</span>
            ) : (
              formatDurationVi(effectiveCookSec)
            )}
          </span>
          <span>{servings} đĩa</span>
          <span className="text-[#15803D]">Lãi +{netProfit.toLocaleString('vi-VN')}</span>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-1.5">
          {!unlock.unlocked ? (
            <span className="text-[11px] font-bold text-[#9F1239] flex items-center gap-1 truncate">
              <Lock className="w-3 h-3 shrink-0" /> {unlock.reason}
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-[#7C5134] truncate">
              {recipe.exclusivePassiveDesc ??
                `Đã nấu: ${Math.floor(cookedCount)}/${nextStarTarget} (+${recipe.expReward} EXP)`}
            </span>
          )}

          <div className="flex items-center gap-1 shrink-0">
            {canAwaken && (
              <button
                type="button"
                data-testid={`awaken-open-${recipe.id}`}
                onClick={onOpenAwaken}
                className="min-h-8 px-2 py-1 rounded-xl bg-[#FAF5FF] hover:bg-[#F3E8FF] border border-[#9333EA] text-[11px] font-black text-[#7E22CE] flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" /> Tinh Luyện
              </button>
            )}

            <button
              type="button"
              data-tutorial={recipe.id === 'vn_01' ? 'cook-vn_01' : undefined}
              disabled={!unlock.unlocked || !canAfford}
              onClick={onCookOrQueue}
              className={`min-h-8 px-2.5 py-1 rounded-xl border text-xs font-extrabold flex items-center gap-1 transition-all ${
                unlock.unlocked && canAfford
                  ? isHanokQueueMode
                    ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white border-[#4A2E1B] cursor-pointer'
                    : 'bg-gradient-to-b from-[#22C55E] to-[#16A34A] hover:from-[#16A34A] hover:to-[#15803D] text-white border-[#4A2E1B] shadow-[0_2px_0_#14532D] active:translate-y-[1px] cursor-pointer'
                  : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
              }`}
            >
              {isHanokQueueMode ? (
                <>
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Xếp hàng</span>
                </>
              ) : (
                <>
                  <Flame className="w-3.5 h-3.5" />
                  <span>Nấu</span>
                  <span className="flex items-center gap-0.5 text-[11px]">
                    (<Coins className="w-3 h-3" />
                    {effectiveCost.toLocaleString('vi-VN')})
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
