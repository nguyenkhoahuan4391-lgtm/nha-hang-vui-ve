import { CATALOG_MAP } from '../../constants/starterData';
import type { ArchitectLayout, ArchitectValidationResult } from '../../types/architect';
import type { GridSize, PlacedFurniture } from '../../types/game';
import { getRotatedSpan } from '../isoMath';
import {
  archTileKey,
  countArchitectTiles,
  getMainDoorAnchorTiles,
  isArchitectEdgeBlocking,
  parseArchTileKey,
} from './architectGrid';

// ============================================================================
// TRÌNH KIỂM ĐỊNH BẢN VẼ KIẾN TRÚC SƯ (BLUEPRINT VALIDATOR V3.1.0)
// Kiểm tra >= 1 cửa chính ra phố, ngân sách ô, cầu thang nối +1 & BFS thông suốt
// ============================================================================

const DIRS: readonly [number, number][] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

export function validateArchitectBlueprint(
  layout: ArchitectLayout,
  furniture: readonly PlacedFurniture[],
  fallbackGridSize: GridSize
): ArchitectValidationResult {
  const errors: string[] = [];
  const blockedSet = new Set<string>();
  const tileCount = countArchitectTiles(layout);

  if (tileCount < 16) {
    errors.push('Mặt bằng quá nhỏ! Cần ít nhất 16 ô sàn để vận hành quán.');
  }
  if (tileCount > layout.tileBudget) {
    errors.push(`Vượt ngân sách sàn (${tileCount}/${layout.tileBudget} ô). Hãy xóa bớt ô thừa!`);
  }

  const doors = getMainDoorAnchorTiles(layout, fallbackGridSize);
  if (doors.length === 0) {
    errors.push('Thiếu Cửa chính! Hãy đặt ít nhất 1 Cửa chính nối ra mặt tiền.');
  }

  // Kiểm tra cầu thang nối hợp lệ với bậc nền +1
  for (const [key, tile] of Object.entries(layout.tiles)) {
    if (tile.stairDir === undefined) continue;
    const { gx, gy } = parseArchTileKey(key);
    let touchesHigh = false;
    let touchesLow = false;
    for (const [dx, dy] of DIRS) {
      const nt = layout.tiles[archTileKey(gx + dx, gy + dy)];
      if (!nt) continue;
      if (nt.elevation === 1) touchesHigh = true;
      if (nt.elevation === 0 && nt.stairDir === undefined) touchesLow = true;
    }
    if (!touchesHigh) {
      blockedSet.add(key);
      errors.push(`Cầu thang tại (${gx}, ${gy}) chưa nối vào bậc nền giật cấp +1!`);
    } else if (!touchesLow && doors.every((d) => archTileKey(d.gx, d.gy) !== key)) {
      blockedSet.add(key);
      errors.push(`Cầu thang tại (${gx}, ${gy}) bị cô lập, không nối với sàn tầng trệt!`);
    }
  }

  // BFS từ Cửa chính kiểm tra độ thông suốt toàn bộ sàn (bắt buộc qua cầu thang khi chuyển cao độ 0 <-> 1)
  const visited = new Set<string>();
  const queue: { gx: number; gy: number }[] = [];
  for (const d of doors) {
    const dk = archTileKey(d.gx, d.gy);
    if (layout.tiles[dk] && !visited.has(dk)) {
      visited.add(dk);
      queue.push(d);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const curTile = layout.tiles[archTileKey(cur.gx, cur.gy)];
    if (!curTile) continue;

    for (const [dx, dy] of DIRS) {
      const nx = cur.gx + dx;
      const ny = cur.gy + dy;
      const nk = archTileKey(nx, ny);
      if (visited.has(nk)) continue;
      const nextTile = layout.tiles[nk];
      if (!nextTile) continue;
      if (isArchitectEdgeBlocking(layout, cur.gx, cur.gy, nx, ny)) continue;

      // Luật cao độ: chỉ chuyển 0 <-> 1 qua ô cầu thang!
      if (curTile.elevation !== nextTile.elevation) {
        if (curTile.stairDir === undefined && nextTile.stairDir === undefined) continue;
      }
      visited.add(nk);
      queue.push({ gx: nx, gy: ny });
    }
  }

  // Phát hiện mọi vùng sàn (kể cả nền +1, nhà bếp, phòng ăn) bị tường/độ cao chặn không đi tới được!
  let unreachableFloorCount = 0;
  for (const key of Object.keys(layout.tiles)) {
    if (!visited.has(key)) {
      blockedSet.add(key);
      unreachableFloorCount += 1;
    }
  }
  if (unreachableFloorCount > 0 && doors.length > 0) {
    errors.push(
      `Có ${unreachableFloorCount} ô sàn bị cô lập (thiếu cửa vòm hoặc cầu thang nối lên nền +1)!`
    );
  }

  // Kiểm tra bàn/bếp/quầy hiện hữu nằm trên ô bị bít
  let blockedFurnCount = 0;
  for (const f of furniture) {
    const meta = CATALOG_MAP.get(f.itemId);
    if (!meta || meta.category === 'decor' || meta.category === 'chair') continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, f.rotation);
    let anyTileExists = false;
    let anyReachable = false;
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        const k = archTileKey(f.gx + dx, f.gy + dy);
        if (layout.tiles[k]) {
          anyTileExists = true;
          if (visited.has(k)) anyReachable = true;
        }
      }
    }
    if (anyTileExists && !anyReachable) {
      blockedFurnCount += 1;
      blockedSet.add(archTileKey(f.gx, f.gy));
    }
  }
  if (blockedFurnCount > 0) {
    errors.push(`Có ${blockedFurnCount} Bàn/Quầy/Bếp không thể tiếp cận được từ Cửa chính!`);
  }

  // Deduplicate error strings
  const uniqueErrors = Array.from(new Set(errors)).slice(0, 4);
  return {
    valid: uniqueErrors.length === 0,
    errors: uniqueErrors,
    blockedTiles: Array.from(blockedSet),
    reachableCount: visited.size,
  };
}
