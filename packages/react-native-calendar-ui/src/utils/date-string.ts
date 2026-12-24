/**
 * The local calendar day as `YYYY-MM-DD`.
 * Unlike `toISOString()`, it never moves to the previous or next day.
 */
export function toDateString(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Reads a date value. `new Date("2026-02-01")` means midnight UTC, which is
 * January 31 in the Americas, so a date-only string is read as a local day.
 */
export function toDate(value: number | string | Date): Date {
  const dateOnly =
    typeof value === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return dateOnly
    ? new Date(+dateOnly[1], +dateOnly[2] - 1, +dateOnly[3])
    : new Date(value);
}

export interface DateRangeStrings {
  start: string;
  end: string;
}

/** Both ends of a range as local `YYYY-MM-DD` strings. */
export function toDateStrings(range: {
  start: Date;
  end: Date;
}): DateRangeStrings {
  return { start: toDateString(range.start), end: toDateString(range.end) };
}
