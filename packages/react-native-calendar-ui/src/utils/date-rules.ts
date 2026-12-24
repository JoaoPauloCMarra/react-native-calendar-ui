import { normalizeDate } from "./date-comparison";
import { toDate } from "./date-string";

type DateValue = number | string | Date;

export interface DateRules {
  /** Minimum selectable date (inclusive) */
  minDate?: DateValue;
  /** Maximum selectable date (inclusive) */
  maxDate?: DateValue;
  /** Exact dates to disable */
  disabledDates?: DateValue[];
  /** Ranges of dates to disable */
  disabledDateRanges?: Array<{ start: DateValue; end: DateValue }>;
  /** Weekdays to disable (0 = Sunday..6 = Saturday) */
  disabledDaysOfWeek?: number[];
  /** Custom predicate: gets local midnight, returns true to disable the date */
  isDateDisabled?: (date: Date) => boolean;
}

/** Builds one check from all the rules. Limits count whole days. */
export function createDateDisabledCheck({
  minDate,
  maxDate,
  disabledDates = [],
  disabledDateRanges = [],
  disabledDaysOfWeek = [],
  isDateDisabled,
}: DateRules): (date: Date) => boolean {
  // Local midnight. An invalid date gives NaN, which matches no rule.
  const toDay = (value: DateValue) => normalizeDate(toDate(value)).getTime();
  const min = minDate ? toDay(minDate) : -Infinity;
  const max = maxDate ? toDay(maxDate) : Infinity;
  const dates = new Set(disabledDates.map(toDay));
  const ranges = disabledDateRanges.map((range) => ({
    start: toDay(range.start),
    end: toDay(range.end),
  }));

  return (date) => {
    const day = toDay(date);
    return (
      day < min ||
      day > max ||
      dates.has(day) ||
      ranges.some((range) => day >= range.start && day <= range.end) ||
      disabledDaysOfWeek.includes(date.getDay()) ||
      Boolean(isDateDisabled?.(normalizeDate(date)))
    );
  };
}
