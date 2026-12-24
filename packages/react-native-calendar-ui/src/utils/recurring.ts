import type { RecurringDateOptions, RecurrenceRule } from "../types/recurring";
import { isSameDate, normalizeDate } from "./date-comparison";
import { addDays, addYears, getFirstDayOfWeek } from "./date-math";
import { getDaysBetween } from "./date-range";

export function getRecurringDates(options: RecurringDateOptions): Date[] {
  const { start, rule } = options;
  const lastDay = getLastDay(options);
  const maxCount = rule.count || Infinity;
  const dates: Date[] = [];

  // Count from the start, so an hour skipped by a daylight saving change affects one date only.
  for (let i = 0; dates.length < maxCount; i++) {
    const date = addDays(start, i);
    if (!(normalizeDate(date) <= lastDay)) break;
    if (matchesRule(date, start, rule)) dates.push(date);
  }

  return dates;
}

export function isRecurringDate(
  date: Date,
  options: RecurringDateOptions
): boolean {
  const { start, rule } = options;
  const day = normalizeDate(date);
  if (
    !(day >= normalizeDate(start) && day <= getLastDay(options)) ||
    !matchesRule(day, start, rule)
  ) {
    return false;
  }
  if (!rule.count) return true;
  const dates = getRecurringDates({ ...options, end: day });
  return isSameDate(dates[dates.length - 1], day);
}

function getLastDay({ start, end, rule }: RecurringDateOptions): Date {
  const lastDay = normalizeDate(end || rule.until || addYears(start, 1));
  const until = rule.until && normalizeDate(rule.until);
  return until && until < lastDay ? until : lastDay;
}

/** `date` is on or after `start`. */
function matchesRule(date: Date, start: Date, rule: RecurrenceRule): boolean {
  const interval = rule.interval || 1;
  const months =
    (date.getFullYear() - start.getFullYear()) * 12 +
    date.getMonth() -
    start.getMonth();
  const onListedDay = Boolean(
    rule.daysOfMonth?.length || rule.daysOfWeek?.length
  );
  const dayOfMonthMatches = onListedDay || date.getDate() === start.getDate();

  return (
    isListed(rule.daysOfWeek, date.getDay()) &&
    isListed(rule.daysOfMonth, date.getDate()) &&
    isListed(rule.monthsOfYear, date.getMonth()) &&
    matchesPattern()
  );

  function matchesPattern(): boolean {
    switch (rule.pattern) {
      case "daily":
        return getDaysBetween(start, date) % interval === 0;
      case "weekly": {
        const days = getDaysBetween(getFirstDayOfWeek(start), date);
        return (
          Math.floor(days / 7) % interval === 0 &&
          (Boolean(rule.daysOfWeek?.length) || date.getDay() === start.getDay())
        );
      }
      case "monthly":
        return months % interval === 0 && dayOfMonthMatches;
      case "yearly":
        return (
          (date.getFullYear() - start.getFullYear()) % interval === 0 &&
          (Boolean(rule.monthsOfYear?.length) || months % 12 === 0) &&
          dayOfMonthMatches
        );
      default:
        return true;
    }
  }
}

/** An empty list allows everything. */
function isListed(list: number[] | undefined, value: number): boolean {
  return !list?.length || list.includes(value);
}
