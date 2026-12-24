import {
  getLocaleConfig,
  getLocalizedMonthName,
  getLocalizedDayName,
  getISOWeekNumber,
  adjustDaysForWeekStart,
} from "../locale";

describe("Locale Utilities", () => {
  describe("getLocaleConfig", () => {
    it("should return default locale config", () => {
      const config = getLocaleConfig();
      expect(config.locale).toBe("en-US");
      expect(config.firstDayOfWeek).toBe(0);
    });

    it("should cache locale configs", () => {
      const config1 = getLocaleConfig("en-US");
      const config2 = getLocaleConfig("en-US");
      expect(config1).toBe(config2);
    });

    it("should detect RTL for Arabic", () => {
      const config = getLocaleConfig("ar-SA");
      expect(config.direction).toBe("rtl");
    });

    it.each([
      ["en", 0],
      ["en-GB", 1],
      ["en-CA", 0],
      ["pt-BR", 0],
      ["pt", 0],
      ["de-DE", 1],
      ["fr", 1],
      ["ja-JP", 0],
      ["he-IL", 0],
      ["ar-EG", 6],
      ["ar-SA", 0],
      ["zh-Hans-CN", 1],
      ["zh-Hant-TW", 0],
      ["dv-MV", 5],
      ["ta", 0],
      ["zh", 1],
      ["zh-Hant", 0],
      ["fi", 1],
      ["fil", 0],
      ["fa", 6],
      ["en-001", 1],
      ["es-419", 1],
      ["de-u-ca-gregory", 1],
      ["en-u-hc-h12", 0],
      ["ar-EG-u-nu-latn", 6],
    ])("starts the week of %s on day %i", (locale, firstDay) => {
      expect(getLocaleConfig(locale).firstDayOfWeek).toBe(firstDay);
    });
  });

  describe("getLocalizedMonthName", () => {
    it("should return localized month name", () => {
      const name = getLocalizedMonthName(0, "en-US");
      expect(name).toBeTruthy();
    });

    it("should return short month name", () => {
      const name = getLocalizedMonthName(0, "en-US", true);
      expect(name).toBeTruthy();
      expect(name.length).toBeLessThan(10);
    });
  });

  describe("getLocalizedDayName", () => {
    it("should return localized day name", () => {
      const name = getLocalizedDayName(0, "en-US");
      expect(name).toBeTruthy();
    });

    it("should return short day name", () => {
      const name = getLocalizedDayName(0, "en-US", true);
      expect(name).toBeTruthy();
      expect(name.length).toBeLessThan(10);
    });
  });

  describe("getISOWeekNumber", () => {
    it("should calculate ISO week number", () => {
      const weekNumber = getISOWeekNumber(new Date(2024, 0, 15));
      expect(weekNumber).toBeGreaterThan(0);
      expect(weekNumber).toBeLessThanOrEqual(53);
    });

    it("should handle year boundaries correctly", () => {
      const weekNumber = getISOWeekNumber(new Date(2024, 0, 1));
      expect(weekNumber).toBeGreaterThan(0);
    });
  });

  describe("adjustDaysForWeekStart", () => {
    it("should return days unchanged when firstDayOfWeek is 0", () => {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const adjusted = adjustDaysForWeekStart(days, 0);
      expect(adjusted).toEqual(days);
    });

    it("should reorder days when firstDayOfWeek is 1 (Monday)", () => {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const adjusted = adjustDaysForWeekStart(days, 1);
      expect(adjusted).toEqual([
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat",
        "Sun",
      ]);
    });

    it("should reorder days when firstDayOfWeek is 6 (Saturday)", () => {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const adjusted = adjustDaysForWeekStart(days, 6);
      expect(adjusted).toEqual([
        "Sat",
        "Sun",
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
      ]);
    });
  });

  it("getISOWeekNumber matches the calendar in every time zone", () => {
    expect(getISOWeekNumber(new Date(2026, 0, 1))).toBe(1);
    expect(getISOWeekNumber(new Date(2026, 6, 15))).toBe(29);
    expect(getISOWeekNumber(new Date(2026, 11, 28))).toBe(53);
    expect(getISOWeekNumber(new Date(2027, 0, 3))).toBe(53);
    expect(getISOWeekNumber(new Date(2027, 0, 4))).toBe(1);
  });
});
