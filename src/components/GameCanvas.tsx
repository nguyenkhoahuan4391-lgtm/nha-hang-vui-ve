import React, { useEffect, useRef, useState } from 'react';
import { SIDEWALK_OUTDOOR_ROWS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import {
  type CameraState, clampCameraToGrid, createCameraForGrid,
  screenToWorld, worldToScreen, zoomCameraAtScreenPoint,
} from '../engine/camera';
import { isWorldPointOnGachaBooth } from '../engine/gachaBoothRenderer';
import { findHazardAtTile } from '../engine/hazardRenderer';
import { tileCenterToWorld, worldToGridTile } from '../engine/isoMath';
import { findFurnitureAtTile, renderFullRestaurantScene } from '../engine/sceneRenderer';
import { RestaurantSimulation, type SimulationCallbacks } from '../engine/sceneSimulation';
import { findAdjacentTable } from '../engine/simTaskRouter';
import { gameActions, useGameStore } from '../store/useGameStore';
import type { CameraBridgeHandle } from './TutorialOverlay';

// ============================================================================
// HIGH-DPI ISOMETRIC 2.5D CANVAS V2.0.2 (SOLO, SCULTA-3D SVG & INSPECT BÀN/QUẦY)
// ============================================================================

interface GameCanvasProps {
  cameraActionRef: React.MutableRefObject<CameraBridgeHandle | null>;
}

const SIM_CALLBACKS: SimulationCallbacks = {
  onConsumeCustomerOrder: (wanted, preferExpensive) =>
    gameActions.consumeRandomCustomerOrder(wanted, preferExpensive),
  onSetTableActiveDishes: (uid, dishes) => gameActions.setTableActiveDishes(uid, dishes),
  onCustomerPaid: (uid, dishes, gx, gy, isNoble, otherEating) =>
    gameActions.recordCustomerPayment(uid, dishes, gx, gy, isNoble, otherEating),
  onCleanTablePlates: (uid, gx, gy, staffId) =>
    gameActions.cleanTablePlates(uid, gx, gy, staffId),
  onChefAutoServeStove: (stoveUid, staffId, preferredCounterUid) =>
    gameActions.serveStoveToCounter(stoveUid, staffId, preferredCounterUid),
  onCleanFloorHazard: (hid) => gameActions.cleanOwnFloorHazard(hid, true),
  onPopularityDelta: (d) => gameActions.adjustPopularity(d),
};

export const GameCanvas: React.FC<GameCanvasProps> = ({ cameraActionRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<RestaurantSimulation>(new RestaurantSimulation());
  const stateSnapshot = useGameStore((s) => s);
  const latestStateRef = useRef(stateSnapshot);
  latestStateRef.current = stateSnapshot;

  const [hoveredGachaBooth, setHoveredGachaBooth] = useState(false);
  const hoveredGachaRef = useRef(false);
  hoveredGachaRef.current = hoveredGachaBooth;

  const camRef = useRef<CameraState>(createCameraForGrid(stateSnapshot.gridSize, window.innerHeight < 500));
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({ x: 0, y: 0, moved: false });
  const pinchDistRef = useRef<number | null>(null);

  useEffect(() => {
    camRef.current = createCameraForGrid(stateSnapshot.gridSize, window.innerHeight < 500);
  }, [stateSnapshot.gridSize]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'r' || e.key === 'R') gameActions.rotateActiveSelectionOrDraft();
      else if (e.key === 'Escape') {
        gameActions.cancelDraft();
        gameActions.setInspectedFurniture(null);
      }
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
          rect.width * 0.5, rect.height * 0.5, rect.width, rect.height, latestStateRef.current.gridSize
        );
      },
      resetView() {
        camRef.current = createCameraForGrid(latestStateRef.current.gridSize, window.innerHeight < 500);
      },
      getTileScreenPos(gx: number, gy: number) {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        const world = tileCenterToWorld(gx, gy);
        const scr = worldToScreen(world.wx, world.wy, camRef.current, rect.width, rect.height);
        return { sx: rect.left + scr.sx, sy: rect.top + scr.sy };
      },
      getTableDiningInfo(tableUid: string) {
        return simRef.current.getTableDiningInfo(tableUid, latestStateRef.current.furniture);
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
          const nowWall = Date.now();
          const isGoldenHour = st.goldenHourUntil > nowWall;
          if (st.appScreen === 'playing' && st.isPlayerInitialized) {
            sim.syncState(st.gridSize, st.furniture, st.layoutVersion, st.owner, st.staff, isGoldenHour);
            sim.update(
              dt,
              st.gridSize,
              st.furniture,
              st.floorHazards,
              st.popularity,
              st.tutorialStep,
              st.rushBoostUntil > nowWall,
              isGoldenHour,
              SIM_CALLBACKS
            );
          }
          renderFullRestaurantScene(
            ctx, dpr, viewW, viewH, camRef.current, st, sim, now / 1000, nowWall, hoveredGachaRef.current
          );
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
      e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height, latestStateRef.current.gridSize
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic hoặc thiết bị không hỗ trợ pointer capture
    }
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
    const curSize = latestStateRef.current.gridSize;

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
      const maxPlaceGy = curSize + SIDEWALK_OUTDOOR_ROWS - 1;
      const inPlaceZone = tile.gx >= 0 && tile.gx < curSize && tile.gy >= 0 && tile.gy <= maxPlaceGy;
      gameActions.setHoveredTile(inPlaceZone ? tile : null);
      const onBooth =
        latestStateRef.current.draft.mode === 'none' &&
        !latestStateRef.current.buildMode &&
        isWorldPointOnGachaBooth(world.wx, world.wy, curSize);
      if (onBooth !== hoveredGachaRef.current) setHoveredGachaBooth(onBooth);
      if (latestStateRef.current.draft.mode !== 'none') {
        gameActions.updateDraftHover(
          Math.min(curSize - 1, Math.max(0, tile.gx)),
          Math.min(maxPlaceGy, Math.max(0, tile.gy)),
          false
        );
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
    const curSize = st.gridSize;
    const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, camRef.current, rect.width, rect.height);
    const tile = worldToGridTile(world.wx, world.wy);
    const maxPlaceGy = curSize + SIDEWALK_OUTDOOR_ROWS - 1;
    const clampedGx = Math.min(curSize - 1, Math.max(0, tile.gx));
    const clampedGy = Math.min(maxPlaceGy, Math.max(0, tile.gy));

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

    if (!st.buildMode && isWorldPointOnGachaBooth(world.wx, world.wy, curSize)) {
      gameActions.setActiveModal('gacha');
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
      if (cat === 'stove') {
        gameActions.handleStoveTap(hit.uid);
        return;
      }
      if (cat === 'counter') {
        gameActions.setInspectedFurniture(st.inspectedFurnitureUid === hit.uid ? null : hit.uid);
        return;
      }
      if (cat === 'table') {
        if (st.tutorialStep === 3 && (hit.dirtyPlates ?? 0) > 0) {
          gameActions.cleanTablePlates(hit.uid, hit.gx, hit.gy);
          return;
        }
        gameActions.setInspectedFurniture(st.inspectedFurnitureUid === hit.uid ? null : hit.uid);
        return;
      }
      if (cat === 'chair') {
        const adj = findAdjacentTable(st.furniture, hit.gx, hit.gy, curSize);
        if (adj) {
          gameActions.setInspectedFurniture(st.inspectedFurnitureUid === adj.uid ? null : adj.uid);
          return;
        }
      }
    }

    if (st.inspectedFurnitureUid) gameActions.setInspectedFurniture(null);
    if (st.selectedStoveUid) gameActions.handleStoveTap(st.selectedStoveUid);
  };

  const hover = stateSnapshot.hoveredTile;
  const hasInteractiveHover = Boolean(
    hoveredGachaBooth ||
      (hover &&
        (findHazardAtTile(stateSnapshot.floorHazards, hover.gx, hover.gy) ||
          (() => {
            const f = findFurnitureAtTile(stateSnapshot.furniture, hover.gx, hover.gy);
            const cat = f ? CATALOG_MAP.get(f.itemId)?.category : undefined;
            return stateSnapshot.buildMode
              ? Boolean(f)
              : cat === 'stove' || cat === 'counter' || cat === 'table' || cat === 'chair';
          })()))
  );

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
    </div>
  );
};
