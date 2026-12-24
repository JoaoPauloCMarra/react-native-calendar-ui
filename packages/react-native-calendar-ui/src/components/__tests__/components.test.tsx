/// <reference lib="dom" />
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Calendar } from "../calendar";
import { CalendarDay } from "../calendar-day";
import { CalendarGrid } from "../calendar-grid";
import { CalendarHeader } from "../calendar-header";
import { DateRangePresets } from "../date-range-presets";
import { EventMarkers } from "../event-markers";
import { MonthPicker } from "../month-picker";
import { TimePicker } from "../time-picker";
import { YearPicker } from "../year-picker";
import { DARK_THEME } from "../../types/theme";
import { getCalendarDays } from "../../utils/calendar-grid";

const button = (name: string) => screen.getByRole("button", { name });
const isSelected = (name: string) =>
  button(name).getAttribute("aria-pressed") === "true";
const isDisabled = (name: string) =>
  button(name).getAttribute("aria-disabled") === "true";
const color = (element: Element) => getComputedStyle(element).color;
const background = (element: Element) =>
  getComputedStyle(element).backgroundColor;

const february = { initialYear: 2026, initialMonth: 1 };

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 1, 10, 14, 45) });
});
afterEach(() => {
  jest.useRealTimers();
});

describe("Calendar", () => {
  it("reports the tapped day as a local date string", () => {
    const onDateSelect = jest.fn();
    render(<Calendar {...february} onDateSelect={onDateSelect} />);
    fireEvent.click(button("Sunday, February 1, 2026"));
    expect(onDateSelect).toHaveBeenCalledWith(
      new Date(2026, 1, 1),
      "2026-02-01"
    );
    expect(isSelected("Sunday, February 1, 2026")).toBe(true);
    expect(isSelected("Monday, February 2, 2026")).toBe(false);
  });

  it("changes month in both directions over a year end", () => {
    render(<Calendar initialYear={2026} initialMonth={11} />);
    screen.getByRole("heading", { name: "December 2026" });
    fireEvent.click(button("Next month"));
    screen.getByRole("heading", { name: "January 2027" });
    fireEvent.click(button("Previous month"));
    screen.getByRole("heading", { name: "December 2026" });
  });

  it("Today selects today", () => {
    const onDateSelect = jest.fn();
    render(
      <Calendar initialYear={2020} initialMonth={0} onDateSelect={onDateSelect} />
    );
    fireEvent.click(button("Today"));
    screen.getByRole("heading", { name: "February 2026" });
    expect(isSelected("Tuesday, February 10, 2026, today")).toBe(true);
    expect(onDateSelect).toHaveBeenCalledWith(expect.any(Date), "2026-02-10");
  });

  it.each([
    ["maxDate", { maxDate: new Date(2026, 1, 9) }],
    ["minDate", { minDate: new Date(2026, 1, 11) }],
    ["disabledDates", { disabledDates: [new Date(2026, 1, 10)] }],
    ["disabledDaysOfWeek", { disabledDaysOfWeek: [2] }],
    ["isDateDisabled", { isDateDisabled: (d: Date) => d.getDate() === 10 }],
    [
      "disabledDateRanges",
      { disabledDateRanges: [{ start: "2026-02-09", end: "2026-02-11" }] },
    ],
  ])("Today does not select a day forbidden by %s", (_, rules) => {
    const onDateSelect = jest.fn();
    render(<Calendar {...february} {...rules} onDateSelect={onDateSelect} />);
    expect(isDisabled("Tuesday, February 10, 2026, today")).toBe(true);
    fireEvent.click(button("Today"));
    fireEvent.click(button("Tuesday, February 10, 2026, today"));
    expect(onDateSelect).not.toHaveBeenCalled();
    expect(isSelected("Tuesday, February 10, 2026, today")).toBe(false);
  });

  it("reads YYYY-MM-DD limits as local days", () => {
    render(
      <Calendar
        {...february}
        minDate="2026-02-05"
        maxDate="2026-02-20"
        disabledDates={["2026-02-14"]}
      />
    );
    expect(isDisabled("Wednesday, February 4, 2026")).toBe(true);
    expect(isDisabled("Thursday, February 5, 2026")).toBe(false);
    expect(isDisabled("Saturday, February 14, 2026")).toBe(true);
    expect(isDisabled("Friday, February 13, 2026")).toBe(false);
    expect(isDisabled("Friday, February 20, 2026")).toBe(false);
    expect(isDisabled("Saturday, February 21, 2026")).toBe(true);
  });

  it("allows today when minDate is the current time", () => {
    render(<Calendar {...february} minDate={new Date()} />);
    expect(isDisabled("Tuesday, February 10, 2026, today")).toBe(false);
    expect(isDisabled("Monday, February 9, 2026")).toBe(true);
  });

  it("uses the translated names, also for screen readers", () => {
    const months = Array.from({ length: 12 }, (_, i) => `mês ${i + 1}`);
    render(
      <Calendar
        {...february}
        monthNames={months}
        dayLabels={["D", "S", "T", "Q", "Q", "S", "S"]}
        todayLabel="Hoje"
      />
    );
    screen.getByRole("heading", { name: "mês 2 2026" });
    screen.getByRole("button", { name: "1 mês 2 2026" });
    screen.getByRole("button", { name: "Hoje" });
    expect(screen.getAllByText("S")).toHaveLength(3);
  });

  it("applies every color, so a dark calendar is readable", () => {
    render(
      <Calendar
        {...february}
        colors={{
          background: "rgb(0, 0, 0)",
          text: "rgb(250, 250, 250)",
          weekend: "rgb(255, 100, 100)",
          otherMonth: "rgb(120, 120, 120)",
          today: "rgb(10, 20, 30)",
          todayText: "rgb(30, 60, 90)",
        }}
      />
    );
    const text = (name: string) => color(button(name).querySelector("[dir]")!);
    expect(text("Wednesday, February 4, 2026")).toBe("rgb(250, 250, 250)");
    expect(text("Sunday, February 1, 2026")).toBe("rgb(255, 100, 100)");
    expect(text("Monday, March 2, 2026")).toBe("rgb(120, 120, 120)");
    expect(text("Tuesday, February 10, 2026, today")).toBe("rgb(30, 60, 90)");
    expect(background(button("Today"))).toBe("rgb(10, 20, 30)");
  });

  it("hides the optional parts", () => {
    render(
      <Calendar {...february} showTodayButton={false} showDayLabels={false} />
    );
    expect(screen.queryByRole("button", { name: "Today" })).toBeNull();
    expect(screen.queryByText("Sun")).toBeNull();
  });
});

describe("CalendarHeader", () => {
  it("calls the month callbacks", () => {
    const onPreviousMonth = jest.fn();
    const onNextMonth = jest.fn();
    render(
      <CalendarHeader
        year={2026}
        month={1}
        onPreviousMonth={onPreviousMonth}
        onNextMonth={onNextMonth}
      />
    );
    fireEvent.click(button("Previous month"));
    fireEvent.click(button("Next month"));
    expect(onPreviousMonth).toHaveBeenCalledTimes(1);
    expect(onNextMonth).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Today" })).toBeNull();
  });
});

describe("CalendarGrid", () => {
  const renderGrid = (props = {}) =>
    render(
      <CalendarGrid
        days={getCalendarDays(2026, 1)}
        selectedDate={null}
        onDateSelect={() => {}}
        isToday={() => false}
        isDateSelected={() => false}
        {...props}
      />
    );

  it("shows six weeks and the weekday names", () => {
    renderGrid();
    expect(screen.getAllByRole("button")).toHaveLength(42);
    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach((label) =>
      screen.getByText(label)
    );
  });

  it("orders the weekday names like the days", () => {
    const { container } = renderGrid({ days: getCalendarDays(2026, 1, 1) });
    expect(container.textContent).toMatch(/^MonTueWedThuFriSatSun26272829/);
  });

  it("marks only the days with events, also for screen readers", () => {
    renderGrid({ markedDates: [new Date(2026, 1, 5, 23, 30).getTime()] });
    const dots = (name: string) =>
      button(name).firstElementChild!.childElementCount - 1;
    expect(dots("Thursday, February 5, 2026, has events")).toBe(1);
    expect(dots("Friday, February 6, 2026")).toBe(0);
  });
});

describe("CalendarDay", () => {
  const day = getCalendarDays(2026, 1)[0];

  it("reports the day and takes a custom label", () => {
    const onPress = jest.fn();
    render(
      <CalendarDay
        day={day}
        isSelected
        isToday={false}
        onPress={onPress}
        accessibilityLabel="First day"
      />
    );
    fireEvent.click(button("First day"));
    expect(onPress).toHaveBeenCalledWith(new Date(2026, 1, 1), "2026-02-01");
  });

  it("applies eventIndicatorStyle", () => {
    render(
      <CalendarDay
        day={day}
        isSelected={false}
        isToday
        hasEvent
        onPress={() => {}}
        eventIndicatorStyle={{ backgroundColor: "rgb(1, 2, 3)" }}
      />
    );
    const name = "Sunday, February 1, 2026, today, has events";
    const dot = button(name).firstElementChild!.lastElementChild!;
    expect(background(dot)).toBe("rgb(1, 2, 3)");
  });

  it("ignores taps when disabled", () => {
    const onPress = jest.fn();
    render(
      <CalendarDay
        day={day}
        isSelected={false}
        isToday={false}
        isDisabled
        hasEvent
        onPress={onPress}
      />
    );
    fireEvent.click(button("Sunday, February 1, 2026, has events"));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("MonthPicker and YearPicker", () => {
  it("MonthPicker highlights and reports the month without a theme", () => {
    const onMonthSelect = jest.fn();
    render(
      <MonthPicker
        currentMonth={1}
        currentYear={2026}
        onMonthSelect={onMonthSelect}
      />
    );
    expect(isSelected("Month Feb")).toBe(true);
    expect(background(button("Month Feb"))).toBe("rgb(0, 122, 255)");
    expect(color(within(button("Month Feb")).getByText("Feb"))).toBe(
      "rgb(255, 255, 255)"
    );
    fireEvent.click(button("Month Dec"));
    expect(onMonthSelect).toHaveBeenCalledWith(11);
  });

  it("YearPicker highlights and reports the year, and respects its limits", () => {
    const onYearSelect = jest.fn();
    render(
      <YearPicker
        currentYear={2026}
        minYear={2024}
        maxYear={2027}
        onYearSelect={onYearSelect}
        theme={DARK_THEME}
      />
    );
    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect(isSelected("Year 2026")).toBe(true);
    expect(background(button("Year 2026"))).toBe("rgb(10, 132, 255)");
    fireEvent.click(button("Year 2024"));
    expect(onYearSelect).toHaveBeenCalledWith(2024);
  });
});

describe("TimePicker", () => {
  it("24h: reports hours, minutes and seconds", () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        value={{ hours: 9, minutes: 0 }}
        onChange={onChange}
        minuteInterval={15}
        showSeconds
      />
    );
    expect(isSelected("Hour 9")).toBe(true);
    fireEvent.click(button("Hour 23"));
    fireEvent.click(button("Minute 45"));
    fireEvent.click(button("Second 30"));
    expect(onChange.mock.calls).toEqual([
      [23, 0, 0],
      [23, 45, 0],
      [23, 45, 30],
    ]);
    expect(background(button("Hour 23"))).toBe("rgb(0, 122, 255)");
  });

  it("12h: AM and PM select themselves", () => {
    const onChange = jest.fn();
    render(
      <TimePicker
        value={{ hours: 0, minutes: 30 }}
        onChange={onChange}
        timeFormat="12h"
      />
    );
    expect(isSelected("Hour 12")).toBe(true);
    fireEvent.click(button("AM"));
    expect(onChange).toHaveBeenLastCalledWith(0, 30, undefined);
    expect(isSelected("AM")).toBe(true);
    fireEvent.click(button("PM"));
    expect(onChange).toHaveBeenLastCalledWith(12, 30, undefined);
    fireEvent.click(button("Hour 1"));
    expect(onChange).toHaveBeenLastCalledWith(13, 30, undefined);
    fireEvent.click(button("PM"));
    expect(onChange).toHaveBeenLastCalledWith(13, 30, undefined);
    fireEvent.click(button("AM"));
    expect(onChange).toHaveBeenLastCalledWith(1, 30, undefined);
  });

  it("renders with the time of an invalid date", () => {
    render(
      <TimePicker value={{ hours: NaN, minutes: NaN }} onChange={() => {}} />
    );
    expect(isSelected("Hour 9")).toBe(false);
  });

  it("offers every step of the hour", () => {
    render(<TimePicker onChange={() => {}} minuteInterval={7} />);
    button("Minute 56");
  });

  it("follows a value that changes outside", () => {
    const { rerender } = render(
      <TimePicker value={{ hours: 9, minutes: 0 }} onChange={() => {}} />
    );
    fireEvent.click(button("Hour 10"));
    rerender(
      <TimePicker value={{ hours: 9, minutes: 0 }} onChange={() => {}} />
    );
    expect(isSelected("Hour 10")).toBe(true);
    rerender(
      <TimePicker value={{ hours: 0, minutes: 0 }} onChange={() => {}} />
    );
    expect(isSelected("Hour 0")).toBe(true);
  });
});

describe("EventMarkers", () => {
  it("shows a dot per event, and one more for the rest", () => {
    const events = Array.from({ length: 5 }, (_, i) => ({
      date: new Date(2026, 1, 1),
      color: `rgb(${i}, 0, 0)`,
    }));
    const { container } = render(
      <EventMarkers events={events} style={{ maxVisible: 2, size: 5 }} />
    );
    const dots = container.firstElementChild!.children;
    expect(dots).toHaveLength(3);
    expect(background(dots[1])).toBe("rgb(1, 0, 0)");
  });
});

describe("DateRangePresets", () => {
  it("reports the range with local date strings", () => {
    const onPresetSelect = jest.fn();
    render(
      <DateRangePresets
        presets={["last7days", "unknown"]}
        onPresetSelect={onPresetSelect}
      />
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(button("Last 7 Days"));
    expect(onPresetSelect).toHaveBeenCalledWith(
      { start: expect.any(Date), end: expect.any(Date) },
      { start: "2026-02-04", end: "2026-02-10" }
    );
  });
});
