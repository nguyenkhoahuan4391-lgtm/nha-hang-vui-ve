import {
  type DateSpanMMDD,
  LUNAR_MID_AUTUMN_WINDOWS,
  LUNAR_TET_WINDOWS,
  SEASON_LIST,
  SEASON_MAP,
} from '../data/seasonalEvents';
import type { SeasonDef, SeasonId, SeasonStatus } from '../types/game';

// ============================================================================
// ENGINE 7 MÙA LỄ HỘI TỰ ĐỘNG (ƯU TIÊN TẾT NGUYÊN ĐÁN > VALENTINE + PREVIEW-ONLY)
// ============================================================================

function toMonthDayNum(month: number, day: number): number {
  return month * 100 + day;
}

function isDateInSpan(date: Date, span: DateSpanMMDD): boolean {
  const cur = toMonthDayNum(date.getMonth() + 1, date.getDate());
  const start = toMonthDayNum(span.startMonth, span.startDay);
  const end = toMonthDayNum(span.endMonth, span.endDay);
  if (start <= end) {
    return cur >= start && cur <= end;
  }
  // Xuyên giao thừa (ví dụ 27/12 – 05/01)
  return cur >= start || cur <= end;
}

export function getSeasonWindowForYear(seasonId: SeasonId, year: number): DateSpanMMDD {
  switch (seasonId) {
    case 'christmas':
      return { startMonth: 12, startDay: 1, endMonth: 12, endDay: 26 };
    case 'new_year':
      return { startMonth: 12, startDay: 27, endMonth: 1, endDay: 5 };
    case 'tet': {
      const clampedYear = Math.min(2035, Math.max(2025, year));
      return LUNAR_TET_WINDOWS[clampedYear] ?? LUNAR_TET_WINDOWS[2026];
    }
    case 'valentine':
      return { startMonth: 2, startDay: 10, endMonth: 2, endDay: 16 };
    case 'reunification':
      return { startMonth: 4, startDay: 25, endMonth: 5, endDay: 4 };
    case 'mid_autumn': {
      const clampedYear = Math.min(2035, Math.max(2025, year));
      return LUNAR_MID_AUTUMN_WINDOWS[clampedYear] ?? LUNAR_MID_AUTUMN_WINDOWS[2026];
    }
    case 'halloween':
      return { startMonth: 10, startDay: 20, endMonth: 11, endDay: 2 };
  }
}

// Xác định mùa lễ hội THẬT đang diễn ra theo ngày hệ thống (Tết Nguyên Đán ưu tiên hơn Valentine)
export function getActiveRealSeason(date: Date = new Date()): SeasonId | null {
  const year = date.getFullYear();
  const priorityOrder: readonly SeasonId[] = [
    'tet',
    'christmas',
    'new_year',
    'valentine',
    'reunification',
    'mid_autumn',
    'halloween',
  ];
  for (const id of priorityOrder) {
    if (isDateInSpan(date, getSeasonWindowForYear(id, year))) {
      return id;
    }
  }
  return null;
}

// Mùa hiển thị trên giao diện / sân quán / nhạc nền (có tính chế độ Xem trước)
export function getEffectiveVisualSeason(
  previewSeasonId: SeasonId | null,
  date: Date = new Date()
): SeasonId | null {
  return previewSeasonId ?? getActiveRealSeason(date);
}

export function getSeasonStatus(seasonId: SeasonId, date: Date = new Date()): SeasonStatus {
  const activeReal = getActiveRealSeason(date);
  if (activeReal === seasonId) return 'active';

  const year = date.getFullYear();
  const span = getSeasonWindowForYear(seasonId, year);
  const cur = toMonthDayNum(date.getMonth() + 1, date.getDate());
  const start = toMonthDayNum(span.startMonth, span.startDay);

  if (seasonId === 'new_year') {
    // 27/12 sắp tới khi ở tháng 1..12 trước 27/12
    return cur < 1227 && cur > 105 ? 'upcoming' : 'next_year';
  }
  if (cur < start) return 'upcoming';
  return 'next_year';
}

export function getReunificationAnniversaryYears(date: Date = new Date()): number {
  return Math.max(1, date.getFullYear() - 1975);
}

export function getReunificationAnniversaryLabel(date: Date = new Date()): string {
  const year = date.getFullYear();
  const years = getReunificationAnniversaryYears(date);
  return `Kỷ niệm ${years} năm (1975 – ${year})`;
}

export function getSeasonBannerTitle(seasonId: SeasonId, date: Date = new Date()): string {
  const def = SEASON_MAP.get(seasonId);
  if (!def) return '';
  if (seasonId === 'reunification') {
    return `${def.name} • ${getReunificationAnniversaryLabel(date)}`;
  }
  return def.name;
}

export function getSeasonDef(seasonId: SeasonId | null): SeasonDef | null {
  return seasonId ? (SEASON_MAP.get(seasonId) ?? null) : null;
}

// KHÓA CỨNG Preview-only: CHỈ mùa thật đang diễn ra mới cho nấu món Signature / mua đồ mùa
export function isSeasonalRecipeCookable(
  recipeSeasonId: SeasonId | undefined,
  date: Date = new Date()
): boolean {
  if (!recipeSeasonId) return true;
  return getActiveRealSeason(date) === recipeSeasonId;
}

export function isSeasonalDecorBuyable(
  decorSeasonId: SeasonId | undefined,
  date: Date = new Date()
): boolean {
  if (!decorSeasonId) return true;
  return getActiveRealSeason(date) === decorSeasonId;
}

export function getAllSeasonCatalogOrder(): readonly SeasonDef[] {
  return SEASON_LIST;
}
