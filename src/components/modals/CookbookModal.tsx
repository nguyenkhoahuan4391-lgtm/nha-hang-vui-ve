import { ArrowUpDown, BookOpen, ListPlus, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import {
  ALL_EXTENDED_RECIPES,
  checkRecipeUnlocked,
  collectActiveStoveAndCounterDishes,
  CUISINE_TABS,
  isRecipeReadyForNewCook,
} from '../../data/recipes';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { CuisineId, RecipeDef } from '../../types/game';
import { CookbookRecipeCard } from './CookbookRecipeCard';
import { DishAwakeningDialog } from './DishAwakeningDialog';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// SỔ THỰC ĐƠN V2.2.2: 263 MÓN, TINH LUYỆN 3 NHÁNH, LỌC BẾP+QUẦY & XẾP HÀNG HANOK
// ============================================================================

type RecipeStatusFilter =
  | 'all'
  | 'not_on_stove'
  | 'unlocked'
  | 'locked'
  | 'cooked'
  | 'uncooked'
  | 'awakened'
  | 'unawakened';

const STATUS_PILLS: readonly { id: RecipeStatusFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'not_on_stove', label: 'Chưa có trên bếp & quầy' },
  { id: 'unlocked', label: 'Đã mở khóa' },
  { id: 'locked', label: 'Chưa mở khóa' },
  { id: 'cooked', label: 'Đã nấu (Có sao)' },
  { id: 'uncooked', label: 'Chưa nấu (0★)' },
  { id: 'awakened', label: 'Đã Tinh Luyện' },
  { id: 'unawakened', label: 'Chưa Tinh Luyện' },
];

export const CookbookModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const masteryMap = useGameStore((s) => s.recipeMastery);
  const ownedGachaRecipes = useGameStore((s) => s.ownedGachaRecipes);
  const ownedAchievementRecipes = useGameStore((s) => s.ownedAchievementRecipes);
  const awakenedDishes = useGameStore((s) => s.awakenedDishes);
  const furniture = useGameStore((s) => s.furniture);
  const selectedStoveUid = useGameStore((s) => s.selectedStoveUid);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const totalBatchesCooked = useGameStore((s) => s.stats.totalBatchesCooked);

  const [cuisine, setCuisine] = useState<CuisineId | 'all' | 'seasonal' | 'gacha'>('all');
  const [statusFilter, setStatusFilter] = useState<RecipeStatusFilter>('all');
  const [sortByCookTime, setSortByCookTime] = useState(false);
  const [query, setQuery] = useState('');
  const [awakeningTarget, setAwakeningTarget] = useState<RecipeDef | null>(null);

  const selectedStove = selectedStoveUid
    ? furniture.find((f) => f.uid === selectedStoveUid)
    : undefined;
  const isHanokQueueMode = Boolean(
    selectedStove &&
      CATALOG_MAP.get(selectedStove.itemId)?.passiveId === 'seoul_hanok_queue' &&
      selectedStove.stoveState &&
      selectedStove.stoveState.status !== 'idle'
  );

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
        if (!r.gachaRarity && !r.isAchievementExclusive) return false;
      } else if (cuisine !== 'all') {
        if (r.cuisine !== cuisine || r.seasonId || r.gachaRarity || r.isAchievementExclusive) {
          return false;
        }
      }
      if (q && !r.name.toLowerCase().includes(q)) return false;

      if (statusFilter === 'not_on_stove') {
        return isRecipeReadyForNewCook(
          r,
          level,
          masteryMap,
          ownedGachaRecipes,
          activeDishIds,
          new Date(),
          ownedAchievementRecipes
        );
      }
      const unlock = checkRecipeUnlocked(
        r,
        level,
        masteryMap,
        ownedGachaRecipes,
        new Date(),
        ownedAchievementRecipes
      );
      const cookedCount = masteryMap[r.id]?.cooksCompleted ?? 0;
      const isAwakened = Boolean(awakenedDishes[r.id]);

      if (statusFilter === 'unlocked') return unlock.unlocked;
      if (statusFilter === 'locked') return !unlock.unlocked;
      if (statusFilter === 'cooked') return cookedCount > 0;
      if (statusFilter === 'uncooked') return cookedCount === 0;
      if (statusFilter === 'awakened') return isAwakened;
      if (statusFilter === 'unawakened') return !isAwakened;
      return true;
    });

    return [...list].sort((a, b) => {
      const unA = checkRecipeUnlocked(a, level, masteryMap, ownedGachaRecipes, new Date(), ownedAchievementRecipes).unlocked ? 0 : 1;
      const unB = checkRecipeUnlocked(b, level, masteryMap, ownedGachaRecipes, new Date(), ownedAchievementRecipes).unlocked ? 0 : 1;
      if (unA !== unB) return unA - unB;
      if (sortByCookTime && unA === 0 && a.cookTimeSec !== b.cookTimeSec) {
        return a.cookTimeSec - b.cookTimeSec;
      }
      if (a.unlockLevel !== b.unlockLevel) return a.unlockLevel - b.unlockLevel;
      const preA = a.prerequisiteStar ?? 0;
      const preB = b.prerequisiteStar ?? 0;
      if (preA !== preB) return preA - preB;
      return a.ingredientCost - b.ingredientCost;
    });
  }, [
    cuisine,
    statusFilter,
    sortByCookTime,
    query,
    level,
    masteryMap,
    ownedGachaRecipes,
    ownedAchievementRecipes,
    awakenedDishes,
    activeDishIds,
  ]);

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
    <>
      <LandscapeModal
        title={
          isHanokQueueMode
            ? `Xếp Hàng 1 Món Kế Tiếp (Bếp Hanok • ${filteredRecipes.length} món)`
            : `Sổ Thực Đơn (${filteredRecipes.length} món)`
        }
        icon={<BookOpen className="w-5 h-5" />}
        onClose={() => {
          setAwakeningTarget(null);
          gameActions.setActiveModal('none');
        }}
        sidebar={sidebar}
      >
        <div className="space-y-2.5">
          {isHanokQueueMode && (
            <div className="rounded-xl bg-[#E0F2FE] border border-[#0284C7] px-3 py-1.5 text-xs font-extrabold text-[#0369A1] flex items-center gap-2">
              <ListPlus className="w-4 h-4 shrink-0" />
              <span>
                Đang xếp hàng 1 món dự bị cho Bếp Nướng Đá Liên Hoàn Hanok — khác nền ẩm thực hoàn ngay 15% vốn khi tự bật bếp!
              </span>
            </div>
          )}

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
                : statusFilter === 'awakened'
                  ? 'Chưa có món ăn nào được Tinh Luyện. Hãy luyện món lên 5★ để mở Tinh Luyện 3 nhánh!'
                  : 'Không tìm thấy món ăn khớp bộ lọc hiện tại.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredRecipes.map((recipe) => (
                <CookbookRecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  unlock={checkRecipeUnlocked(
                    recipe,
                    level,
                    masteryMap,
                    ownedGachaRecipes,
                    new Date(),
                    ownedAchievementRecipes
                  )}
                  mastery={masteryMap[recipe.id]}
                  masteryMap={masteryMap}
                  awakenedDishes={awakenedDishes}
                  coins={coins}
                  isOnStove={onStoveIds.has(recipe.id)}
                  isOnCounter={onCounterIds.has(recipe.id)}
                  isTutorialFirst={tutorialStep === 1 && totalBatchesCooked === 0}
                  isHanokQueueMode={isHanokQueueMode}
                  onOpenAwaken={() => setAwakeningTarget(recipe)}
                  onCookOrQueue={() => {
                    if (isHanokQueueMode && selectedStoveUid) {
                      gameActions.queueRecipeOnHanokStove(selectedStoveUid, recipe.id);
                    } else {
                      gameActions.startCookingOnStove(recipe.id, selectedStoveUid);
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </LandscapeModal>

      {awakeningTarget && (
        <DishAwakeningDialog
          recipe={awakeningTarget}
          coins={coins}
          onCancel={() => setAwakeningTarget(null)}
          onConfirm={(branch) => {
            const ok = gameActions.awakenDish(awakeningTarget.id, branch);
            if (ok) setAwakeningTarget(null);
          }}
        />
      )}
    </>
  );
};
