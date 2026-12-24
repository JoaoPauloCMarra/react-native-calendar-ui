export type RecurrencePattern = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurrenceRule {
  pattern: RecurrencePattern;
  /** 2 = every second day, week, month or year. Weeks start on Sunday */
  interval?: number;
  /** 0 = Sunday..6 = Saturday. Defaults to the day of the start */
  daysOfWeek?: number[];
  /** 1..31. Defaults to the day of the start */
  daysOfMonth?: number[];
  /** 0 = January..11 = December. A yearly rule defaults to the month of the start */
  monthsOfYear?: number[];
  /** Maximum number of dates, counted from the start */
  count?: number;
  until?: Date;
}

export interface RecurringDateOptions {
  start: Date;
  /** Last day to look at. Defaults to `rule.until`, or to one year after the start, also with `count` */
  end?: Date;
  rule: RecurrenceRule;
}
