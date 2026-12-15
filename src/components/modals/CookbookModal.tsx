import { ArrowUpDown, BookOpen, Clock, Coins, Crown, Flame, Lock, Search, Star } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  calculateStarServings,
  calculateStarUnitPrice,
  formatDurationVi,
  getStarThresholds,
} from '../../constants/balance';
import {
  ALL_EXTENDED_RECIPES,
  checkRecipeUnlocked,
  collectActiveStoveAndCounterDishes,
  CUISINE_TABS,
  isRecipeReadyForNewCook,
} from '../../data/recipes';
import { canAffordCookingIngredient } from '../../store/financeAndPayroll';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { CuisineId } from '../../types/game';
import { DishArtwork } from '../DishArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// SỔ THỰC ĐƠN V2.1: GIẢM 25% GIỜ NẤU, LỌC "CHƯA CÓ TRÊN BẾP", 7 MÙA & HÒM BÁU
// ============================================================================

type RecipeStatusFilter = 'all' | 'not_on_stove' | 'unlocked' | 'locked' | 'cooked' | 'uncooked';

const STATUS_PILLS: readonly { id: RecipeStatusFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'not_on_stove', label: 'Chưa có trên bếp & quầy' },
  { id: 'unlocked', label: 'Đã mở khóa' },
  { id: 'locked', label: 'Chưa mở khóa' },
  { id: 'cooked', label: 'Đã nấu (Có sao)' },
  { id: 'uncooked', label: 'Chưa nấu (0★)' },
];

export const CookbookModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const masteryMap = useGameStore((s) => s.recipeMastery);
  const ownedGachaRecipes = useGameStore((s) => s.ownedGachaRecipes);
  const furniture = useGameStore((s) => s.furniture);
  const selectedStoveUid = useGameStore((s) => s.selectedStoveUid);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const totalBatchesCooked = useGameStore((s) => s.stats.totalBatchesCooked);

  const [cuisine, setCuisine] = useState<CuisineId | 'all' | 'seasonal' | 'gacha'>('all');
  const [statusFilter, setStatusFilter] = useState<RecipeStatusFilter>('all');
  const [sortByCookTime, setSortByCookTime] = useState(false);
  const [query, setQuery] = useState('');

  // Tập hợp toàn bộ món đang có trên bếp (cooking/ready) và trên quầy line (servingsRemaining > 0)
  const { onStoveIds, onCounterIds, activeDishIds } = useMemo(
    () => collectActiveStoveAndCounterDishes(furniture),
    [furniture]
  );

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ALL_EXTENDED_RECIPES.filter((r) => {
      if (cuisine === 'seasonal') {
        if (!r.seasonId) return false;
      } else if (cuisine === 'gacha') {
        if (!r.gachaRarity) return false;
      } else if (cuisine !== 'all') {
        if (r.cuisine !== cuisine || r.seasonId || r.gachaRarity) return false;
      }
      if (q && !r.name.toLowerCase().includes(q)) return false;

      if (statusFilter === 'not_on_stove') {
        return isRecipeReadyForNewCook(r, level, masteryMap, ownedGachaRecipes, activeDishIds);
      }
      const unlock = checkRecipeUnlocked(r, level, masteryMap, ownedGachaRecipes);
      const cookedCount = masteryMap[r.id]?.cooksCompleted ?? 0;

      if (statusFilter === 'unlocked') return unlock.unlocked;
      if (statusFilter === 'locked') return !unlock.unlocked;
      if (statusFilter === 'cooked') return cookedCount > 0;
      if (statusFilter === 'uncooked') return cookedCount === 0;
      return true;
    });

    return [...list].sort((a, b) => {
      const unA = checkRecipeUnlocked(a, level, masteryMap, ownedGachaRecipes).unlocked ? 0 : 1;
      const unB = checkRecipeUnlocked(b, level, masteryMap, ownedGachaRecipes).unlocked ? 0 : 1;
      if (unA !== unB) return unA - unB;
      if (sortByCookTime && unA === 0) {
        if (a.cookTimeSec !== b.cookTimeSec) return a.cookTimeSec - b.cookTimeSec;
      }
      if (a.unlockLevel !== b.unlockLevel) return a.unlockLevel - b.unlockLevel;
      const preA = a.prerequisiteStar ?? 0;
      const preB = b.prerequisiteStar ?? 0;
      if (preA !== preB) return preA - preB;
      return a.ingredientCost - b.ingredientCost;
    });
  }, [cuisine, statusFilter, sortByCookTime, query, level, masteryMap, ownedGachaRecipes, activeDishIds]);

  if (activeModal !== 'cookbook') return null;

  const sidebar = (
    <>
      <div className="relative mb-1">
        <Search className="w-3.5 h-3.5 text-[#7C5134] absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          id="cookbook-search"
          name="cookbookSearch"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm tên món..."
          aria-label="Tìm tên món ăn"
          className="w-full h-9 pl-8 pr-2 rounded-xl bg-white border-2 border-[#5C3A21]/50 text-xs font-semibold text-[#4A2E1B] focus:outline-none focus:border-[#EA580C]"
        />
      </div>

      <button
        type="button"
        onClick={() => setSortByCookTime((v) => !v)}
        className={`min-h-8 px-2.5 py-1 rounded-xl text-left text-xs font-bold border flex items-center gap-1.5 cursor-pointer mb-1 ${
          sortByCookTime
            ? 'bg-[#4A2E1B] text-[#FEF3C7] border-[#4A2E1B]'
            : 'bg-white/85 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
        }`}
      >
        <ArrowUpDown className="w-3.5 h-3.5 shrink-0" />
        <span>{sortByCookTime ? 'Đang xếp: Thời gian nấu' : 'Đang xếp: Theo Cấp mở'}</span>
      </button>

      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        Danh mục món ăn
      </div>
      {CUISINE_TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setCuisine(t.id)}
          className={`min-h-8 px-2.5 py-1 rounded-xl text-left text-xs font-bold border cursor-pointer ${
            cuisine === t.id
              ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
              : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
          }`}
        >
          {t.label}
        </button>
      ))}
    </>
  );

  return (
    <LandscapeModal
      title={`Sổ Thực Đơn (${filteredRecipes.length} món)`}
      icon={<BookOpen className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      <div className="space-y-2.5">
        <div
          role="group"
          aria-label="Bộ lọc trạng thái món ăn"
          className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#5C3A21]/15"
        >
          {STATUS_PILLS.map((pill) => (
            <button
              key={pill.id}
              type="button"
              data-testid={`cookbook-filter-${pill.id}`}
              onClick={() => setStatusFilter(pill.id)}
              className={`min-h-8 px-3 py-1 rounded-full border text-xs font-extrabold cursor-pointer transition-colors ${
                statusFilter === pill.id
                  ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                  : 'bg-[#FDECC8]/75 hover:bg-[#FDE68A] text-[#4A2E1B] border-[#5C3A21]/35'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {filteredRecipes.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs sm:text-sm font-bold text-[#7C5134] bg-[#FFF8EC]/80 border-2 border-dashed border-[#5C3A21]/25 rounded-2xl">
            {statusFilter === 'not_on_stove'
              ? 'Tất cả món bạn đã mở khóa hiện đều đang có trên bếp hoặc quầy line!'
              : 'Không tìm thấy món ăn khớp bộ lọc hiện tại.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredRecipes.map((recipe) => {
              const unlock = checkRecipeUnlocked(recipe, level, masteryMap, ownedGachaRecipes);
              const mastery = masteryMap[recipe.id];
              const cookedCount = mastery?.cooksCompleted ?? 0;
              const star = mastery?.starLevel ?? 1;
              const baseServ = calculateStarServings(recipe.baseServings, star);
              const servings =
                recipe.exclusivePassive === 'pho_hot_stone' ? Math.round(baseServ * 1.4) : baseServ;
              const unitPrice = calculateStarUnitPrice(recipe.basePricePerPlate, star);
              const effectiveCost =
                recipe.exclusivePassive === 'chicken_hotpot_50cost'
                  ? Math.max(1, Math.round(recipe.ingredientCost * 0.5))
                  : recipe.ingredientCost;
              const netProfit = servings * unitPrice - effectiveCost;
              const thresholds = getStarThresholds(recipe.cookTimeSec);
              const nextStarTarget = star < 5 ? thresholds[star - 1] : thresholds[4];
              const canAfford = canAffordCookingIngredient(coins, effectiveCost);
              const isOnStove = onStoveIds.has(recipe.id);
              const isOnCounter = onCounterIds.has(recipe.id);

              return (
                <div
                  key={recipe.id}
                  data-recipe-id={recipe.id}
                  data-recipe-unlocked={unlock.unlocked ? '1' : '0'}
                  className={`rounded-2xl p-2.5 border-2 flex items-center gap-2.5 shadow-sm hover:shadow-md transition-shadow ${
                    recipe.gachaRarity === 'gold'
                      ? 'bg-[#FEFCE8] border-[#EAB308]'
                      : recipe.gachaRarity === 'red'
                        ? 'bg-[#FEF2F2] border-[#DC2626]'
                        : recipe.gachaRarity === 'purple'
                          ? 'bg-[#FAF5FF] border-[#9333EA]'
                          : recipe.isLegendary
                            ? 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] border-[#D97706]'
                            : unlock.unlocked
                              ? 'bg-white border-[#5C3A21]/35'
                              : 'bg-[#F5F5F4] border-[#A8A29E]/70 opacity-88'
                  }`}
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
                      <h3 className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">
                        {recipe.name}
                      </h3>
                      <span className="flex items-center gap-0.5 text-[11px] font-extrabold text-[#D97706] shrink-0">
                        <Star className="w-3 h-3 fill-[#FACC15] text-[#EAB308]" />
                        {cookedCount > 0 ? `${star}★` : '0★'}
                      </span>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[#5C3A21]">
                      <span className="px-1.5 py-0.1 rounded bg-[#FDECC8] text-[10px] font-bold text-[#7C5134]">
                        {recipe.seasonId ? 'Mùa lễ hội' : recipe.gachaRarity ? 'Hòm báu' : `Lv.${recipe.unlockLevel}`}
                      </span>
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
                        {tutorialStep === 1 && totalBatchesCooked === 0 && unlock.unlocked ? (
                          <span className="font-extrabold text-[#EA580C]">5 giây (Hướng dẫn)</span>
                        ) : (
                          formatDurationVi(recipe.cookTimeSec)
                        )}
                      </span>
                      <span>{servings} đĩa</span>
                      <span className="text-[#15803D]">Lãi +{netProfit.toLocaleString('vi-VN')}</span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      {!unlock.unlocked ? (
                        <span className="text-[11px] font-bold text-[#9F1239] flex items-center gap-1 truncate">
                          <Lock className="w-3 h-3 shrink-0" /> {unlock.reason}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-[#7C5134] truncate">
                          {recipe.exclusivePassiveDesc ?? `Đã nấu: ${Math.floor(cookedCount)}/${nextStarTarget} (+${recipe.expReward} EXP)`}
                        </span>
                      )}

                      <button
                        type="button"
                        data-tutorial={recipe.id === 'vn_01' ? 'cook-vn_01' : undefined}
                        disabled={!unlock.unlocked || !canAfford}
                        onClick={() => gameActions.startCookingOnStove(recipe.id, selectedStoveUid)}
                        className={`min-h-9 px-2.5 py-1 rounded-xl border text-xs font-extrabold flex items-center gap-1 shrink-0 transition-all ${
                          unlock.unlocked && canAfford
                            ? 'bg-gradient-to-b from-[#22C55E] to-[#16A34A] hover:from-[#16A34A] hover:to-[#15803D] text-white border-[#4A2E1B] shadow-[0_2px_0_#14532D] active:translate-y-[1px] cursor-pointer'
                            : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>Nấu</span>
                        <span className="flex items-center gap-0.5 text-[11px]">
                          (<Coins className="w-3 h-3" />
                          {effectiveCost.toLocaleString('vi-VN')})
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </LandscapeModal>
  );
};
