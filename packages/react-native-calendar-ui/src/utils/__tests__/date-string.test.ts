import { toDate, toDateString } from "../date-string";

describe("toDateString", () => {
  it("returns the local calendar day", () => {
    expect(toDateString(new Date(2026, 1, 1))).toBe("2026-02-01");
    expect(toDateString(new Date(2026, 1, 1, 23, 59, 59))).toBe("2026-02-01");
    expect(toDateString(new Date(2026, 11, 31))).toBe("2026-12-31");
  });

  it("pads short years", () => {
    const date = new Date(2026, 0, 5);
    date.setFullYear(987);
    expect(toDateString(date)).toBe("0987-01-05");
  });

  it("names every day of a year once, daylight saving changes included", () => {
    const days = Array.from({ length: 365 }, (_, i) =>
      toDateString(new Date(2026, 0, 1 + i))
    );
    expect(new Set(days).size).toBe(365);
    expect(days[0]).toBe("2026-01-01");
    expect(days[364]).toBe("2026-12-31");
  });
});

describe("toDate", () => {
  it("reads a date-only string as a local day", () => {
    expect(toDate("2026-02-01")).toEqual(new Date(2026, 1, 1));
  });

  it("round-trips with toDateString", () => {
    expect(toDateString(toDate("2026-03-29"))).toBe("2026-03-29");
  });

  it("keeps timestamps, dates and full ISO strings as they are", () => {
    const date = new Date(2026, 1, 1, 10, 30);
    expect(toDate(date)).toEqual(date);
    expect(toDate(date.getTime())).toEqual(date);
    expect(toDate(date.toISOString())).toEqual(date);
  });
});
