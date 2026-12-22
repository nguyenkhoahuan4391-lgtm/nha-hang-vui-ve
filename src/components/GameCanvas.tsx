import React, { useEffect, useRef } from 'react';
import { KITCHEN_DEPTH, SIDEWALK_OUTDOOR_ROWS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import {
  type CameraState, clampCameraToGrid, createCameraForGrid,
  screenToWorld, worldToScreen, zoomCameraAtScreenPoint,
} from '../engine/camera';
import { getUnlockedCuisineList } from '../engine/customerReviews';
import { isWorldPointOnGachaBooth } from '../engine/gachaBoothRenderer';
import { getGraphicsQualityConfig } from '../engine/graphics/qualityPreset';
import { findHazardAtTile } from '../engine/hazardRenderer';
import { tileCenterToWorld, worldToGridTile } from '../engine/isoMath';
import { findFurnitureAtTile, renderFullRestaurantScene } from '../engine/sceneRenderer';
import { RestaurantSimulation, type SimulationCallbacks } from '../engine/sceneSimulation';
import { getVeniceChandelierWalkSpeedMultiplier } from '../engine/veniceMechanics';
import { gameActions, getGameState, useGameStore } from '../store/useGameStore';
import type { CameraBridgeHandle } from './TutorialOverlay';

// ============================================================================
// HIGH-DPI ISOMETRIC 2.5D CANVAS V2.0.2 (SOLO, SCULTA-3D SVG & INSPECT BÀN/QUẦY)
// ============================================================================

interface GameCanvasProps {
  cameraActionRef: React.MutableRefObject<CameraBridgeHandle | null>;
}

const SIM_CALLBACKS: SimulationCallbacks = {
  onConsumeCustomerOrder: (wanted, preferExpensive, preferredCuisineId) =>
    gameActions.consumeRandomCustomerOrder(wanted, preferExpensive, preferredCuisineId),
  onPullSpecificDishFromCounter: (recipeId) => gameActions.pullSpecificDishFromCounter(recipeId),
  onConsumeExtraDistinctDish: (excludeIds) => gameActions.consumeExtraDistinctDish(excludeIds),
  onConsumeMarrakechCharge: (counterUid) => gameActions.consumeMarrakechWildcardCharge(counterUid),
  getLatestFurniture: () => getGameState().furniture,
  onSetTableActiveDishes: (uid, dishes) => gameActions.setTableActiveDishes(uid, dishes),
  onCustomerPaid: (uid, dishes, gx, gy, isNoble, otherEating, extras) =>
    gameActions.recordCustomerPayment(uid, dishes, gx, gy, isNoble, otherEating, extras),
  onEmptyCravingWalkout: (missingCuisineId) => gameActions.recordEmptyCravingWalkout(missingCuisineId),
  onReturnUndeliveredDishes: (dishes) => gameActions.returnUndeliveredDishes(dishes),
  onCleanTablePlates: (uid, gx, gy, staffId) =>
    gameActions.cleanTablePlates(uid, gx, gy, staffId),
  onChefAutoServeStove: (stoveUid, staffId, preferredCounterUid) =>
    gameActions.serveStoveToCounter(stoveUid, staffId, preferredCounterUid),
  onMinJaeDirectServeStove: (stoveUid, staffId) =>
    gameActions.directServeFromStoveToCustomer(stoveUid, staffId),
  onHenriHealStaff: (henriStaffId, gx, gy) =>
    gameActions.healTiredStaffByHenri(henriStaffId, gx, gy),
  onOrionCravingRescue: (waitingCuisines, gx, gy) =>
    gameActions.triggerOrionCravingRescue(waitingCuisines, gx, gy),
  onConsumeMinhChauFastEat: (tableUid) => gameActions.consumeMinhChauFastEatFlag(tableUid),
  onCustomerWalkout: () => gameActions.recordCustomerWalkout(),
  onCleanFloorHazard: (hid) => gameActions.cleanOwnFloorHazard(hid, true),
  onPopularityDelta: (d) => gameActions.adjustPopularity(d),
};

export const GameCanvas: React.FC<GameCanvasProps> = ({ cameraActionRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<RestaurantSimulation>(new RestaurantSimulation());
  // Chỉ subscribe đúng gridSize (không subscribe toàn store -> 0 React re-render trong vòng lặp game)
  const gridSize = useGameStore((s) => s.gridSize);
  const hoveredGachaRef = useRef(false);

  const camRef = useRef<CameraState>(createCameraForGrid(gridSize, window.innerHeight < 500));
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({ x: 0, y: 0, moved: false });
  const pinchDistRef = useRef<number | null>(null);

  useEffect(() => {
    camRef.current = createCameraForGrid(gridSize, window.innerHeight < 500);
  }, [gridSize]);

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
          rect.width * 0.5, rect.height * 0.5, rect.width, rect.height, getGameState().gridSize
        );
      },
      resetView() {
        camRef.current = createCameraForGrid(getGameState().gridSize, window.innerHeight < 500);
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
        return simRef.current.getTableDiningInfo(tableUid, getGameState().furniture);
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
        const st = getGameState();
        const gfxCfg = getGraphicsQualityConfig(st.audio.graphicsQuality ?? 'high');
        const dpr = Math.min(window.devicePixelRatio || 1, gfxCfg.maxDpr);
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
          const sim = simRef.current;
          const nowWall = Date.now();
          const isGoldenHour = st.goldenHourUntil > nowWall;
          if (st.appScreen === 'playing' && st.isPlayerInitialized) {
            const veniceSpeedMult = getVeniceChandelierWalkSpeedMultiplier(st.furniture, st.awakenedDishes);
            const unlockedCuisines = getUnlockedCuisineList(
              st.level, st.recipeMastery, st.ownedGachaRecipes, st.ownedAchievementRecipes
            );
            sim.syncState(
              st.gridSize, st.furniture, st.layoutVersion, st.owner, st.staff,
              isGoldenHour, veniceSpeedMult, unlockedCuisines, SIM_CALLBACKS.onReturnUndeliveredDishes
            );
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
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    camRef.current = zoomCameraAtScreenPoint(
      camRef.current, camRef.current.zoom * (e.deltaY < 0 ? 1.12 : 0.89),
      e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height, getGameState().gridSize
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
    const curState = getGameState();
    const curSize = curState.gridSize;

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
      const maxPlaceGx = curSize + KITCHEN_DEPTH - 1;
      const inPlaceZone =
        tile.gx >= 0 &&
        tile.gy >= 0 &&
        ((tile.gx < curSize && tile.gy <= maxPlaceGy) ||
          (tile.gx <= maxPlaceGx && tile.gy < curSize));
      gameActions.setHoveredTile(inPlaceZone ? tile : null);
      const onBooth =
        curState.draft.mode === 'none' &&
        !curState.buildMode &&
        isWorldPointOnGachaBooth(world.wx, world.wy, curSize);
      hoveredGachaRef.current = onBooth;
      const isInteractiveCursor =
        onBooth ||
        (inPlaceZone &&
          (Boolean(findHazardAtTile(curState.floorHazards, tile.gx, tile.gy)) ||
            Boolean(findFurnitureAtTile(curState.furniture, tile.gx, tile.gy))));
      const nextCursor = isInteractiveCursor ? 'pointer' : 'grab';
      if (e.currentTarget.style.cursor !== nextCursor) {
        e.currentTarget.style.cursor = nextCursor;
      }
      if (curState.draft.mode !== 'none') {
        const clampedY = Math.min(maxPlaceGy, Math.max(0, tile.gy));
        const clampedX = Math.min(clampedY < curSize ? maxPlaceGx : curSize - 1, Math.max(0, tile.gx));
        gameActions.updateDraftHover(clampedX, clampedY, false);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wasTap = pointersRef.current.size === 1 && !dragStartRef.current.moved;
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchDistRef.current = null;
    if (!wasTap) return;

    const st = getGameState();
    const curSize = st.gridSize;
    const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, camRef.current, rect.width, rect.height);
    const tile = worldToGridTile(world.wx, world.wy);
    const maxPlaceGy = curSize + SIDEWALK_OUTDOOR_ROWS - 1;
    const maxPlaceGx = curSize + KITCHEN_DEPTH - 1;
    const clampedGy = Math.min(maxPlaceGy, Math.max(0, tile.gy));
    const clampedGx = Math.min(clampedGy < curSize ? maxPlaceGx : curSize - 1, Math.max(0, tile.gx));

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
      if (cat === 'table' && st.tutorialStep === 3 && (hit.dirtyPlates ?? 0) > 0) {
        gameActions.cleanTablePlates(hit.uid, hit.gx, hit.gy);
        return;
      }
      // Mọi vật phẩm trên sàn (Quầy, Bàn, Ghế, Đồ trang trí, WC) đều mở bảng Inspect đầy đủ chỉ số & Skill
      gameActions.setInspectedFurniture(st.inspectedFurnitureUid === hit.uid ? null : hit.uid);
      return;
    }

    if (st.inspectedFurnitureUid) gameActions.setInspectedFurniture(null);
  };

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          hoveredGachaRef.current = false;
          gameActions.setHoveredTile(null);
        }}
        aria-label="Không gian nhà hàng Isometric 2.5D"
        className="block w-full h-full touch-none cursor-grab active:cursor-grabbing"
      />
    </div>
  );
};
