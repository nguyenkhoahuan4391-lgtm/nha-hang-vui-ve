import { KITCHEN_DEPTH } from '../constants/balance';
import type { GridSize } from '../types/game';
import { HALF_H, HALF_W, tileCenterToWorld } from './isoMath';

// ============================================================================
// CAMERA 2.5D HIGH-DPI V2.1.3: TỰ CÂN ZOOM & PAN ĐỘNG CHO MẶT BẰNG 8×8 ➔ 46×46
// ============================================================================

export const MIN_CAMERA_ZOOM = 0.16;
export const MAX_CAMERA_ZOOM = 2.65;

export interface CameraState {
  x: number; // Tọa độ tâm thế giới wx
  y: number; // Tọa độ tâm thế giới wy
  zoom: number;
}

export function getMinZoomForGrid(gridSize: GridSize): number {
  return Math.max(MIN_CAMERA_ZOOM, Math.min(0.42, 7.6 / (gridSize + KITCHEN_DEPTH + 1)));
}

export function createCameraForGrid(gridSize: GridSize, isMobileViewport = false): CameraState {
  // Căn giữa hài hòa bao trọn Sảnh chính + Phòng Nhà bếp 5 ô bên phải + Gian hàng Quay Hòm bên trái
  const center = tileCenterToWorld(gridSize * 0.5 + KITCHEN_DEPTH * 0.34, gridSize * 0.5);
  const baseScale = isMobileViewport ? 0.78 : 1.06;
  const sizeFactor = Math.min(1.12, Math.max(0.17, 10.2 / (gridSize + 3.2)));
  const zoom = clampZoom(baseScale * sizeFactor, gridSize);
  return {
    x: center.wx,
    y: center.wy - 10,
    zoom,
  };
}

export function clampZoom(zoom: number, gridSize: GridSize = 46): number {
  const minZ = getMinZoomForGrid(gridSize);
  return Math.min(MAX_CAMERA_ZOOM, Math.max(minZ, zoom));
}

// Giới hạn vùng kéo Pan động bao trọn Sảnh chính + Nhà bếp 5 ô + Vỉa hè 4 ô + Gian hàng Quay Hòm
export function clampCameraToGrid(cam: CameraState, gridSize: GridSize): CameraState {
  const maxSpanX = (gridSize + KITCHEN_DEPTH + 10) * HALF_W;
  const minY = -190;
  const maxY = (gridSize * 2 + KITCHEN_DEPTH + 12) * HALF_H;
  return {
    x: Math.min(maxSpanX, Math.max(-maxSpanX, cam.x)),
    y: Math.min(maxY, Math.max(minY, cam.y)),
    zoom: clampZoom(cam.zoom, gridSize),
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
  const nextZoom = clampZoom(nextZoomRaw, gridSize);
  if (Math.abs(nextZoom - cam.zoom) < 0.0001) return cam;

  const before = screenToWorld(anchorScreenX, anchorScreenY, cam, viewportW, viewportH);
  const nextCam: CameraState = {
    x: before.wx - (anchorScreenX - viewportW * 0.5) / nextZoom,
    y: before.wy - (anchorScreenY - viewportH * 0.5) / nextZoom,
    zoom: nextZoom,
  };
  return clampCameraToGrid(nextCam, gridSize);
}
