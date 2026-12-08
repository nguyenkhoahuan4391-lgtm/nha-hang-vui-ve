import type { Direction, GridPos } from '../types/game';

// ============================================================================
// HỆ TỌA ĐỘ ISOMETRIC 2.5D (TỶ LỆ CHUẨN 2:1, SỐ CHẴN KHÔNG KHE HỞ PIXEL)
// ============================================================================

export const TILE_W = 88;
export const TILE_H = 44;
export const HALF_W = TILE_W / 2; // 44
export const HALF_H = TILE_H / 2; // 22
export const WALL_HEIGHT = 86;

export interface WorldPoint {
  wx: number;
  wy: number;
}

export interface FootprintSpan {
  spanX: number;
  spanY: number;
}

// Chuyển điểm lưới thực (gx, gy) sang tọa độ thế giới (wx, wy)
// Đỉnh trên viên gạch (gx, gy) là (gx, gy); tâm viên gạch là (gx + 0.5, gy + 0.5)
export function gridToWorld(gx: number, gy: number): WorldPoint {
  return {
    wx: (gx - gy) * HALF_W,
    wy: (gx + gy) * HALF_H,
  };
}

export function tileCenterToWorld(gx: number, gy: number): WorldPoint {
  return gridToWorld(gx + 0.5, gy + 0.5);
}

// Phép chiếu ngược chính xác từ tọa độ thế giới (wx, wy) về điểm lưới thực
export function worldToGridFloat(wx: number, wy: number): GridPos {
  const fx = 0.5 * (wx / HALF_W + wy / HALF_H);
  const fy = 0.5 * (wy / HALF_H - wx / HALF_W);
  return { gx: fx, gy: fy };
}

export function worldToGridTile(wx: number, wy: number): GridPos {
  const { gx, gy } = worldToGridFloat(wx, wy);
  return {
    gx: Math.floor(gx),
    gy: Math.floor(gy),
  };
}

// Kích thước chiếm ô sau khi xoay 4 hướng
export function getRotatedSpan(width: number, depth: number, rotation: Direction): FootprintSpan {
  if (rotation === 1 || rotation === 3) {
    return { spanX: depth, spanY: width };
  }
  return { spanX: width, spanY: depth };
}

export function rotateDirectionCW(dir: Direction): Direction {
  return ((dir + 1) % 4) as Direction;
}

// Khóa sắp xếp chiều sâu Painter's Algorithm cho vật thể chiếm (spanX x spanY) ô
export function getFurnitureDepthKey(
  gx: number,
  gy: number,
  spanX: number,
  spanY: number,
  layerBias = 0
): number {
  return gx + spanX * 0.5 + (gy + spanY * 0.5) + layerBias;
}

// Viewport Culling O(1): chỉ vẽ các tile & sprite nằm trong khung nhìn hiện tại (giữ 60 FPS ở 26x26)
export function isWorldPointInViewport(
  wx: number,
  wy: number,
  padLeftRight: number,
  padTop: number,
  padBottom: number,
  camX: number,
  camY: number,
  zoom: number,
  viewportW: number,
  viewportH: number
): boolean {
  const sx = (wx - camX) * zoom + viewportW * 0.5;
  const sy = (wy - camY) * zoom + viewportH * 0.5;
  return (
    sx + padLeftRight * zoom >= 0 &&
    sx - padLeftRight * zoom <= viewportW &&
    sy + padBottom * zoom >= 0 &&
    sy - padTop * zoom <= viewportH
  );
}
