import { EXPANSION_TIERS, MAX_DEBT_COINS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import type { GridSize, PlacedFurniture } from '../types/game';
import { type PersistedSavePayload, sanitizeFurnitureState } from './storeHelpers';

// ============================================================================
// XUẤT / NHẬP FILE SAVE (.JSON) AN TOÀN + KIỂM ĐỊNH CẤU TRÚC CHỐNG FILE HỎNG
// ============================================================================

export const SAVE_SCHEMA_VERSION = 8; // v3.1.5 (tự động migrate mượt từ v3.1.4 schema v7 trở xuống sang Studio Kiến trúc & Nội thất)

export interface ExportedSaveEnvelope {
  game: 'NhaHangVuiVeHD';
  schemaVersion: number;
  exportedAt: number;
  checksum: number;
  data: PersistedSavePayload;
}

const VALID_GRID_SIZES = new Set<number>(EXPANSION_TIERS.map((t) => t.size));

function computePayloadChecksum(data: PersistedSavePayload): number {
  const core = `${data.restaurantName}|${data.level}|${data.coins}|${data.zingStars}|${data.gridSize}|${data.furniture.length}`;
  let hash = 5381;
  for (let i = 0; i < core.length; i++) {
    hash = ((hash << 5) + hash + core.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function exportSavePayloadToJson(payload: PersistedSavePayload): void {
  const envelope: ExportedSaveEnvelope = {
    game: 'NhaHangVuiVeHD',
    schemaVersion: SAVE_SCHEMA_VERSION,
    exportedAt: Date.now(),
    checksum: computePayloadChecksum(payload),
    data: payload,
  };

  const json = JSON.stringify(envelope, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `NhaHangVuiVe_Save_${ymd}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function validateAndParseImportedSave(
  rawText: string
): { ok: true; data: PersistedSavePayload } | { ok: false; error: string } {
  let parsedUnknown: unknown;
  try {
    parsedUnknown = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'File không phải định dạng JSON hợp lệ!' };
  }

  if (!parsedUnknown || typeof parsedUnknown !== 'object') {
    return { ok: false, error: 'Cấu trúc dữ liệu Save bị rỗng hoặc sai định dạng!' };
  }

  const env = parsedUnknown as Partial<ExportedSaveEnvelope>;
  if (
    env.game !== 'NhaHangVuiVeHD' ||
    typeof env.schemaVersion !== 'number' ||
    env.schemaVersion < 1 ||
    env.schemaVersion > SAVE_SCHEMA_VERSION ||
    !env.data
  ) {
    return { ok: false, error: 'File JSON này không phải bản lưu hợp lệ của Nhà Hàng Vui Vẻ HD!' };
  }

  const d = env.data as Partial<PersistedSavePayload>;
  if (
    typeof d.restaurantName !== 'string' ||
    typeof d.level !== 'number' ||
    d.level < 1 ||
    d.level > 100 ||
    typeof d.coins !== 'number' ||
    d.coins < MAX_DEBT_COINS ||
    typeof d.zingStars !== 'number' ||
    d.zingStars < 0 ||
    typeof d.gridSize !== 'number' ||
    !VALID_GRID_SIZES.has(d.gridSize) ||
    !Array.isArray(d.furniture)
  ) {
    return { ok: false, error: 'Thông số cấp độ, tài nguyên hoặc kích thước quán trong file Save không hợp lệ!' };
  }

  // Kiểm tra từng vật phẩm nội thất để chống lỗi render
  for (const f of d.furniture as PlacedFurniture[]) {
    if (
      !f ||
      typeof f.uid !== 'string' ||
      typeof f.itemId !== 'string' ||
      !CATALOG_MAP.has(f.itemId) ||
      typeof f.gx !== 'number' ||
      typeof f.gy !== 'number' ||
      ![0, 1, 2, 3].includes(f.rotation)
    ) {
      return { ok: false, error: 'Danh sách nội thất trong file Save bị hỏng hoặc chứa mã vật phẩm lạ!' };
    }
  }

  const verifiedData = d as PersistedSavePayload;
  if (typeof env.checksum === 'number' && env.checksum !== computePayloadChecksum(verifiedData)) {
    return { ok: false, error: 'Chữ ký kiểm tra file Save không khớp (file đã bị chỉnh sửa lỗi)!' };
  }

  return {
    ok: true,
    data: {
      ...verifiedData,
      furniture: sanitizeFurnitureState(verifiedData.furniture),
      schemaVersion: SAVE_SCHEMA_VERSION,
      isPlayerInitialized: true,
      tutorialStep: verifiedData.tutorialStep ?? 'done',
      gridSize: verifiedData.gridSize as GridSize,
      lastSavedAt: Date.now(),
    },
  };
}
