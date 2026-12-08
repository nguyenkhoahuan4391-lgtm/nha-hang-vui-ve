import { Check, RotateCw, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { CATALOG_MAP } from '../constants/starterData';
import { NEIGHBOR_MAP } from '../data/neighbors';
import {
  type CameraState, clampCameraToGrid, createCameraForGrid,
  screenToWorld, worldToScreen, zoomCameraAtScreenPoint,
} from '../engine/camera';
import { findHazardAtTile } from '../engine/hazardRenderer';
import { tileCenterToWorld, worldToGridTile } from '../engine/isoMath';
import { findFurnitureAtTile, renderFullRestaurantScene } from '../engine/sceneRenderer';
import { RestaurantSimulation, type SimulationCallbacks } from '../engine/sceneSimulation';
import { canPlaceFurnitureAt, gameActions, useGameStore } from '../store/useGameStore';
import type { CameraBridgeHandle } from './TutorialOverlay';

// ============================================================================
// HIGH-DPI ISOMETRIC 2.5D CANVAS V2.0 (DPR 3 + HOVER HIGHLIGHT + TUTORIAL BRIDGE)
// ============================================================================

interface GameCanvasProps {
  cameraActionRef: React.MutableRefObject<CameraBridgeHandle | null>;
}

const SIM_CALLBACKS: SimulationCallbacks = {
  onConsumeCounterPlate: (uid) => gameActions.consumeCounterPlate(uid),
  onSetTableActiveDish: (uid, rid) => gameActions.setTableActiveDish(uid, rid),
  onCustomerPaid: (uid, price, gx, gy) => gameActions.recordCustomerPayment(uid, price, gx, gy),
  onCleanTablePlates: (uid, gx, gy) => gameActions.cleanTablePlates(uid, gx, gy),
  onCleanFloorHazard: (hid) => gameActions.cleanOwnFloorHazard(hid, true),
  onPopularityDelta: (d) => gameActions.adjustPopularity(d),
};

export const GameCanvas: React.FC<GameCanvasProps> = ({ cameraActionRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<RestaurantSimulation>(new RestaurantSimulation());
  const stateSnapshot = useGameStore((s) => s);
  const latestStateRef = useRef(stateSnapshot);
  latestStateRef.current = stateSnapshot;

  const activeNb = stateSnapshot.visitingNeighborId ? NEIGHBOR_MAP.get(stateSnapshot.visitingNeighborId) : null;
  const activeGridSize = activeNb ? activeNb.gridSize : stateSnapshot.gridSize;
  const camRef = useRef<CameraState>(createCameraForGrid(activeGridSize, window.innerHeight < 500));
  const [, setCamTick] = useState(0);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({ x: 0, y: 0, moved: false });
  const pinchDistRef = useRef<number | null>(null);

  const getCurrentGridSize = () => {
    const st = latestStateRef.current;
    return st.visitingNeighborId ? (NEIGHBOR_MAP.get(st.visitingNeighborId)?.gridSize ?? st.gridSize) : st.gridSize;
  };

  useEffect(() => {
    camRef.current = createCameraForGrid(activeGridSize, window.innerHeight < 500);
    setCamTick((t) => t + 1);
  }, [activeGridSize, stateSnapshot.visitingNeighborId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'r' || e.key === 'R') gameActions.rotateActiveSelectionOrDraft();
      else if (e.key === 'Escape') gameActions.cancelDraft();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    cameraActionRef.current = {
      zoomBy(factor: number) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        camRef.current = zoomCameraAtScreenPoint(
          camRef.current, camRef.current.zoom * factor,
          rect.width * 0.5, rect.height * 0.5, rect.width, rect.height, getCurrentGridSize()
        );
        setCamTick((t) => t + 1);
      },
      resetView() {
        camRef.current = createCameraForGrid(getCurrentGridSize(), window.innerHeight < 500);
        setCamTick((t) => t + 1);
      },
      getTileScreenPos(gx: number, gy: number) {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        const world = tileCenterToWorld(gx, gy);
        const scr = worldToScreen(world.wx, world.wy, camRef.current, rect.width, rect.height);
        return { sx: rect.left + scr.sx, sy: rect.top + scr.sy };
      },
    };
  }, [cameraActionRef]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const viewW = canvas.clientWidth;
        const viewH = canvas.clientHeight;
        const targetW = Math.floor(viewW * dpr);
        const targetH = Math.floor(viewH * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx && viewW > 0 && viewH > 0) {
          const st = latestStateRef.current;
          const sim = simRef.current;
          if (!st.visitingNeighborId && st.appScreen === 'playing' && st.isPlayerInitialized) {
            sim.syncState(st.gridSize, st.furniture, st.layoutVersion, st.owner, st.staff);
            sim.update(
              dt, st.gridSize, st.furniture, st.floorHazards, st.popularity, st.tutorialStep, SIM_CALLBACKS
            );
          }
          renderFullRestaurantScene(ctx, dpr, viewW, viewH, camRef.current, st, sim, now / 1000, Date.now());
        }
      }
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    camRef.current = zoomCameraAtScreenPoint(
      camRef.current, camRef.current.zoom * (e.deltaY < 0 ? 1.12 : 0.89),
      e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height, getCurrentGridSize()
    );
    if (latestStateRef.current.draft.mode !== 'none') setCamTick((t) => t + 1);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      dragStartRef.current.moved = true;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const prev = pointersRef.current.get(e.pointerId);
    const curSize = getCurrentGridSize();

    if (prev && pointersRef.current.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      if (Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y) > 6) {
        dragStartRef.current.moved = true;
      }
      if (dragStartRef.current.moved) {
        camRef.current = clampCameraToGrid(
          { ...camRef.current, x: camRef.current.x - dx / camRef.current.zoom, y: camRef.current.y - dy / camRef.current.zoom },
          curSize
        );
        if (latestStateRef.current.draft.mode !== 'none') setCamTick((t) => t + 1);
      }
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    } else if (prev && pointersRef.current.size === 2) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchDistRef.current && pinchDistRef.current > 8) {
        const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
        const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
        camRef.current = zoomCameraAtScreenPoint(
          camRef.current, camRef.current.zoom * (dist / pinchDistRef.current),
          midX, midY, rect.width, rect.height, curSize
        );
      }
      pinchDistRef.current = dist;
    }

    if (e.pointerType === 'mouse' && !dragStartRef.current.moved) {
      const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, camRef.current, rect.width, rect.height);
      const tile = worldToGridTile(world.wx, world.wy);
      gameActions.setHoveredTile(tile.gx >= 0 && tile.gx < curSize && tile.gy >= 0 && tile.gy < curSize ? tile : null);
      if (!latestStateRef.current.visitingNeighborId && latestStateRef.current.draft.mode !== 'none') {
        gameActions.updateDraftHover(Math.min(curSize - 1, Math.max(0, tile.gx)), Math.min(curSize - 1, Math.max(0, tile.gy)), false);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wasTap = pointersRef.current.size === 1 && !dragStartRef.current.moved;
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchDistRef.current = null;
    if (!wasTap) return;

    const st = latestStateRef.current;
    const curSize = getCurrentGridSize();
    const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, camRef.current, rect.width, rect.height);
    const tile = worldToGridTile(world.wx, world.wy);

    if (st.visitingNeighborId) {
      const nb = NEIGHBOR_MAP.get(st.visitingNeighborId);
      if (!nb) return;
      const nbHazards = st.neighborStates[nb.id]?.activeHazards ?? nb.defaultHazards;
      const hz = findHazardAtTile(nbHazards, tile.gx, tile.gy);
      if (hz) return gameActions.interactNeighborHazard(hz.kind, hz.id);
      const hitNbFurn = findFurnitureAtTile(nb.furniture, tile.gx, tile.gy);
      if (hitNbFurn && CATALOG_MAP.get(hitNbFurn.itemId)?.category === 'counter') {
        gameActions.tasteNeighborDish();
      }
      return;
    }

    const clampedGx = Math.min(curSize - 1, Math.max(0, tile.gx));
    const clampedGy = Math.min(curSize - 1, Math.max(0, tile.gy));

    if (st.draft.mode !== 'none') {
      if (e.pointerType === 'touch') {
        if (st.draft.touchAnchored && st.draft.hoverGx === clampedGx && st.draft.hoverGy === clampedGy) {
          gameActions.commitDraftAt(clampedGx, clampedGy);
        } else {
          gameActions.updateDraftHover(clampedGx, clampedGy, true);
        }
      } else {
        gameActions.commitDraftAt(tile.gx, tile.gy);
      }
      return;
    }

    if (!st.buildMode) {
      const ownHz = findHazardAtTile(st.floorHazards, tile.gx, tile.gy);
      if (ownHz) return gameActions.cleanOwnFloorHazard(ownHz.id, false);
    }

    const hit = findFurnitureAtTile(st.furniture, tile.gx, tile.gy);
    if (st.buildMode) return gameActions.selectPlacedFurniture(hit ? hit.uid : null);

    if (hit) {
      const cat = CATALOG_MAP.get(hit.itemId)?.category;
      if (cat === 'stove') gameActions.handleStoveTap(hit.uid);
      else if (cat === 'table' && (hit.dirtyPlates ?? 0) > 0) gameActions.cleanTablePlates(hit.uid, hit.gx, hit.gy);
    }
  };

  const hover = stateSnapshot.hoveredTile;
  const hasInteractiveHover = Boolean(
    hover &&
      (findHazardAtTile(
        activeNb ? (stateSnapshot.neighborStates[activeNb.id]?.activeHazards ?? activeNb.defaultHazards) : stateSnapshot.floorHazards,
        hover.gx,
        hover.gy
      ) ||
        (() => {
          const f = findFurnitureAtTile(activeNb ? activeNb.furniture : stateSnapshot.furniture, hover.gx, hover.gy);
          const cat = f ? CATALOG_MAP.get(f.itemId)?.category : undefined;
          return stateSnapshot.buildMode ? Boolean(f) : cat === 'stove' || (cat === 'table' && (f?.dirtyPlates ?? 0) > 0);
        })())
  );

  const draft = stateSnapshot.draft;
  const draftMeta = !stateSnapshot.visitingNeighborId && draft.itemId ? CATALOG_MAP.get(draft.itemId) : undefined;
  let floatingPos: { left: number; top: number; valid: boolean } | null = null;
  if (draft.mode !== 'none' && draftMeta) {
    const viewW = canvasRef.current?.clientWidth || window.innerWidth;
    const viewH = canvasRef.current?.clientHeight || window.innerHeight;
    const world = tileCenterToWorld(draft.hoverGx, draft.hoverGy);
    const scr = worldToScreen(world.wx, world.wy, camRef.current, viewW, viewH);
    const ignoreUid = draft.mode === 'move_placed' ? draft.placedUid : null;
    const valid = canPlaceFurnitureAt(stateSnapshot.gridSize, stateSnapshot.furniture, draftMeta, draft.hoverGx, draft.hoverGy, draft.rotation, ignoreUid);
    floatingPos = {
      left: Math.min(viewW - 130, Math.max(130, scr.sx)),
      top: Math.min(viewH - 72, Math.max(52, scr.sy - 56)),
      valid,
    };
  }

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => gameActions.setHoveredTile(null)}
        aria-label="Không gian nhà hàng Isometric 2.5D"
        className={`block w-full h-full touch-none ${hasInteractiveHover ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
      />

      {floatingPos && (
        <div
          style={{ left: floatingPos.left, top: floatingPos.top }}
          className="fixed -translate-x-1/2 z-25 bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl p-1.5 shadow-[0_4px_0_#4A2E1B] flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => gameActions.rotateActiveSelectionOrDraft()}
            className="min-h-10 px-3 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#5C3A21] text-xs font-extrabold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
          >
            <RotateCw className="w-4 h-4" /> Xoay ↻
          </button>
          <button
            type="button"
            data-tutorial="floating-commit-place"
            onClick={() => gameActions.commitDraftAt(draft.hoverGx, draft.hoverGy)}
            disabled={!floatingPos.valid}
            className={`min-h-10 px-3 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
              floatingPos.valid
                ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4" /> Đặt ✓
          </button>
          <button
            type="button"
            onClick={() => gameActions.cancelDraft()}
            className="min-h-10 px-2.5 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] text-xs font-extrabold text-[#9F1239] flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" /> Hủy
          </button>
        </div>
      )}
    </div>
  );
};
