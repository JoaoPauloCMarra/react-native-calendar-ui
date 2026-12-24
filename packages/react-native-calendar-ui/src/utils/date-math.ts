import { getDaysBetween } from "./date-range";

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Adds months. January 31 plus one month is the last day of February. */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  if (result.getDate() !== date.getDate()) {
    result.setDate(0);
  }
  return result;
}

/** Adds years. February 29 plus one year is February 28. */
export function addYears(date: Date, years: number): Date {
  return addMonths(date, years * 12);
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function getFirstDayOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  const diff = result.getDate() - day;
  result.setDate(diff);
  return result;
}

export function getWeekNumber(
  year: number,
  month: number,
  day: number
): number {
  const date = new Date(year, month, day);
  const firstDayOfYear = new Date(year, 0, 1);
  const pastDaysOfYear = getDaysBetween(firstDayOfYear, date);
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}
