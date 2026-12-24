import { act, renderHook } from "@testing-library/react";
import { useFocusManagement } from "../use-accessibility";
import { useCalendar } from "../use-calendar";
import { useCalendarDateTime } from "../use-calendar-datetime";
import { useCalendarEnhanced } from "../use-calendar-enhanced";
import { useCalendarMulti } from "../use-calendar-multi";
import { useCalendarRange } from "../use-calendar-range";

// Issue #2: the day a user taps must survive the trip to a database in every time zone.
describe("local date strings", () => {
  const feb1 = new Date(2026, 1, 1);
  const feb3 = new Date(2026, 1, 3);

  it("useCalendar reports the tapped day", () => {
    const onDateSelect = jest.fn();
    const { result } = renderHook(() => useCalendar({ onDateSelect }));
    act(() => result.current.selectDate(feb1));
    expect(onDateSelect).toHaveBeenLastCalledWith(feb1, "2026-02-01");
  });

  it("useCalendar reports today late in the evening", () => {
    jest.useFakeTimers({ now: new Date(2026, 1, 1, 23, 30) });
    const onDateSelect = jest.fn();
    const { result } = renderHook(() => useCalendar({ onDateSelect }));
    act(() => result.current.goToToday());
    expect(onDateSelect).toHaveBeenLastCalledWith(
      expect.any(Date),
      "2026-02-01"
    );
    jest.useRealTimers();
  });

  it("useCalendarEnhanced reports the tapped day", () => {
    const onDateSelect = jest.fn();
    const { result } = renderHook(() => useCalendarEnhanced({ onDateSelect }));
    act(() => result.current.selectDate(feb1));
    expect(onDateSelect).toHaveBeenLastCalledWith(feb1, "2026-02-01");
  });

  it("useCalendarRange reports both ends", () => {
    const onRangeSelect = jest.fn();
    const { result } = renderHook(() => useCalendarRange({ onRangeSelect }));
    act(() => result.current.selectDate(feb3));
    act(() => result.current.selectDate(feb1));
    expect(onRangeSelect).toHaveBeenLastCalledWith(
      { start: feb1, end: feb3 },
      { start: "2026-02-01", end: "2026-02-03" }
    );
    act(() => result.current.setRange({ start: feb1, end: feb1 }));
    expect(onRangeSelect).toHaveBeenLastCalledWith(
      { start: feb1, end: feb1 },
      { start: "2026-02-01", end: "2026-02-01" }
    );
  });

  it("useCalendarMulti reports every day", () => {
    const onDatesSelect = jest.fn();
    const { result } = renderHook(() => useCalendarMulti({ onDatesSelect }));
    act(() => result.current.toggleDate(feb1));
    act(() => result.current.toggleDate(feb3));
    expect(onDatesSelect).toHaveBeenLastCalledWith(
      [feb1, feb3],
      ["2026-02-01", "2026-02-03"]
    );
    act(() => result.current.clearDates());
    expect(onDatesSelect).toHaveBeenLastCalledWith([], []);
  });

  it("useCalendarDateTime reports the day next to the time", () => {
    const onDateTimeChange = jest.fn();
    const { result } = renderHook(() =>
      useCalendarDateTime({ onDateTimeChange })
    );
    act(() => result.current.selectDate(feb1));
    expect(onDateTimeChange).toHaveBeenLastCalledWith(feb1, "2026-02-01");
    act(() => result.current.selectTime(23, 30));
    expect(onDateTimeChange).toHaveBeenLastCalledWith(
      new Date(2026, 1, 1, 23, 30),
      "2026-02-01"
    );
    act(() => result.current.setDateTime(new Date(2026, 1, 3, 0, 15)));
    expect(onDateTimeChange).toHaveBeenLastCalledWith(
      new Date(2026, 1, 3, 0, 15),
      "2026-02-03"
    );
  });

  it("useFocusManagement reports the focused day", () => {
    const onFocusChange = jest.fn();
    const { result } = renderHook(() =>
      useFocusManagement({ initialFocusedDate: feb1, onFocusChange })
    );
    act(() => result.current.moveFocusLeft());
    expect(onFocusChange).toHaveBeenLastCalledWith(
      new Date(2026, 0, 31),
      "2026-01-31"
    );
  });
});
