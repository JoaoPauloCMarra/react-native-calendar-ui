import {
  adjustDaysForWeekStart,
  addDays,
  addMonths,
  addYears,
  COLORS,
  DARK_THEME,
  DATE_PRESETS,
  DAYS,
  DEFAULT_LOCALE,
  exportToICS,
  exportToJSON,
  formatDate,
  getCalendarDays,
  getCalendarMonths,
  getDateRange,
  getDaysBetween,
  getEventsForDate,
  getFirstDayOfWeek,
  getISOWeekNumber,
  getLocaleConfig,
  getLocalizedDayName,
  getLocalizedMonthName,
  getPresetValue,
  getRecurringDates,
  getTheme,
  getWeekNumber,
  groupEventsByDate,
  hasEvents,
  importFromJSON,
  isDateAfter,
  isDateBefore,
  isDateBetween,
  isLeapYear,
  isRecurringDate,
  isSameDate,
  isValidDate,
  isWeekend,
  LIGHT_THEME,
  MONTHS,
  normalizeDate,
  packageVersion,
  sortEvents,
  toDateString,
} from "react-native-calendar-ui";

const date = (year: number, month: number, day: number, hour = 0) =>
  new Date(year, month - 1, day, hour);
const text = (dates: Date[]) => dates.map(toDateString).join(" ");
const same = (actual: unknown, expected: unknown) =>
  JSON.stringify(actual) === JSON.stringify(expected);

const events = [
  { id: "b", date: date(2026, 2, 3), label: "Lunch, drinks" },
  { id: "a", date: date(2026, 2, 1), label: "São Paulo" },
];

/** Every exported utility and constant, run by the JS engine of the device. */
export const CHECKS: Record<string, () => boolean> = {
  toDateString: () =>
    toDateString(date(2026, 2, 1)) === "2026-02-01" &&
    toDateString(date(2026, 2, 1, 23)) === "2026-02-01",
  addDays: () => toDateString(addDays(date(2026, 2, 28), 1)) === "2026-03-01",
  addMonths: () =>
    toDateString(addMonths(date(2026, 1, 31), 1)) === "2026-02-28",
  addYears: () => toDateString(addYears(date(2024, 2, 29), 1)) === "2025-02-28",
  isWeekend: () =>
    isWeekend(date(2026, 2, 1)) && !isWeekend(date(2026, 2, 2)),
  isLeapYear: () => isLeapYear(2024) && !isLeapYear(2100),
  getFirstDayOfWeek: () =>
    toDateString(getFirstDayOfWeek(date(2026, 2, 4))) === "2026-02-01",
  getWeekNumber: () => getWeekNumber(2026, 6, 15) === 29,
  getISOWeekNumber: () =>
    getISOWeekNumber(date(2026, 7, 15)) === 29 &&
    getISOWeekNumber(date(2027, 1, 3)) === 53,
  isSameDate: () => isSameDate(date(2026, 2, 1), date(2026, 2, 1, 20)),
  "isDateBefore, isDateAfter": () =>
    isDateBefore(date(2026, 2, 1), date(2026, 2, 2)) &&
    isDateAfter(date(2026, 2, 2), date(2026, 2, 1)),
  isDateBetween: () =>
    isDateBetween(date(2026, 2, 2), date(2026, 2, 1), date(2026, 2, 3)),
  normalizeDate: () => normalizeDate(date(2026, 2, 1, 20)).getHours() === 0,
  isValidDate: () => isValidDate(new Date()) && !isValidDate(new Date("x")),
  getCalendarDays: () => {
    const days = getCalendarDays(2026, 1, 1);
    return days.length === 42 && days[0].date === 26 && days[6].date === 1;
  },
  getCalendarMonths: () => getCalendarMonths(2026, 11, 2)[1][5].year === 2027,
  getDaysBetween: () => getDaysBetween(date(2026, 1, 1), date(2027, 1, 1)) === 365,
  getDateRange: () =>
    text(getDateRange(date(2026, 1, 31, 18), date(2026, 2, 2, 9))) ===
    "2026-01-31 2026-02-01 2026-02-02",
  formatDate: () =>
    formatDate(date(2026, 12, 25)) === "12/25/2026" &&
    formatDate(date(2026, 12, 25), { month: "long" }, "fr-FR") === "décembre",
  "getEventsForDate, hasEvents": () =>
    getEventsForDate(events, date(2026, 2, 1, 9))[0].id === "a" &&
    !hasEvents(events, date(2026, 2, 2)),
  "groupEventsByDate, sortEvents": () =>
    groupEventsByDate(events).size === 2 && sortEvents(events)[0].id === "a",
  getLocaleConfig: () =>
    getLocaleConfig("ar-EG").direction === "rtl" &&
    getLocaleConfig("de-DE").firstDayOfWeek === 1 &&
    DEFAULT_LOCALE.firstDayOfWeek === 0,
  "getLocalizedMonthName, getLocalizedDayName": () =>
    getLocalizedMonthName(2, "de-DE") === "März" &&
    getLocalizedDayName(0, "pt-BR") === "domingo",
  adjustDaysForWeekStart: () => adjustDaysForWeekStart([...DAYS], 1)[0] === "Monday",
  getRecurringDates: () =>
    text(
      getRecurringDates({
        start: date(2026, 1, 31),
        end: date(2026, 5, 31),
        rule: { pattern: "monthly" },
      })
    ) === "2026-01-31 2026-03-31 2026-05-31",
  isRecurringDate: () =>
    isRecurringDate(date(2026, 2, 4), {
      start: date(2026, 2, 2),
      rule: { pattern: "weekly", daysOfWeek: [1, 3] },
    }),
  "getTheme, LIGHT_THEME, DARK_THEME": () =>
    same(getTheme("dark"), DARK_THEME) &&
    getTheme("light", { text: "red" }).background === LIGHT_THEME.background,
  exportToICS: () => {
    const ics = exportToICS(events, { title: "Trips" });
    return [
      "X-WR-CALNAME:Trips",
      "DTSTART;VALUE=DATE:20260201",
      "DTEND;VALUE=DATE:20260202",
      "SUMMARY:Lunch\\, drinks",
    ].every((line) => ics.includes(`${line}\r\n`));
  },
  "exportToJSON, importFromJSON": () =>
    same(importFromJSON(exportToJSON(events)), events),
  "DATE_PRESETS, getPresetValue": () =>
    Object.keys(DATE_PRESETS).every((key) => {
      const range = getPresetValue(key);
      return range !== null && range.start <= range.end;
    }) && getPresetValue("unknown") === null,
  "DAYS, MONTHS, COLORS": () =>
    DAYS.length === 7 && MONTHS.length === 12 && COLORS.background === "#FFFFFF",
  packageVersion: () => /^\d+\.\d+\.\d+/.test(packageVersion),
};
