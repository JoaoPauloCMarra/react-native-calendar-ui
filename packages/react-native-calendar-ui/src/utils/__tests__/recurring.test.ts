import { getRecurringDates, isRecurringDate } from "../recurring";
import type { RecurringDateOptions } from "../../types/recurring";

describe("Recurring Date Utilities", () => {
  describe("getRecurringDates", () => {
    it("should generate daily recurring dates", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 0, 5),
        rule: { pattern: "daily", interval: 1 },
      };
      const dates = getRecurringDates(options);
      expect(dates).toHaveLength(5);
    });

    it("should generate weekly recurring dates", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 0, 29),
        rule: { pattern: "weekly", interval: 1 },
      };
      const dates = getRecurringDates(options);
      expect(dates).toHaveLength(5);
    });

    it("should respect interval for weekly pattern", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 0, 29),
        rule: { pattern: "weekly", interval: 2 },
      };
      const dates = getRecurringDates(options);
      expect(dates).toHaveLength(3);
    });

    it("should filter by days of week", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 0, 31),
        rule: { pattern: "daily", interval: 1, daysOfWeek: [1, 3, 5] },
      };
      const dates = getRecurringDates(options);
      dates.forEach((date) => {
        expect([1, 3, 5]).toContain(date.getDay());
      });
    });

    it("should filter by days of month", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 2, 31),
        rule: { pattern: "daily", interval: 1, daysOfMonth: [1, 15, 30] },
      };
      const dates = getRecurringDates(options);
      dates.forEach((date) => {
        expect([1, 15, 30]).toContain(date.getDate());
      });
    });

    it("should filter by months of year", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 11, 31),
        rule: { pattern: "monthly", interval: 1, monthsOfYear: [0, 5, 11] },
      };
      const dates = getRecurringDates(options);
      dates.forEach((date) => {
        expect([0, 5, 11]).toContain(date.getMonth());
      });
    });

    it("should respect count limit", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        rule: { pattern: "daily", interval: 1, count: 10 },
      };
      const dates = getRecurringDates(options);
      expect(dates).toHaveLength(10);
    });

    it("should respect until date", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        rule: { pattern: "daily", interval: 1, until: new Date(2024, 0, 5) },
      };
      const dates = getRecurringDates(options);
      expect(dates.length).toBeLessThanOrEqual(5);
    });

    it("continues to an until date after more than one year", () => {
      const options: RecurringDateOptions = {
        start: new Date(2026, 0, 1),
        rule: { pattern: "monthly", until: new Date(2028, 0, 1) },
      };
      expect(getRecurringDates(options)).toHaveLength(25);
      expect(isRecurringDate(new Date(2027, 11, 1), options)).toBe(true);
    });

    it("should handle monthly recurring dates", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 11, 31),
        rule: { pattern: "monthly", interval: 1 },
      };
      const dates = getRecurringDates(options);
      expect(dates).toHaveLength(12);
    });

    it("should handle yearly recurring dates", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2026, 11, 31),
        rule: { pattern: "yearly", interval: 1 },
      };
      const dates = getRecurringDates(options);
      expect(dates).toHaveLength(3);
    });

    it("should handle unknown pattern as daily", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 0, 5),
        rule: { pattern: "unknown" as any, interval: 1 },
      };
      const dates = getRecurringDates(options);
      expect(dates).toHaveLength(5);
    });
  });

  describe("isRecurringDate", () => {
    it("should identify recurring dates", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 0, 10),
        rule: { pattern: "daily", interval: 2 },
      };
      expect(isRecurringDate(new Date(2024, 0, 1), options)).toBe(true);
      expect(isRecurringDate(new Date(2024, 0, 3), options)).toBe(true);
      expect(isRecurringDate(new Date(2024, 0, 2), options)).toBe(false);
    });
  });

  describe("calendar rules", () => {
    const days = (options: RecurringDateOptions) =>
      getRecurringDates(options).map((d) => `${d.getMonth() + 1}/${d.getDate()}`);

    it("weekly repeats on every weekday listed", () => {
      expect(
        days({
          start: new Date(2024, 0, 1),
          end: new Date(2024, 0, 14),
          rule: { pattern: "weekly", daysOfWeek: [1, 3, 5] },
        })
      ).toEqual(["1/1", "1/3", "1/5", "1/8", "1/10", "1/12"]);
    });

    it("every second week skips whole weeks", () => {
      expect(
        days({
          start: new Date(2024, 0, 3),
          end: new Date(2024, 0, 31),
          rule: { pattern: "weekly", interval: 2, daysOfWeek: [1, 3] },
        })
      ).toEqual(["1/3", "1/15", "1/17", "1/29", "1/31"]);
    });

    it("monthly on the 31st skips the short months", () => {
      expect(
        days({
          start: new Date(2024, 0, 31),
          end: new Date(2024, 6, 31),
          rule: { pattern: "monthly" },
        })
      ).toEqual(["1/31", "3/31", "5/31", "7/31"]);
    });

    it("monthly repeats on every day of the month listed", () => {
      expect(
        days({
          start: new Date(2024, 0, 1),
          end: new Date(2024, 1, 29),
          rule: { pattern: "monthly", daysOfMonth: [1, 15] },
        })
      ).toEqual(["1/1", "1/15", "2/1", "2/15"]);
    });

    it("yearly on February 29 repeats in leap years only", () => {
      expect(
        getRecurringDates({
          start: new Date(2024, 1, 29),
          end: new Date(2032, 11, 31),
          rule: { pattern: "yearly" },
        }).map((d) => d.getFullYear())
      ).toEqual([2024, 2028, 2032]);
    });

    it("keeps the last day when the start has a later clock time", () => {
      expect(
        days({
          start: new Date(2024, 0, 1, 18),
          end: new Date(2024, 0, 3),
          rule: { pattern: "daily" },
        })
      ).toEqual(["1/1", "1/2", "1/3"]);
    });

    it("monthly repeats on every weekday listed", () => {
      expect(
        days({
          start: new Date(2026, 0, 5),
          end: new Date(2026, 1, 10),
          rule: { pattern: "monthly", daysOfWeek: [1] },
        })
      ).toEqual(["1/5", "1/12", "1/19", "1/26", "2/2", "2/9"]);
    });

    it("yearly stays in the month of the start, unless months are listed", () => {
      const options: RecurringDateOptions = {
        start: new Date(2026, 0, 15),
        end: new Date(2027, 11, 31),
        rule: { pattern: "yearly", daysOfMonth: [15] },
      };
      expect(days(options)).toEqual(["1/15", "1/15"]);
      options.rule.monthsOfYear = [0, 5];
      expect(days(options)).toEqual(["1/15", "6/15", "1/15", "6/15"]);
    });

    it.each([new Date(2026, 2, 1, 2, 30), new Date(2026, 7, 30, 2, 30)])(
      "keeps the clock time after a daylight saving change (from %s)",
      (start) => {
        const dates = getRecurringDates({
          start,
          rule: { pattern: "daily", count: 60 },
        });
        const moved = dates.filter(
          (date) => date.getHours() !== 2 || date.getMinutes() !== 30
        );
        // 02:30 does not exist on the day of the change itself.
        expect(moved.length).toBeLessThanOrEqual(1);
      }
    );

    it("returns nothing for an invalid start or end", () => {
      const invalid = new Date("");
      const start = new Date(2026, 0, 1);
      const rule = { pattern: "daily" } as const;
      expect(getRecurringDates({ start: invalid, rule })).toEqual([]);
      expect(getRecurringDates({ start, end: invalid, rule })).toEqual([]);
      expect(isRecurringDate(start, { start: invalid, rule })).toBe(false);
    });

    it("isRecurringDate agrees with getRecurringDates", () => {
      const options: RecurringDateOptions = {
        start: new Date(2024, 0, 31, 18),
        end: new Date(2024, 11, 31),
        rule: { pattern: "monthly", interval: 2 },
      };
      const listed = days(options);
      for (let i = -5; i < 370; i++) {
        const date = new Date(2024, 0, 31 + i);
        expect(isRecurringDate(date, options)).toBe(
          listed.includes(`${date.getMonth() + 1}/${date.getDate()}`) &&
            date.getFullYear() === 2024
        );
      }
      const counted = { ...options, rule: { ...options.rule, count: 2 } };
      expect(isRecurringDate(new Date(2024, 2, 31), counted)).toBe(true);
      expect(isRecurringDate(new Date(2024, 4, 31), counted)).toBe(false);
    });
  });
});
