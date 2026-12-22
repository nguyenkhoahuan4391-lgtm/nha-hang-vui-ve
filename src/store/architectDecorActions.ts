import { CATALOG_MAP } from '../constants/starterData';
import { ARCHITECT_PALETTE_MAP, ARCHITECT_STYLE_TEMPLATES } from '../data/architectPalettesAndPresets';
import {
  placeArchitectRug,
  placeArchitectWallDecor,
  removeArchitectRugAt,
  removeArchitectWallDecorAt,
  setArchitectPalette,
} from '../engine/architect/architectCreativeOps';
import { cloneArchitectLayout } from '../engine/architect/architectGrid';
import { isFurnitureValidOnArchitectLayout } from '../engine/architect/architectReconcile';
import { soundEngine } from '../engine/audio';
import { getRotatedSpan } from '../engine/isoMath';
import type {
  ArchitectDecorFilter,
  ArchitectLayout,
  ArchitectPaletteId,
  ArchitectStudioTab,
  RugStyleId,
  WallDecorKind,
} from '../types/architect';
import type { Direction, FurnitureNudge, PlacedFurniture } from '../types/game';
import type { GameStoreState } from './storeTypes';

// ============================================================================
// HÀNH ĐỘNG STUDIO TAB "NỘI THẤT & DECOR", BẢNG MÀU & GỢI Ý MẪU (V3.1.5)
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState), skipSave?: boolean) => void;

const NUDGE_CYCLE: readonly FurnitureNudge[] = ['center', 'left', 'right', 'wall'];
const NUDGE_LABELS: Record<FurnitureNudge, string> = {
  center: 'Chính giữa',
  left: 'Lệch trái',
  right: 'Lệch phải',
  wall: 'Sát tường',
};

export function createDefaultArchitectStudioUiState() {
  return {
    architectTab: 'architecture' as ArchitectStudioTab,
    architectDecorFilter: 'seating' as ArchitectDecorFilter,
    architectFurnitureDraft: null as PlacedFurniture[] | null,
    architectInventoryDraft: null as Record<string, number> | null,
    architectSelectedFurnUid: null as string | null,
    architectPlacingItemId: null as string | null,
    architectMovingFurnUid: null as string | null,
    architectDecorRotation: 0 as Direction,
    architectSelectedRugStyle: null as RugStyleId | null,
    architectSelectedWallDecor: null as WallDecorKind | null,
    architectEraseLayerMode: 'none' as 'none' | 'rug' | 'wall_decor',
  };
}

function hasOverlapInDraft(
  furniture: readonly PlacedFurniture[],
  gx: number,
  gy: number,
  spanX: number,
  spanY: number,
  ignoreUid: string | null
): boolean {
  for (let i = 0; i < furniture.length; i++) {
    const f = furniture[i];
    if (ignoreUid && f.uid === ignoreUid) continue;
    const m = CATALOG_MAP.get(f.itemId);
    if (!m) continue;
    const { spanX: fx, spanY: fy } = getRotatedSpan(m.width, m.depth, f.rotation);
    if (gx < f.gx + fx && gx + spanX > f.gx && gy < f.gy + fy && gy + spanY > f.gy) {
      return true;
    }
  }
  return false;
}

export function canPlaceFurnitureInStudioDraft(
  layout: ArchitectLayout,
  furniture: readonly PlacedFurniture[],
  itemId: string,
  gx: number,
  gy: number,
  rotation: Direction,
  ignoreUid: string | null = null
): boolean {
  const meta = CATALOG_MAP.get(itemId);
  if (!meta) return false;
  const candidate: PlacedFurniture = { uid: ignoreUid ?? 'tmp', itemId, gx, gy, rotation };
  if (!isFurnitureValidOnArchitectLayout(layout, candidate)) return false;
  const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, rotation);
  return !hasOverlapInDraft(furniture, gx, gy, spanX, spanY, ignoreUid);
}

function findStudioFurnitureAt(furniture: readonly PlacedFurniture[], gx: number, gy: number): PlacedFurniture | null {
  for (let i = furniture.length - 1; i >= 0; i--) {
    const f = furniture[i];
    const m = CATALOG_MAP.get(f.itemId);
    if (!m) continue;
    const { spanX, spanY } = getRotatedSpan(m.width, m.depth, f.rotation);
    if (gx >= f.gx && gx < f.gx + spanX && gy >= f.gy && gy < f.gy + spanY) return f;
  }
  return null;
}

export function createArchitectDecorActions(getState: StateGetter, setState: StateSetter, showToast: (msg: string) => void) {
  return {
    setArchitectTab(tab: ArchitectStudioTab): void {
      setState({
        architectTab: tab,
        architectSelectedFurnUid: null,
        architectPlacingItemId: null,
        architectMovingFurnUid: null,
        architectSelectedRugStyle: null,
        architectSelectedWallDecor: null,
        architectEraseLayerMode: 'none',
      }, true);
    },

    setArchitectDecorFilter(filter: ArchitectDecorFilter): void {
      setState({
        architectDecorFilter: filter,
        architectPlacingItemId: null,
        architectMovingFurnUid: null,
        architectSelectedRugStyle: filter === 'rugs' ? 'rug_persian_2x2' : null,
        architectSelectedWallDecor: filter === 'wall_decor' ? 'art_frame' : null,
        architectEraseLayerMode: 'none',
      }, true);
    },

    selectStudioPlacingItem(itemId: string | null): void {
      setState({
        architectPlacingItemId: itemId,
        architectMovingFurnUid: null,
        architectSelectedFurnUid: null,
        architectSelectedRugStyle: null,
        architectSelectedWallDecor: null,
        architectEraseLayerMode: 'none',
      }, true);
    },

    selectStudioRugStyle(styleId: RugStyleId | null): void {
      setState({
        architectSelectedRugStyle: styleId,
        architectSelectedWallDecor: null,
        architectPlacingItemId: null,
        architectMovingFurnUid: null,
        architectSelectedFurnUid: null,
        architectEraseLayerMode: 'none',
      }, true);
    },

    selectStudioWallDecor(kind: WallDecorKind | null): void {
      setState({
        architectSelectedWallDecor: kind,
        architectSelectedRugStyle: null,
        architectPlacingItemId: null,
        architectMovingFurnUid: null,
        architectSelectedFurnUid: null,
        architectEraseLayerMode: 'none',
      }, true);
    },

    setStudioEraseLayerMode(mode: 'none' | 'rug' | 'wall_decor'): void {
      setState({
        architectEraseLayerMode: mode,
        architectSelectedRugStyle: null,
        architectSelectedWallDecor: null,
        architectPlacingItemId: null,
        architectMovingFurnUid: null,
        architectSelectedFurnUid: null,
      }, true);
    },

    rotateStudioDecorTool(): void {
      const st = getState();
      if (st.architectSelectedFurnUid && st.architectFurnitureDraft && st.architectDraft) {
        const idx = st.architectFurnitureDraft.findIndex((f) => f.uid === st.architectSelectedFurnUid);
        if (idx >= 0) {
          const cur = st.architectFurnitureDraft[idx];
          const nextRot = ((cur.rotation + 1) % 4) as Direction;
          if (!canPlaceFurnitureInStudioDraft(st.architectDraft, st.architectFurnitureDraft, cur.itemId, cur.gx, cur.gy, nextRot, cur.uid)) {
            showToast('Không đủ khoảng trống để xoay vật phẩm tại vị trí này!');
            return;
          }
          const nextList = st.architectFurnitureDraft.map((f, i) => (i === idx ? { ...f, rotation: nextRot } : f));
          soundEngine.playSfx('place_item');
          setState({ architectFurnitureDraft: nextList }, true);
          return;
        }
      }
      if (st.architectSelectedWallDecor || st.architectEraseLayerMode === 'wall_decor') {
        setState({ architectEdgeSide: st.architectEdgeSide === 'N' ? 'W' : 'N' }, true);
        return;
      }
      setState({ architectDecorRotation: ((st.architectDecorRotation + 1) % 4) as Direction }, true);
    },

    cycleSelectedStudioFurnitureNudge(): void {
      const st = getState();
      if (!st.architectSelectedFurnUid || !st.architectFurnitureDraft) return;
      const cur = st.architectFurnitureDraft.find((f) => f.uid === st.architectSelectedFurnUid);
      if (!cur) return;
      const nextNudge = NUDGE_CYCLE[(NUDGE_CYCLE.indexOf(cur.nudge ?? 'center') + 1) % NUDGE_CYCLE.length];
      const nextList = st.architectFurnitureDraft.map((f) => (f.uid === cur.uid ? { ...f, nudge: nextNudge } : f));
      soundEngine.playSfx('place_item');
      setState({ architectFurnitureDraft: nextList }, true);
      showToast(`Đã tinh chỉnh vị trí trong ô: ${NUDGE_LABELS[nextNudge]}`);
    },

    beginMoveSelectedStudioFurniture(): void {
      const st = getState();
      if (!st.architectSelectedFurnUid || !st.architectFurnitureDraft) return;
      const cur = st.architectFurnitureDraft.find((f) => f.uid === st.architectSelectedFurnUid);
      if (!cur) return;
      setState({
        architectMovingFurnUid: cur.uid,
        architectDecorRotation: cur.rotation,
        architectPlacingItemId: null,
      }, true);
      showToast('Chạm vào ô sàn mới để di chuyển vật phẩm (R để xoay)!');
    },

    stashSelectedStudioFurniture(): void {
      const st = getState();
      if (!st.architectSelectedFurnUid || !st.architectFurnitureDraft || !st.architectInventoryDraft) return;
      const target = st.architectFurnitureDraft.find((f) => f.uid === st.architectSelectedFurnUid);
      if (!target) return;
      const nextInv = { ...st.architectInventoryDraft, [target.itemId]: (st.architectInventoryDraft[target.itemId] ?? 0) + 1 };
      const nextFurn = st.architectFurnitureDraft.filter((f) => f.uid !== target.uid);
      soundEngine.playSfx('place_item');
      setState({
        architectFurnitureDraft: nextFurn,
        architectInventoryDraft: nextInv,
        architectSelectedFurnUid: null,
        architectMovingFurnUid: null,
      }, true);
      showToast('Đã cất vật phẩm vào Kho nháp Studio!');
    },

    applyArchitectPalette(paletteId: ArchitectPaletteId): void {
      const st = getState();
      if (!st.architectMode || !st.architectDraft) return;
      const next = setArchitectPalette(st.architectDraft, paletteId);
      if (next === st.architectDraft) return;
      const pName = ARCHITECT_PALETTE_MAP.get(paletteId)?.name ?? paletteId;
      soundEngine.playSfx('place_item');
      setState({
        architectDraft: next,
        architectUndoStack: [...st.architectUndoStack.slice(-39), cloneArchitectLayout(st.architectDraft)],
        architectRedoStack: [],
        architectValidation: null,
      }, true);
      showToast(`Đã đổi tông màu kiến trúc: ${pName}!`);
    },

    applyArchitectStyleTemplate(templateId: string): void {
      const st = getState();
      if (!st.architectMode || !st.architectDraft) return;
      const tpl = ARCHITECT_STYLE_TEMPLATES.find((t) => t.id === templateId);
      if (!tpl) return;
      const built = tpl.build(st.gridSize, st.floorId, st.wallId);
      built.revision = st.architectDraft.revision + 1;
      soundEngine.playSfx('coin_gain');
      setState({
        architectDraft: built,
        architectUndoStack: [...st.architectUndoStack.slice(-39), cloneArchitectLayout(st.architectDraft)],
        architectRedoStack: [],
        architectValidation: null,
      }, true);
      showToast(`Đã áp dụng gợi ý "${tpl.name}" vào bản nháp — tự do chỉnh sửa thêm nhé!`);
    },

    applyStudioDecorClickAtTile(gx: number, gy: number): void {
      const st = getState();
      if (!st.architectMode || !st.architectDraft || !st.architectFurnitureDraft || !st.architectInventoryDraft) return;

      if (st.architectEraseLayerMode === 'rug') {
        const next = removeArchitectRugAt(st.architectDraft, gx, gy);
        if (next !== st.architectDraft) {
          soundEngine.playSfx('place_item');
          setState({ architectDraft: next, architectUndoStack: [...st.architectUndoStack.slice(-39), cloneArchitectLayout(st.architectDraft)], architectRedoStack: [] }, true);
        }
        return;
      }
      if (st.architectEraseLayerMode === 'wall_decor') {
        const next = removeArchitectWallDecorAt(st.architectDraft, st.architectEdgeSide, gx, gy);
        if (next !== st.architectDraft) {
          soundEngine.playSfx('place_item');
          setState({ architectDraft: next, architectUndoStack: [...st.architectUndoStack.slice(-39), cloneArchitectLayout(st.architectDraft)], architectRedoStack: [] }, true);
        }
        return;
      }
      if (st.architectSelectedRugStyle) {
        const res = placeArchitectRug(st.architectDraft, st.architectSelectedRugStyle, gx, gy);
        if (!res.changed) { if (res.error) showToast(res.error); return; }
        soundEngine.playSfx('place_item');
        setState({ architectDraft: res.next, architectUndoStack: [...st.architectUndoStack.slice(-39), cloneArchitectLayout(st.architectDraft)], architectRedoStack: [] }, true);
        return;
      }
      if (st.architectSelectedWallDecor) {
        const res = placeArchitectWallDecor(st.architectDraft, st.architectSelectedWallDecor, st.architectEdgeSide, gx, gy);
        if (!res.changed) { if (res.error) showToast(res.error); return; }
        soundEngine.playSfx('place_item');
        setState({ architectDraft: res.next, architectUndoStack: [...st.architectUndoStack.slice(-39), cloneArchitectLayout(st.architectDraft)], architectRedoStack: [] }, true);
        return;
      }
      if (st.architectMovingFurnUid) {
        const moving = st.architectFurnitureDraft.find((f) => f.uid === st.architectMovingFurnUid);
        if (!moving) return;
        if (!canPlaceFurnitureInStudioDraft(st.architectDraft, st.architectFurnitureDraft, moving.itemId, gx, gy, st.architectDecorRotation, moving.uid)) {
          showToast('Vị trí này không hợp lệ hoặc đang có vật phẩm khác!');
          return;
        }
        const nextList = st.architectFurnitureDraft.map((f) =>
          f.uid === moving.uid ? { ...f, gx, gy, rotation: st.architectDecorRotation } : f
        );
        soundEngine.playSfx('place_item');
        setState({ architectFurnitureDraft: nextList, architectMovingFurnUid: null, architectSelectedFurnUid: moving.uid }, true);
        return;
      }
      if (st.architectPlacingItemId) {
        const count = st.architectInventoryDraft[st.architectPlacingItemId] ?? 0;
        if (count <= 0) { setState({ architectPlacingItemId: null }, true); return; }
        if (!canPlaceFurnitureInStudioDraft(st.architectDraft, st.architectFurnitureDraft, st.architectPlacingItemId, gx, gy, st.architectDecorRotation, null)) {
          showToast('Không thể đặt tại ô này (kiểm tra phân khu Nhà bếp/Sảnh hoặc trùng vật phẩm)!');
          return;
        }
        const uid = `studio_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
        const meta = CATALOG_MAP.get(st.architectPlacingItemId);
        const placed: PlacedFurniture = {
          uid, itemId: st.architectPlacingItemId, gx, gy, rotation: st.architectDecorRotation,
          stoveState: meta?.category === 'stove' ? { recipeId: null, startedAt: null, finishAt: null, servingsReady: 0, status: 'idle' } : undefined,
          counterState: meta?.category === 'counter' ? { recipeId: null, servingsRemaining: 0, maxServings: meta.counterCapacity ?? 40, starLevel: 1, unitPrice: 0 } : undefined,
        };
        const nextInv = { ...st.architectInventoryDraft, [st.architectPlacingItemId]: count - 1 };
        if (nextInv[st.architectPlacingItemId] <= 0) delete nextInv[st.architectPlacingItemId];
        soundEngine.playSfx('place_item');
        setState({
          architectFurnitureDraft: [...st.architectFurnitureDraft, placed],
          architectInventoryDraft: nextInv,
          architectPlacingItemId: (nextInv[st.architectPlacingItemId] ?? 0) > 0 ? st.architectPlacingItemId : null,
          architectSelectedFurnUid: uid,
        }, true);
        return;
      }
      const hit = findStudioFurnitureAt(st.architectFurnitureDraft, gx, gy);
      setState({ architectSelectedFurnUid: hit ? hit.uid : null }, true);
    },
  };
}
