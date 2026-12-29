import type { CalendarDayCell } from "@/types/content-calendar";

export const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

const MONTH_NAMES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
] as const;

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

/** Formats a local Date instance as YYYY-MM-DD. */
export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = padTwo(date.getMonth() + 1);
  const day = padTwo(date.getDate());
  return `${year}-${month}-${day}`;
}

/** Formats a YYYY-MM-DD string into a human-readable pt-BR date label. */
export function formatDisplayDate(isoDate: string): string {
  const [yearStr, monthStr, dayStr] = isoDate.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);

  if (!year || monthIndex < 0 || monthIndex > 11 || !day) {
    return isoDate;
  }

  return `${day} de ${MONTH_NAMES_PT[monthIndex].toLowerCase()} de ${year}`;
}

/** Formats month (0-indexed) and year for the calendar header. */
export function formatMonthYearLabel(year: number, month: number): string {
  const safeMonth = ((month % 12) + 12) % 12;
  return `${MONTH_NAMES_PT[safeMonth]} ${year}`;
}

/** Shifts a (year, month) pair by delta months, handling year boundaries. */
export function shiftMonth(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const totalMonths = year * 12 + month + delta;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = ((totalMonths % 12) + 12) % 12;
  return { year: nextYear, month: nextMonth };
}

/** Formats a (year, 0-indexed month) pair as YYYY-MM. */
export function formatMonthKey(year: number, month: number): string {
  return `${year}-${padTwo(month + 1)}`;
}

/** Returns the YYYY-MM-01 ISO date for the first day of the next month. */
export function getFirstDayOfNextMonthIso(year: number, month: number): string {
  const next = shiftMonth(year, month, 1);
  return `${formatMonthKey(next.year, next.month)}-01`;
}

/** Formats a numeric amount in Brazilian Real (R$). */
export function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export interface WeekDayInfo {
  isoDate: string;
  weekdayLabel: string;
  dayMonthLabel: string;
  isToday: boolean;
}

/** Returns the 7 days (Sunday to Saturday) of the week containing referenceDate. */
export function getWeekDays(referenceDate: Date = new Date()): WeekDayInfo[] {
  const todayIso = formatIsoDate(referenceDate);
  const startOfWeek = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - referenceDate.getDay()
  );

  const days: WeekDayInfo[] = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(
      startOfWeek.getFullYear(),
      startOfWeek.getMonth(),
      startOfWeek.getDate() + i
    );
    const isoDate = formatIsoDate(d);
    days.push({
      isoDate,
      weekdayLabel: WEEKDAY_LABELS[i],
      dayMonthLabel: `${padTwo(d.getDate())}/${padTwo(d.getMonth() + 1)}`,
      isToday: isoDate === todayIso,
    });
  }
  return days;
}

/** Builds a Sunday-to-Saturday grid (35 or 42 cells) for the given year and 0-indexed month. */
export function getMonthGrid(
  year: number,
  month: number,
  referenceDate: Date = new Date()
): CalendarDayCell[] {
  const todayIso = formatIsoDate(referenceDate);
  const firstOfMonth = new Date(year, month, 1);
  const lastOfMonth = new Date(year, month + 1, 0);

  const leadingDays = firstOfMonth.getDay();
  const daysInMonth = lastOfMonth.getDate();
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  const gridStart = new Date(year, month, 1 - leadingDays);
  const cells: CalendarDayCell[] = [];

  for (let index = 0; index < totalCells; index += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index
    );
    const isoDate = formatIsoDate(cellDate);

    cells.push({
      isoDate,
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
      isToday: isoDate === todayIso,
    });
  }

  return cells;
}
