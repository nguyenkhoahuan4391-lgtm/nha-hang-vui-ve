import { CATALOG_MAP } from '../constants/starterData';
import {
  archTileKey,
  cloneArchitectLayout,
  countArchitectTiles,
  createArchitectLayoutFromLegacySquare,
  eraseArchitectTile,
  floodFillArchitectFloor,
  paintArchitectTile,
  placeArchitectStair,
  setArchitectEdgePartition,
  setArchitectTileElevation,
} from '../engine/architect/architectGrid';
import { validateArchitectBlueprint } from '../engine/architect/architectValidator';
import { soundEngine } from '../engine/audio';
import { getRotatedSpan } from '../engine/isoMath';
import { invalidateWorldLayerCache } from '../engine/worldLayerCache';
import type {
  ArchitectBlueprint,
  ArchitectEdgeSide,
  ArchitectPartitionKind,
  ArchitectRiserStyle,
  ArchitectStairStyle,
  ArchitectToolId,
} from '../types/architect';
import { MAX_SAVED_BLUEPRINTS } from '../types/architect';
import type { Direction, PlacedFurniture } from '../types/game';
import type { GameStoreState } from './storeTypes';

// ============================================================================
// HÀNH ĐỘNG STORE CHO CHẾ ĐỘ KIẾN TRÚC SƯ V3.1.0 & 5 SLOT BẢN VẼ BLUEPRINT
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

const TOOL_TO_EDGE_KIND: Partial<Record<ArchitectToolId, ArchitectPartitionKind>> = {
  edge_wall: 'wall',
  edge_half: 'half_wall',
  edge_glass: 'glass',
  edge_arch: 'arch',
  edge_window: 'window',
  edge_door: 'door_main',
};

function stashOutOfBoundsFurniture(
  layoutTiles: Readonly<Record<string, unknown>>,
  furniture: readonly PlacedFurniture[],
  inventory: Readonly<Record<string, number>>
): { kept: PlacedFurniture[]; inventory: Record<string, number>; stashedCount: number } {
  const kept: PlacedFurniture[] = [];
  const nextInv: Record<string, number> = { ...inventory };
  let stashedCount = 0;

  for (const item of furniture) {
    const meta = CATALOG_MAP.get(item.itemId);
    if (!meta) {
      kept.push(item);
      continue;
    }
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
    let insideAll = true;
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        // Cho phép đồ đang nằm ngoài 4 hàng vỉa hè vẫn giữ nguyên nếu nằm dưới mặt tiền
        const tx = item.gx + dx;
        const ty = item.gy + dy;
        if (!layoutTiles[archTileKey(tx, ty)] && ty < 28) {
          insideAll = false;
        }
      }
    }
    if (insideAll) {
      kept.push(item);
    } else {
      nextInv[item.itemId] = (nextInv[item.itemId] ?? 0) + 1;
      stashedCount += 1;
    }
  }
  return { kept, inventory: nextInv, stashedCount };
}

export function createArchitectActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void
) {
  return {
    enterArchitectMode(): void {
      const st = getState();
      const draft = cloneArchitectLayout(st.architectLayout);
      setState(
        {
          architectMode: true,
          architectDraft: draft,
          architectFloorId: st.floorId,
          architectWallId: st.wallId,
          architectValidation: null,
          buildMode: false,
          activeModal: 'none',
          inspectedFurnitureUid: null,
          selectedStoveUid: null,
          selectedPlacedUid: null,
        },
        true
      );
      showToast('Đã mở Chế độ Kiến trúc sư! Xóa ô sàn miễn phí 100%, hỗ trợ nền +1 & 5 Bản vẽ.');
    },

    cancelArchitectMode(): void {
      setState({ architectMode: false, architectDraft: null, architectValidation: null }, true);
      invalidateWorldLayerCache();
      showToast('Đã hủy chỉnh sửa Kiến trúc sư.');
    },

    setArchitectTool(tool: ArchitectToolId): void {
      setState({ architectTool: tool }, true);
    },

    setArchitectFloorId(floorId: string): void {
      setState({ architectFloorId: floorId }, true);
    },

    setArchitectWallId(wallId: string): void {
      setState({ architectWallId: wallId }, true);
    },

    setArchitectEdgeSide(side: ArchitectEdgeSide): void {
      setState({ architectEdgeSide: side }, true);
    },

    toggleArchitectEdgeSide(): void {
      const cur = getState().architectEdgeSide;
      setState({ architectEdgeSide: cur === 'N' ? 'W' : 'N' }, true);
    },

    rotateArchitectStairDir(): void {
      const nextDir = ((getState().architectStairDir + 1) % 4) as Direction;
      setState({ architectStairDir: nextDir }, true);
    },

    setArchitectStairStyle(style: ArchitectStairStyle): void {
      setState({ architectStairStyle: style }, true);
    },

    setArchitectRiserStyle(style: ArchitectRiserStyle): void {
      setState({ architectRiserStyle: style }, true);
    },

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
        setState({ architectDraft: nextDraft, architectValidation: null }, true);
      }
    },

    runArchitectPreviewCheck(): void {
      const st = getState();
      if (!st.architectDraft) return;
      const res = validateArchitectBlueprint(st.architectDraft, st.furniture, st.gridSize);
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
      const res = validateArchitectBlueprint(st.architectDraft, st.furniture, st.gridSize);
      if (!res.valid) {
        setState({ architectValidation: res }, true);
        showToast(`Chưa thể lưu: ${res.errors[0]}`);
        return false;
      }

      const stashed = stashOutOfBoundsFurniture(st.architectDraft.tiles, st.furniture, st.inventory);
      const committed = cloneArchitectLayout(st.architectDraft);
      committed.revision += 1;

      setState({
        architectLayout: committed,
        architectMode: false,
        architectDraft: null,
        architectValidation: null,
        furniture: stashed.kept,
        inventory: stashed.inventory,
        layoutVersion: st.layoutVersion + 1,
      });
      invalidateWorldLayerCache();
      soundEngine.playSfx('fanfare');
      showToast(
        stashed.stashedCount > 0
          ? `Đã áp dụng thiết kế mới & cất an toàn ${stashed.stashedCount} món ngoài vùng vào Kho!`
          : 'Đã lưu & áp dụng thiết kế Kiến trúc sư thành công!'
      );
      return true;
    },

    resetArchitectDraftToStandard(): void {
      const st = getState();
      const fresh = createArchitectLayoutFromLegacySquare(st.gridSize, st.floorId, st.wallId);
      fresh.customized = true;
      fresh.revision = (st.architectDraft?.revision ?? st.architectLayout.revision) + 1;
      setState({ architectDraft: fresh, architectValidation: null }, true);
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
      setState({ architectMode: true, architectDraft: loaded, architectValidation: null }, true);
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
