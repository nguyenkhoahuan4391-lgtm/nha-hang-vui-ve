import { toggleArchitectGardenFeature, toggleArchitectTileChamfer } from '../engine/architect/architectCreativeOps';
import { archTileKey, cloneArchitectLayout, countArchitectTiles, createArchitectLayoutFromLegacySquare, eraseArchitectTile, floodFillArchitectFloor, paintArchitectTile, placeArchitectStair, setArchitectEdgePartition, setArchitectTileElevation } from '../engine/architect/architectGrid';
import { createBlankArchitectDraft, reconcileFurnitureWithArchitectLayout } from '../engine/architect/architectReconcile';
import { validateArchitectBlueprint } from '../engine/architect/architectValidator';
import { soundEngine } from '../engine/audio';
import { invalidateWorldLayerCache } from '../engine/worldLayerCache';
import type { ArchitectBlueprint, ArchitectEdgeSide, ArchitectLayout, ArchitectPartitionKind, ArchitectRiserStyle, ArchitectStairStyle, ArchitectToolId } from '../types/architect';
import { MAX_SAVED_BLUEPRINTS } from '../types/architect';
import type { Direction } from '../types/game';
import { createDefaultArchitectStudioUiState } from './architectDecorActions';
import type { GameStoreState } from './storeTypes';

const MAX_ARCHITECT_UNDO = 40;
type StateGetter = () => GameStoreState;
type StateSetter = (updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState), skipSave?: boolean) => void;

const TOOL_TO_EDGE_KIND: Partial<Record<ArchitectToolId, ArchitectPartitionKind>> = {
  edge_wall: 'wall', edge_brick: 'brick', edge_wood_slat: 'wood_slat',
  edge_half: 'half_wall', edge_glass: 'glass', edge_shoji: 'shoji_screen',
  edge_arch: 'arch', edge_window: 'window', edge_door: 'door_main',
  edge_rail_glass: 'railing_glass', edge_rail_iron: 'railing_iron',
  edge_rail_wood: 'railing_wood', edge_rail_planter: 'railing_planter',
};

const STAIR_STYLE_CYCLE: readonly ArchitectStairStyle[] = ['wood', 'stone', 'vip_carpet', 'wide_2'];

function pushUndoSnapshot(stack: readonly ArchitectLayout[], prev: ArchitectLayout): ArchitectLayout[] {
  const next = stack.length >= MAX_ARCHITECT_UNDO ? stack.slice(stack.length - MAX_ARCHITECT_UNDO + 1) : [...stack];
  next.push(cloneArchitectLayout(prev));
  return next;
}

export function createArchitectActions(getState: StateGetter, setState: StateSetter, showToast: (msg: string) => void) {
  return {
    enterArchitectMode(): void {
      const st = getState();
      setState({
        ...createDefaultArchitectStudioUiState(),
        architectMode: true, architectDraft: cloneArchitectLayout(st.architectLayout),
        architectFurnitureDraft: st.furniture.map((f) => ({ ...f })),
        architectInventoryDraft: { ...st.inventory },
        architectUndoStack: [], architectRedoStack: [], architectShowFurnitureGhost: false,
        architectFloorId: st.floorId, architectWallId: st.wallId, architectValidation: null,
        buildMode: false, activeModal: 'none', inspectedFurnitureUid: null, selectedStoveUid: null, selectedPlacedUid: null,
      }, true);
      showToast('Đã vào Studio Kiến trúc & Nội thất! Quán thật đang tạm dừng an toàn.');
    },

    cancelArchitectMode(): void {
      setState({
        ...createDefaultArchitectStudioUiState(),
        architectMode: false, architectDraft: null, architectUndoStack: [], architectRedoStack: [],
        architectShowFurnitureGhost: false, architectValidation: null,
      }, true);
      invalidateWorldLayerCache();
      showToast('Đã hủy bản vẽ nháp và quay lại nhà hàng.');
    },

    toggleArchitectFurnitureGhost(): void { setState({ architectShowFurnitureGhost: !getState().architectShowFurnitureGhost }, true); },

    undoArchitectDraft(): void {
      const st = getState();
      if (!st.architectMode || !st.architectDraft || st.architectUndoStack.length === 0) return;
      setState({
        architectDraft: st.architectUndoStack[st.architectUndoStack.length - 1],
        architectUndoStack: st.architectUndoStack.slice(0, -1),
        architectRedoStack: pushUndoSnapshot(st.architectRedoStack, st.architectDraft),
        architectValidation: null,
      }, true);
      soundEngine.playSfx('place_item');
    },

    redoArchitectDraft(): void {
      const st = getState();
      if (!st.architectMode || !st.architectDraft || st.architectRedoStack.length === 0) return;
      setState({
        architectDraft: st.architectRedoStack[st.architectRedoStack.length - 1],
        architectUndoStack: pushUndoSnapshot(st.architectUndoStack, st.architectDraft),
        architectRedoStack: st.architectRedoStack.slice(0, -1),
        architectValidation: null,
      }, true);
      soundEngine.playSfx('place_item');
    },

    clearArchitectDraft(): void {
      const st = getState();
      if (!st.architectMode || !st.architectDraft) return;
      setState({
        architectDraft: createBlankArchitectDraft(st.gridSize, st.architectDraft.revision),
        architectUndoStack: pushUndoSnapshot(st.architectUndoStack, st.architectDraft),
        architectRedoStack: [], architectValidation: null,
      }, true);
      soundEngine.playSfx('place_item');
      showToast('Đã xóa trắng mặt bằng! Bạn có thể vẽ mới từ đầu hoặc bấm Hoàn tác.');
    },

    setArchitectTool(tool: ArchitectToolId): void { setState({ architectTool: tool }, true); },
    setArchitectFloorId(floorId: string): void { setState({ architectFloorId: floorId }, true); },
    setArchitectWallId(wallId: string): void { setState({ architectWallId: wallId }, true); },
    setArchitectEdgeSide(side: ArchitectEdgeSide): void { setState({ architectEdgeSide: side }, true); },
    toggleArchitectEdgeSide(): void { setState({ architectEdgeSide: getState().architectEdgeSide === 'N' ? 'W' : 'N' }, true); },
    rotateArchitectStairDir(): void { setState({ architectStairDir: ((getState().architectStairDir + 1) % 4) as Direction }, true); },
    setArchitectStairStyle(style: ArchitectStairStyle): void { setState({ architectStairStyle: style }, true); },
    cycleArchitectStairStyle(): void {
      const cur = getState().architectStairStyle;
      const next = STAIR_STYLE_CYCLE[(STAIR_STYLE_CYCLE.indexOf(cur) + 1) % STAIR_STYLE_CYCLE.length];
      setState({ architectStairStyle: next }, true);
    },
    setArchitectRiserStyle(style: ArchitectRiserStyle): void { setState({ architectRiserStyle: style }, true); },

    applyArchitectToolAtTile(gx: number, gy: number): void {
      const st = getState();
      if (!st.architectMode || !st.architectDraft) return;
      const tool = st.architectTool;
      let nextDraft = st.architectDraft;

      if (tool === 'paint_indoor' || tool === 'paint_patio' || tool === 'paint_kitchen') {
        const zone = tool === 'paint_patio' ? 'patio' : tool === 'paint_kitchen' ? 'kitchen' : 'indoor';
        const fId = zone === 'patio' ? 'street_patio' : st.architectFloorId;
        const res = paintArchitectTile(nextDraft, gx, gy, zone, fId);
        if (!res.changed) {
          if (res.error) showToast(res.error);
          return;
        }
        nextDraft = res.next;
      } else if (tool === 'erase_tile') {
        nextDraft = eraseArchitectTile(nextDraft, gx, gy);
      } else if (tool === 'chamfer_corner') {
        nextDraft = toggleArchitectTileChamfer(nextDraft, gx, gy);
      } else if (tool === 'garden_stepping') {
        nextDraft = toggleArchitectGardenFeature(nextDraft, gx, gy, 'stepping_stones');
      } else if (tool === 'garden_pergola') {
        nextDraft = toggleArchitectGardenFeature(nextDraft, gx, gy, 'pergola_vine');
      } else if (tool === 'garden_awning') {
        nextDraft = toggleArchitectGardenFeature(nextDraft, gx, gy, 'awning_striped');
      } else if (tool === 'garden_pond') {
        nextDraft = toggleArchitectGardenFeature(nextDraft, gx, gy, 'garden_pond');
      } else if (tool === 'raise_elev') {
        nextDraft = setArchitectTileElevation(nextDraft, gx, gy, 1, st.architectRiserStyle);
      } else if (tool === 'lower_elev') {
        nextDraft = setArchitectTileElevation(nextDraft, gx, gy, 0);
      } else if (tool === 'place_stair') {
        nextDraft = placeArchitectStair(nextDraft, gx, gy, st.architectStairDir, st.architectStairStyle);
      } else if (tool === 'floor_brush') {
        const cur = nextDraft.tiles[archTileKey(gx, gy)];
        if (!cur) return;
        const res = paintArchitectTile(nextDraft, gx, gy, cur.zone, st.architectFloorId);
        nextDraft = res.next;
      } else if (tool === 'floor_bucket') {
        nextDraft = floodFillArchitectFloor(nextDraft, gx, gy, st.architectFloorId);
      } else if (tool === 'erase_edge') {
        nextDraft = setArchitectEdgePartition(nextDraft, st.architectEdgeSide, gx, gy, null);
      } else {
        const edgeKind = TOOL_TO_EDGE_KIND[tool];
        if (!edgeKind) return;
        nextDraft = setArchitectEdgePartition(nextDraft, st.architectEdgeSide, gx, gy, edgeKind, st.architectWallId);
      }

      if (nextDraft !== st.architectDraft) {
        soundEngine.playSfx('place_item');
        setState(
          {
            architectDraft: nextDraft,
            architectUndoStack: pushUndoSnapshot(st.architectUndoStack, st.architectDraft),
            architectRedoStack: [],
            architectValidation: null,
          },
          true
        );
      }
    },

    runArchitectPreviewCheck(): void {
      const st = getState();
      if (!st.architectDraft) return;
      const res = validateArchitectBlueprint(st.architectDraft, [], st.gridSize);
      setState({ architectValidation: res }, true);
      if (res.valid) {
        soundEngine.playSfx('coin_gain');
        showToast(`Bản vẽ hợp lệ 100%! (${res.reachableCount} ô thông suốt, sẵn sàng lưu áp dụng)`);
      } else {
        showToast(res.errors[0] ?? 'Bản vẽ còn vùng bị bít lối đi!');
      }
    },

    validateAndApplyArchitectMode(): boolean {
      const st = getState();
      if (!st.architectDraft) return false;
      const res = validateArchitectBlueprint(st.architectDraft, [], st.gridSize);
      if (!res.valid) {
        setState({ architectValidation: res }, true);
        showToast(`Chưa thể lưu: ${res.errors[0]}`);
        return false;
      }

      const draftFurn = st.architectFurnitureDraft ?? st.furniture;
      const draftInv = st.architectInventoryDraft ?? st.inventory;
      const reconciled = reconcileFurnitureWithArchitectLayout(st.architectDraft, draftFurn, draftInv);
      const committed = cloneArchitectLayout(st.architectDraft);
      committed.revision += 1;

      setState({
        ...createDefaultArchitectStudioUiState(),
        architectLayout: committed,
        architectMode: false,
        architectDraft: null,
        architectUndoStack: [],
        architectRedoStack: [],
        architectShowFurnitureGhost: false,
        architectValidation: null,
        furniture: reconciled.kept,
        inventory: reconciled.inventory,
        layoutVersion: st.layoutVersion + 1,
      });
      invalidateWorldLayerCache();
      soundEngine.playSfx('fanfare');
      showToast(
        reconciled.stashedCount > 0
          ? `Đã áp dụng thiết kế mới & cất an toàn ${reconciled.stashedCount} món vướng/ngoài sàn vào Kho!`
          : 'Đã lưu & áp dụng thiết kế Kiến trúc sư thành công!'
      );
      return true;
    },

    resetArchitectDraftToStandard(): void {
      const st = getState();
      const fresh = createArchitectLayoutFromLegacySquare(st.gridSize, st.floorId, st.wallId);
      fresh.customized = true;
      fresh.revision = (st.architectDraft?.revision ?? st.architectLayout.revision) + 1;
      setState(
        {
          architectDraft: fresh,
          architectUndoStack: st.architectDraft
            ? pushUndoSnapshot(st.architectUndoStack, st.architectDraft)
            : st.architectUndoStack,
          architectRedoStack: [],
          architectValidation: null,
        },
        true
      );
      showToast('Đã đặt lại mặt bằng chuẩn hình vuông (chưa lưu áp dụng).');
    },

    saveArchitectBlueprint(rawName: string): boolean {
      const st = getState();
      const src = st.architectDraft ?? st.architectLayout;
      const trimmed = rawName.trim() || `Bản vẽ #${st.savedBlueprints.length + 1}`;
      if (st.savedBlueprints.length >= MAX_SAVED_BLUEPRINTS) {
        showToast(`Đã đầy tối đa ${MAX_SAVED_BLUEPRINTS} Bản vẽ! Hãy xóa 1 bản vẽ cũ trước khi lưu mới.`);
        return false;
      }
      const bp: ArchitectBlueprint = {
        id: `bp_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        name: trimmed.slice(0, 28),
        savedAt: Date.now(),
        tileCount: countArchitectTiles(src),
        layout: cloneArchitectLayout(src),
      };
      setState({ savedBlueprints: [...st.savedBlueprints, bp] });
      soundEngine.playSfx('coin_gain');
      showToast(`Đã lưu Bản vẽ "${bp.name}" (${st.savedBlueprints.length + 1}/${MAX_SAVED_BLUEPRINTS})!`);
      return true;
    },

    loadArchitectBlueprint(blueprintId: string): void {
      const st = getState();
      const found = st.savedBlueprints.find((b) => b.id === blueprintId);
      if (!found) return;
      const loaded = cloneArchitectLayout(found.layout);
      loaded.tileBudget = Math.max(loaded.tileBudget, st.architectLayout.tileBudget);
      loaded.customized = true;
      loaded.revision = (st.architectDraft?.revision ?? st.architectLayout.revision) + 1;
      setState(
        {
          architectMode: true,
          architectDraft: loaded,
          architectUndoStack: st.architectDraft
            ? pushUndoSnapshot(st.architectUndoStack, st.architectDraft)
            : st.architectUndoStack,
          architectRedoStack: [],
          architectValidation: null,
        },
        true
      );
      soundEngine.playSfx('place_item');
      showToast(`Đã nạp Bản vẽ "${found.name}" vào bản nháp — bấm "Lưu & Áp dụng" để dùng!`);
    },

    renameArchitectBlueprint(blueprintId: string, nextName: string): void {
      const trimmed = nextName.trim();
      if (!trimmed) return;
      const st = getState();
      setState({
        savedBlueprints: st.savedBlueprints.map((b) =>
          b.id === blueprintId ? { ...b, name: trimmed.slice(0, 28) } : b
        ),
      });
      showToast(`Đã đổi tên Bản vẽ thành "${trimmed.slice(0, 28)}"!`);
    },

    deleteArchitectBlueprint(blueprintId: string): void {
      const st = getState();
      setState({
        savedBlueprints: st.savedBlueprints.filter((b) => b.id !== blueprintId),
      });
      showToast('Đã xóa Bản vẽ khỏi danh sách!');
    },
  };
}
