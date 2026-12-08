import type { GridSize } from '../types/game';
import { HALF_H, HALF_W, tileCenterToWorld } from './isoMath';

// ============================================================================
// CAMERA 2.5D HIGH-DPI: CUỘN ZOOM, CHỤM 2 NGÓN (PINCH) & KÉO PAN MƯỢT 60 FPS
// ============================================================================

export const MIN_CAMERA_ZOOM = 0.42;
export const MAX_CAMERA_ZOOM = 2.25;

export interface CameraState {
  x: number; // Tọa độ tâm thế giới wx
  y: number; // Tọa độ tâm thế giới wy
  zoom: number;
}

export function createCameraForGrid(gridSize: GridSize, isMobileViewport = false): CameraState {
  const center = tileCenterToWorld(gridSize * 0.5, gridSize * 0.5);
  // Tự động căn mức zoom vừa mắt theo kích thước mặt bằng (8x8 -> 26x26) và màn hình Mobile/Desktop
  const baseScale = isMobileViewport ? 0.82 : 1.12;
  const sizeFactor = Math.min(1.15, Math.max(0.52, 10 / (gridSize + 1.5)));
  const zoom = clampZoom(baseScale * sizeFactor);
  return {
    x: center.wx,
    y: center.wy - 18,
    zoom,
  };
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_CAMERA_ZOOM, Math.max(MIN_CAMERA_ZOOM, zoom));
}

// Giới hạn vùng kéo Pan theo kích thước bản đồ để người chơi không kéo lạc khỏi nhà hàng
export function clampCameraToGrid(cam: CameraState, gridSize: GridSize): CameraState {
  const maxSpanX = (gridSize + 8) * HALF_W;
  const minY = -140;
  const maxY = (gridSize * 2 + 8) * HALF_H;
  return {
    x: Math.min(maxSpanX, Math.max(-maxSpanX, cam.x)),
    y: Math.min(maxY, Math.max(minY, cam.y)),
    zoom: clampZoom(cam.zoom),
  };
}

export function screenToWorld(
  screenX: number,
  screenY: number,
  cam: CameraState,
  viewportW: number,
  viewportH: number
): { wx: number; wy: number } {
  return {
    wx: (screenX - viewportW * 0.5) / cam.zoom + cam.x,
    wy: (screenY - viewportH * 0.5) / cam.zoom + cam.y,
  };
}

export function worldToScreen(
  wx: number,
  wy: number,
  cam: CameraState,
  viewportW: number,
  viewportH: number
): { sx: number; sy: number } {
  return {
    sx: (wx - cam.x) * cam.zoom + viewportW * 0.5,
    sy: (wy - cam.y) * cam.zoom + viewportH * 0.5,
  };
}

// Phóng to / thu nhỏ neo đúng tại vị trí con trỏ chuột hoặc tâm 2 ngón tay
export function zoomCameraAtScreenPoint(
  cam: CameraState,
  nextZoomRaw: number,
  anchorScreenX: number,
  anchorScreenY: number,
  viewportW: number,
  viewportH: number,
  gridSize: GridSize
): CameraState {
  const nextZoom = clampZoom(nextZoomRaw);
  if (Math.abs(nextZoom - cam.zoom) < 0.0001) return cam;

  const before = screenToWorld(anchorScreenX, anchorScreenY, cam, viewportW, viewportH);
  const nextCam: CameraState = {
    x: before.wx - (anchorScreenX - viewportW * 0.5) / nextZoom,
    y: before.wy - (anchorScreenY - viewportH * 0.5) / nextZoom,
    zoom: nextZoom,
  };
  return clampCameraToGrid(nextCam, gridSize);
}
