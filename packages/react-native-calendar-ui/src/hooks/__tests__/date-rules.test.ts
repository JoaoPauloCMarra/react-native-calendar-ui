import { act, renderHook } from "@testing-library/react";
import { DATE_PRESETS } from "../../utils/presets";
import { useCalendar } from "../use-calendar";
import { useCalendarEnhanced } from "../use-calendar-enhanced";
import { useCalendarMulti } from "../use-calendar-multi";
import { useCalendarRange } from "../use-calendar-range";

const NOW = new Date(2026, 5, 15, 14, 45);
const today = new Date(2026, 5, 15);
const day = (d: number) => new Date(2026, 5, d);

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
});
afterEach(() => {
  jest.useRealTimers();
});

describe("goToToday when today is not allowed", () => {
  it("useCalendar shows the month but selects nothing", () => {
    const onDateSelect = jest.fn();
    const { result } = renderHook(() =>
      useCalendar({
        initialYear: 2025,
        initialMonth: 0,
        onDateSelect,
        isDateDisabled: () => true,
      })
    );
    act(() => result.current.goToToday());
    expect(result.current.year).toBe(2026);
    expect(result.current.month).toBe(5);
    expect(result.current.selectedDate).toBeNull();
    expect(onDateSelect).not.toHaveBeenCalled();
    act(() => result.current.selectDate(day(3)));
    expect(result.current.selectedDate).toBeNull();
  });

  it.each([
    ["useCalendar", useCalendar],
    ["useCalendarEnhanced", useCalendarEnhanced],
  ])("%s gives isDateDisabled the same midnight as the day cells", (_, useHook) => {
    const { result, rerender } = renderHook(
      ({ isDateDisabled }) => useHook({ isDateDisabled }),
      { initialProps: { isDateDisabled: (date: Date) => date < new Date() } }
    );
    act(() => result.current.goToToday());
    expect(result.current.selectedDate).toBeNull();
    rerender({ isDateDisabled: (date: Date) => date > today });
    act(() => result.current.goToToday());
    expect(result.current.selectedDate).toEqual(NOW);
  });

  it("accepts any truthy result of isDateDisabled", () => {
    const isDateDisabled = ((date: Date) =>
      [10].find((d) => d === date.getDate())) as unknown as (
      date: Date
    ) => boolean;
    const { result } = renderHook(() => useCalendarEnhanced({ isDateDisabled }));
    expect(result.current.isDateDisabled(day(10))).toBe(true);
    expect(result.current.isDateDisabled(day(11))).toBe(false);
  });

  it("useCalendarEnhanced shows the month but selects nothing", () => {
    const onDateSelect = jest.fn();
    const { result } = renderHook(() =>
      useCalendarEnhanced({ maxDate: day(14), onDateSelect })
    );
    act(() => result.current.goToToday());
    expect(result.current.month).toBe(5);
    expect(result.current.selectedDate).toBeNull();
    expect(onDateSelect).not.toHaveBeenCalled();
  });
});

describe("limits given with a clock time", () => {
  it("range: today is allowed when minDate is now", () => {
    const { result } = renderHook(() => useCalendarRange({ minDate: NOW }));
    act(() => result.current.selectDate(today));
    expect(result.current.isTempStart(today)).toBe(true);
  });

  it("multi: today is allowed when minDate is now", () => {
    const { result } = renderHook(() => useCalendarMulti({ minDate: NOW }));
    act(() => result.current.toggleDate(today));
    expect(result.current.isDateSelected(today)).toBe(true);
  });

  it("still rejects the days outside", () => {
    const { result } = renderHook(() =>
      useCalendarMulti({ minDate: NOW, maxDate: day(20) })
    );
    act(() => result.current.toggleDate(day(14)));
    act(() => result.current.toggleDate(day(21)));
    expect(result.current.selectedDates).toEqual([]);
  });
});

describe("range", () => {
  it("highlights the first day of a preset", () => {
    const { result } = renderHook(() => useCalendarRange());
    act(() => result.current.setRange(DATE_PRESETS.last7days.getValue()));
    expect(result.current.isDateInRange(day(8))).toBe(false);
    expect(result.current.isDateInRange(day(9))).toBe(true);
    expect(result.current.isDateInRange(day(15))).toBe(true);
    expect(result.current.isDateInRange(day(16))).toBe(false);
  });

  it("counts whole days across a daylight saving change", () => {
    // Every week of the year, so each zone's 25-hour day is inside one of them.
    for (let week = 0; week < 52; week++) {
      const start = new Date(2026, 0, 1 + week * 7);
      const end = new Date(2026, 0, 8 + week * 7);
      const { result, unmount } = renderHook(() =>
        useCalendarRange({ minRangeDuration: 7, maxRangeDuration: 7 })
      );
      act(() => result.current.selectDate(start));
      act(() => result.current.selectDate(end));
      expect(result.current.selectedRange).toEqual({ start, end });
      unmount();
    }
  });
});

describe("limits that forbid nothing", () => {
  it.each([
    ["an invalid date", new Date("")],
    ["the last moment of the year 9999", new Date("9999-12-31T23:59:59.999Z")],
  ])("maxDate is %s", (_, maxDate) => {
    const { result } = renderHook(() => useCalendarEnhanced({ maxDate }));
    expect(result.current.isDateDisabled(today)).toBe(false);
  });

  it("minDate is an invalid date", () => {
    const { result } = renderHook(() =>
      useCalendarEnhanced({ minDate: new Date("") })
    );
    expect(result.current.isDateDisabled(today)).toBe(false);
  });
});

describe("useCalendarEnhanced first weekday", () => {
  it.each([0, 1, 6])("starts every week on weekday %i", (firstDayOfWeek) => {
    for (let month = 0; month < 12; month++) {
      const { result, unmount } = renderHook(() =>
        useCalendarEnhanced({
          initialYear: 2026,
          initialMonth: month,
          firstDayOfWeek,
        })
      );
      const dates = result.current.days.map(
        (d) => new Date(d.year, d.month, d.date)
      );
      expect(dates).toHaveLength(42);
      dates.forEach((date, i) => {
        expect(date.getDay()).toBe((firstDayOfWeek + i) % 7);
      });
      expect(dates).toContainEqual(new Date(2026, month, 1));
      expect(dates).toContainEqual(new Date(2026, month + 1, 0));
      unmount();
    }
  });

  it("keeps Sunday with a locale, so Sunday-first weekday names still fit", () => {
    const { result } = renderHook(() =>
      useCalendarEnhanced({ locale: { firstDayOfWeek: 1 } })
    );
    const first = result.current.days[0];
    expect(new Date(first.year, first.month, first.date).getDay()).toBe(0);
  });
});
