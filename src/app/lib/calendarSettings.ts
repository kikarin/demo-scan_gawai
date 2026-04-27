export interface CalendarHoliday {
  id: number;
  date: string;
  name: string;
}

export interface WeeklyHolidayFlags {
  saturday: boolean;
  sunday: boolean;
}

export interface HolidayCalendarState {
  weeklyHolidays: WeeklyHolidayFlags;
  customHolidays: CalendarHoliday[];
}

export const HOLIDAY_CALENDAR_STORAGE_KEY = 'holidayCalendarSettings';

const defaultCustomHolidays: CalendarHoliday[] = [
  { id: 1, date: '2026-01-01', name: 'Tahun Baru' },
  { id: 2, date: '2026-08-17', name: 'Hari Kemerdekaan' },
  { id: 3, date: '2026-12-25', name: 'Hari Natal' },
];

export const defaultHolidayCalendarState: HolidayCalendarState = {
  weeklyHolidays: { saturday: true, sunday: true },
  customHolidays: defaultCustomHolidays,
};

function parseYmd(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map((n) => Number(n));
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatYmd(d: Date): string {
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${mo}-${day}`;
}

export function loadHolidayCalendarState(): HolidayCalendarState {
  try {
    const raw = localStorage.getItem(HOLIDAY_CALENDAR_STORAGE_KEY);
    if (!raw) return { ...defaultHolidayCalendarState, customHolidays: [...defaultCustomHolidays] };
    const parsed = JSON.parse(raw) as Partial<HolidayCalendarState>;
    const weekly = parsed.weeklyHolidays ?? defaultHolidayCalendarState.weeklyHolidays;
    const custom = Array.isArray(parsed.customHolidays) ? parsed.customHolidays : defaultCustomHolidays;
    return {
      weeklyHolidays: {
        saturday: Boolean(weekly.saturday),
        sunday: Boolean(weekly.sunday),
      },
      customHolidays: custom
        .filter((h) => h && typeof h.date === 'string' && typeof h.name === 'string')
        .map((h, i) => ({
          id: typeof h.id === 'number' ? h.id : i + 1,
          date: h.date,
          name: h.name,
        })),
    };
  } catch {
    return { ...defaultHolidayCalendarState, customHolidays: [...defaultCustomHolidays] };
  }
}

export function saveHolidayCalendarState(state: HolidayCalendarState): void {
  localStorage.setItem(HOLIDAY_CALENDAR_STORAGE_KEY, JSON.stringify(state));
}

export function holidayDateSet(state: HolidayCalendarState): Set<string> {
  return new Set(state.customHolidays.map((h) => h.date));
}

export function countWorkingDaysInclusive(startStr: string, endStr: string, state: HolidayCalendarState): number {
  const start = parseYmd(startStr);
  const end = parseYmd(endStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  if (end < start) return 0;

  const reds = holidayDateSet(state);
  const { saturday, sunday } = state.weeklyHolidays;
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const dow = cur.getDay();
    const isWeekend = (dow === 6 && saturday) || (dow === 0 && sunday);
    const ymd = formatYmd(cur);
    if (!isWeekend && !reds.has(ymd)) {
      count += 1;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}
