# react-native-calendar-ui

[![npm version](https://img.shields.io/npm/v/react-native-calendar-ui.svg)](https://www.npmjs.com/package/react-native-calendar-ui)
[![CI](https://github.com/JoaoPauloCMarra/react-native-calendar-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/JoaoPauloCMarra/react-native-calendar-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Calendar components and hooks for React Native on iOS, Android and the web. Use the ready-made `Calendar`, or build your own look on top of the hooks. It is plain TypeScript: no native code, no config plugin, and no runtime dependencies.

**iPhone**

| Single date | Range | Several dates | Events |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-basic.png" width="180" alt="Single date on iPhone"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-range.png" width="180" alt="Range on iPhone"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-multi.png" width="180" alt="Several dates on iPhone"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-events.png" width="180" alt="Events on iPhone"> |

| Date and time | Month picker | Presets | Dark theme |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-time.png" width="180" alt="Date and time on iPhone"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-year.png" width="180" alt="Month picker on iPhone"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-presets.png" width="180" alt="Presets on iPhone"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/ios-events-dark.png" width="180" alt="Dark theme on iPhone"> |

**Android**

| Single date | Range | Several dates | Events |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-basic.png" width="180" alt="Single date on Android"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-range.png" width="180" alt="Range on Android"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-multi.png" width="180" alt="Several dates on Android"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-events.png" width="180" alt="Events on Android"> |

| Date and time | Month picker | Presets | Dark theme |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-time.png" width="180" alt="Date and time on Android"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-year.png" width="180" alt="Month picker on Android"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-presets.png" width="180" alt="Presets on Android"> | <img src="https://raw.githubusercontent.com/JoaoPauloCMarra/react-native-calendar-ui/main/docs/images/android-events-dark.png" width="180" alt="Dark theme on Android"> |

The screenshots come from the [example app](https://github.com/JoaoPauloCMarra/react-native-calendar-ui/tree/main/example).

## Install

```bash
npm install react-native-calendar-ui
```

It needs React Native 0.74 or newer and React 18 or newer, and works in Expo and in bare React Native apps.

The optional `Swipe` component also needs [react-native-gesture-handler](https://docs.swmansion.com/react-native-gesture-handler/), version 2.3 to 3. Nothing else in the package does.

## Quick start

```tsx
import { useState } from "react";
import { Text, View } from "react-native";
import { Calendar } from "react-native-calendar-ui";

export function BookingDate() {
  const [day, setDay] = useState("");

  return (
    <View>
      <Calendar
        minDate={new Date()}
        onDateSelect={(date, dateString) => setDay(dateString)}
      />
      <Text>Selected: {day}</Text>
    </View>
  );
}
```

## Dates and time zones

A calendar day has no time zone, but a JavaScript `Date` does. The dates you receive are in the time zone of the user's device, so `date.toISOString()` can show the day before or after.

Every selection callback therefore has a second argument with the day as `YYYY-MM-DD`. Store or send that one. `toDateString` does the same for any date.

```tsx
import { toDateString, useCalendarRange } from "react-native-calendar-ui";

export function useStay(save: (start: string, end: string) => void) {
  return useCalendarRange({
    onRangeSelect: (range, dateStrings) =>
      save(dateStrings.start, dateStrings.end),
  });
}

// Always "2026-02-01". In Oslo, toISOString() gives "2026-01-31T23:00:00.000Z".
export const day = toDateString(new Date(2026, 1, 1));
```

## Components

### Calendar

```tsx
import { Calendar, toDateString } from "react-native-calendar-ui";

export function TeamCalendar() {
  return (
    <Calendar
      initialSelectedDate={new Date()}
      onDateSelect={(date, dateString) => console.log(dateString)}
      onMonthChange={(year, month) => console.log(year, month)}
      disabledDaysOfWeek={[0, 6]}
      disabledDates={[new Date(2026, 11, 25)]}
      isDateDisabled={(date) => toDateString(date) === "2026-12-31"}
      markedDates={[new Date(2026, 11, 10).getTime()]}
      showEventIndicators
      colors={{ primary: "#6B46C1", selected: "#6B46C1" }}
    />
  );
}
```

| Prop | What it does |
|---|---|
| `initialYear`, `initialMonth`, `initialSelectedDate` | Where the calendar opens. Months go from 0 to 11 |
| `onDateSelect(date, dateString)` | A day was selected |
| `onMonthChange(year, month)` | The visible month changed |
| `minDate`, `maxDate`, `disabledDates`, `disabledDateRanges`, `disabledDaysOfWeek`, `isDateDisabled` | Days that cannot be selected, also with the Today button |
| `markedDates`, `showEventIndicators` | Dots under days. `markedDates` are timestamps |
| `dayLabels`, `monthNames`, `todayLabel` | Translated texts |
| `colors` | Any of the colors in `COLORS` |
| `showTodayButton`, `showDayLabels`, `separateHeader` | Parts to show or hide |
| `style`, `headerStyle`, `gridStyle`, `dayStyle`, `dayTextStyle` | Styles |

`Calendar` starts the week on Sunday. For another first day, use [`useCalendarEnhanced`](#locale-first-weekday-and-theme).

### Header, grid and day

`Calendar` is made of `CalendarHeader`, `CalendarGrid` and `CalendarDay`. Use them on their own with a hook:

```tsx
import { View } from "react-native";
import {
  CalendarGrid,
  CalendarHeader,
  useCalendar,
} from "react-native-calendar-ui";

export function HeaderBelow() {
  const calendar = useCalendar();

  return (
    <View>
      <CalendarGrid
        days={calendar.days}
        selectedDate={calendar.selectedDate}
        onDateSelect={calendar.selectDate}
        isToday={calendar.isToday}
        isDateSelected={calendar.isDateSelected}
      />
      <CalendarHeader
        year={calendar.year}
        month={calendar.month}
        onPreviousMonth={calendar.previousMonth}
        onNextMonth={calendar.nextMonth}
        onToday={calendar.goToToday}
      />
    </View>
  );
}
```

`CalendarDay` draws one day from the `days` array:

```tsx
import { CalendarDay, getCalendarDays } from "react-native-calendar-ui";

const [firstDay] = getCalendarDays(2026, 1);

export function FirstDay() {
  return (
    <CalendarDay
      day={firstDay}
      isSelected={false}
      isToday={false}
      onPress={(date, dateString) => console.log(dateString)}
    />
  );
}
```

### Month, year and time pickers

```tsx
import { useState } from "react";
import {
  Calendar,
  MonthPicker,
  TimePicker,
  YearPicker,
  useCalendarDateTime,
  useCalendarView,
} from "react-native-calendar-ui";

export function MonthAndYear() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(0);
  const { view, goToMonthView, goToYearView } = useCalendarView({
    initialView: "decade",
  });

  if (view === "decade") {
    return (
      <YearPicker
        currentYear={year}
        minYear={1950}
        maxYear={2050}
        onYearSelect={(selected) => {
          setYear(selected);
          goToYearView();
        }}
      />
    );
  }
  if (view === "year") {
    return (
      <MonthPicker
        currentYear={year}
        currentMonth={month}
        onMonthSelect={(selected) => {
          setMonth(selected);
          goToMonthView();
        }}
      />
    );
  }
  return <Calendar initialYear={year} initialMonth={month} />;
}

export function Appointment() {
  const { selectDate, selectedTime, selectTime } = useCalendarDateTime({
    onDateTimeChange: (dateTime, dateString) =>
      console.log(dateString, dateTime.getHours(), dateTime.getMinutes()),
  });

  return (
    <>
      <Calendar onDateSelect={selectDate} />
      <TimePicker
        value={selectedTime}
        onChange={selectTime}
        timeFormat="12h"
        minuteInterval={15}
      />
    </>
  );
}
```

### Range presets

```tsx
import { DateRangePresets, useCalendarRange } from "react-native-calendar-ui";

export function ReportRange() {
  const { setRange } = useCalendarRange();

  return (
    <DateRangePresets
      presets={["today", "last7days", "thisMonth", "lastMonth"]}
      onPresetSelect={setRange}
    />
  );
}
```

The presets are `today`, `yesterday`, `last7days`, `last30days`, `thisWeek`, `lastWeek`, `thisMonth`, `lastMonth` and `thisYear`. `getPresetValue(name)` gives the dates without the component.

## Your own design

Each hook gives you the days to draw and the functions to change them. The look is yours.

```tsx
import { Pressable, StyleSheet, Text, View } from "react-native";
import { DAYS, MONTHS, useCalendar } from "react-native-calendar-ui";

export function MyCalendar() {
  const calendar = useCalendar({
    onDateSelect: (date, dateString) => console.log(dateString),
  });

  return (
    <View>
      <View style={styles.row}>
        <Text onPress={calendar.previousMonth}>←</Text>
        <Text>
          {MONTHS[calendar.month]} {calendar.year}
        </Text>
        <Text onPress={calendar.nextMonth}>→</Text>
      </View>
      <View style={styles.grid}>
        {DAYS.map((name) => (
          <Text key={name} style={styles.cell}>
            {name.slice(0, 3)}
          </Text>
        ))}
        {calendar.days.map((day) => {
          const date = new Date(day.year, day.month, day.date);
          return (
            <Pressable
              key={day.timestamp}
              onPress={() => calendar.selectDate(date)}
              accessibilityRole="button"
              accessibilityLabel={date.toLocaleDateString()}
              style={[
                styles.cell,
                calendar.isDateSelected(date) && styles.selected,
              ]}
            >
              <Text style={!day.isCurrentMonth && styles.outside}>
                {day.date}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: "14.28%", height: 44, alignItems: "center" },
  selected: { backgroundColor: "#C7D2FE" },
  outside: { color: "#6B7280" },
});
```

| Hook | Use it for |
|---|---|
| `useCalendar` | One selected day |
| `useCalendarRange` | A start and an end, with `minDate`, `maxDate`, `minRangeDuration` and `maxRangeDuration` in nights |
| `useCalendarMulti` | Several separate days, with `maxSelections` |
| `useCalendarDateTime` | A day and a time |
| `useCalendarEnhanced` | One day with a locale, first weekday, theme and disabled dates |
| `useCalendarView` | Switching between day, month, year and decade views |
| `useInfiniteCalendar` | A list of months that grows while you scroll |
| `useCalendarAnimation` | A slide, fade or scale between months |
| `useSwipeGesture` | Swipes left and right, without extra packages |
| `useFocusManagement` | A focused day that you move with your own keys or buttons |

### Swipe and animate

```tsx
import { Animated, View } from "react-native";
import {
  useCalendar,
  useCalendarAnimation,
  useSwipeGesture,
} from "react-native-calendar-ui";

export function AnimatedCalendar() {
  const { nextMonth, previousMonth } = useCalendar();
  const { animatedStyle, triggerAnimation } = useCalendarAnimation({
    animationType: "slide", // or "fade" or "scale"
  });
  const swipe = useSwipeGesture({
    onSwipeLeft: () => triggerAnimation("left", nextMonth),
    onSwipeRight: () => triggerAnimation("right", previousMonth),
  });

  return (
    <View {...swipe}>
      <Animated.View style={animatedStyle}>{/* your grid */}</Animated.View>
    </View>
  );
}
```

If your app already has Gesture Handler, the `Swipe` component uses its native gesture instead, and lets a page around it scroll. It has its own import path, so apps without Gesture Handler never load it.

```tsx
import { Calendar } from "react-native-calendar-ui";
import { Swipe } from "react-native-calendar-ui/swipe";

export function SwipeArea() {
  return (
    <Swipe onSwipeLeft={() => {}} onSwipeRight={() => {}}>
      <Calendar />
    </Swipe>
  );
}
```

### Locale, first weekday and theme

```tsx
import { Text, View } from "react-native";
import {
  adjustDaysForWeekStart,
  getLocaleConfig,
  useCalendarEnhanced,
} from "react-native-calendar-ui";

const locale = getLocaleConfig("de-DE");

export function GermanCalendar() {
  const { theme, days, month } = useCalendarEnhanced({
    locale,
    firstDayOfWeek: locale.firstDayOfWeek, // without it, the week starts on Sunday
    themeMode: "auto", // follows the system; or "light" or "dark"
    minDate: new Date(),
  });

  return (
    <View style={{ backgroundColor: theme.background }}>
      <Text style={{ color: theme.text }}>{locale.monthNames?.[month]}</Text>
      {adjustDaysForWeekStart(
        locale.dayNamesShort ?? [],
        locale.firstDayOfWeek ?? 0
      ).map((name) => (
        <Text key={name}>{name}</Text>
      ))}
      <Text>{days.length} days, starting on Monday</Text>
    </View>
  );
}
```

`getLocaleConfig` gives the month and day names, the first weekday of the region and the writing direction. For a right-to-left language, lay your rows out with `flexDirection: "row-reverse"` when `locale.direction` is `"rtl"`. In an app that is right-to-left as a whole, React Native flips the rows and `CalendarHeader` turns its arrows on iPhone and Android, but not on the web.

## Events

```tsx
import { EventMarkers, getEventsForDate } from "react-native-calendar-ui";
import type { CalendarEvent } from "react-native-calendar-ui";

const events: CalendarEvent[] = [
  { id: "1", date: new Date(2026, 1, 10), label: "Review", color: "#E11D48" },
  { id: "2", date: new Date(2026, 1, 10), label: "Lunch", color: "#2563EB" },
];

export function Dots({ date }: { date: Date }) {
  return <EventMarkers events={getEventsForDate(events, date)} />;
}
```

`hasEvents`, `groupEventsByDate` and `sortEvents` work on the same array. `exportToICS` makes a file that calendar apps can import, with all-day events. `exportToJSON` and `importFromJSON` save and load events.

```tsx
import { exportToICS } from "react-native-calendar-ui";

export const file = exportToICS(
  [{ date: new Date(2026, 1, 10), label: "Review" }],
  { title: "Work" }
);
```

## Recurring dates

```tsx
import { getRecurringDates } from "react-native-calendar-ui";

// Every second week on Monday and Wednesday
export const dates = getRecurringDates({
  start: new Date(2026, 0, 5),
  end: new Date(2026, 2, 31),
  rule: { pattern: "weekly", interval: 2, daysOfWeek: [1, 3] },
});
```

Rules are `daily`, `weekly`, `monthly` or `yearly`, with `interval`, `daysOfWeek`, `daysOfMonth`, `monthsOfYear`, `count` and `until`. `daysOfWeek` counts from 0 for Sunday and `monthsOfYear` from 0 for January. Weeks start on Sunday, which matters for `interval` 2 or more. A monthly rule with `daysOfWeek` repeats on each of those weekdays. A yearly rule stays in the month of the start, unless `monthsOfYear` lists others. A monthly rule on the 31st skips the shorter months, and a yearly rule on 29 February skips the other years, as calendar apps do. Without `end`, the dates stop at `until`, or one year after the start, also with `count`. `isRecurringDate(date, options)` checks one day.

## Date utilities

| Function | Result |
|---|---|
| `toDateString(date)` | The local day as `YYYY-MM-DD` |
| `getCalendarDays(year, month, firstDayOfWeek?)` | The 42 days of a month grid |
| `getCalendarMonths(year, month, count)` | The grids of several months |
| `addDays`, `addMonths`, `addYears` | A new date. 31 January plus a month is 28 or 29 February |
| `getDaysBetween(start, end)` | The number of nights between two days |
| `getDateRange(start, end)` | All days from start to end |
| `isSameDate`, `isDateBefore`, `isDateAfter`, `isDateBetween` | Comparisons |
| `isWeekend`, `isLeapYear`, `isValidDate`, `normalizeDate` | Checks, and the start of a day |
| `getFirstDayOfWeek(date)` | The Sunday of that week |
| `getWeekNumber(year, month, day)` | The US week number, with weeks from Sunday |
| `getISOWeekNumber(date)` | The ISO week number, with weeks from Monday |
| `formatDate(date, options?, locale?)` | Text from `Intl.DateTimeFormat` |

## Accessibility

- Days have a button role, their full date as the label, and a selected and a disabled state. The default label is in English and adds "today" and "has events". With `monthNames`, the label is only the date with those names.
- The small buttons have an enlarged touch area.
- The components grow with the system text size.
- On the web you can move through the days with Tab and select one with Enter. Arrow keys are not built in; `useFocusManagement` keeps the focused day if you add them.

## Upgrading

The [changelog](https://github.com/JoaoPauloCMarra/react-native-calendar-ui/blob/main/CHANGELOG.md) lists what changed. Version 0.3 corrects several results, such as the first weekday of some locales, so read it before you update from 0.2.

## Example app

The [example](https://github.com/JoaoPauloCMarra/react-native-calendar-ui/tree/main/example) has a screen for every feature.

## Development

This is a Bun workspace with the library in `packages/react-native-calendar-ui` and the Expo app in `example`.

```bash
bun install
bun run validate     # types, tests and a dry-run pack
bun run ci:example   # types of the example app and of every README example
bun run update       # updates the example to the versions Expo recommends
```

Tests that read dates must pass in every time zone. CI runs them in five; locally, use for example `TZ=Pacific/Auckland bun run test`.

A GitHub release named `v` plus the package version publishes to npm.

## License

MIT © [Joao Paulo C Marra](https://github.com/JoaoPauloCMarra)
