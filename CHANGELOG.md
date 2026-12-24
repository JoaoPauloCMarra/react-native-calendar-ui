# Changelog

## 0.3.0

### New

- Every selection callback gets the day as a local `YYYY-MM-DD` string in a second argument: `onDateSelect(date, dateString)`, and the same for ranges, several dates, date and time, presets and keyboard focus. Store this string instead of `date.toISOString()`, which can show the day before or after ([#2](https://github.com/JoaoPauloCMarra/react-native-calendar-ui/issues/2)).
- `toDateString(date)` gives that string for any date.
- `Swipe` can be imported from `react-native-calendar-ui/swipe`. The old package had the component but did not export it. Only this entry needs react-native-gesture-handler.
- `useCalendar` takes `isDateDisabled`, and `getCalendarDays` takes the first weekday as a third argument.
- Screen readers get the full date, today, events, the selected state and the disabled state of each day, and the selected month, year and time. With your own `monthNames`, the label of a day is only its date.
- The README has screenshots from iPhone and Android ([#3](https://github.com/JoaoPauloCMarra/react-native-calendar-ui/issues/3)).

### Fixed

- The Today button and `goToToday` no longer select today when a limit or a disabled rule forbids it. They still show the current month. `isDateDisabled` always gets local midnight.
- `minDate` and `maxDate` count whole days in every hook, so today stays selectable with `minDate: new Date()`. A `YYYY-MM-DD` string is read as a local day.
- `TimePicker` scrolls on Android inside a page that scrolls, shows the selected time without a theme, and follows a `value` that changes outside.
- `firstDayOfWeek` in `useCalendarEnhanced` gives a correct grid. Before, any value except Sunday mixed the days up. `CalendarGrid` prints its own weekday names in the order of the days it gets.
- `eventIndicatorStyle` has an effect.
- `MonthPicker` and `YearPicker` highlight the selection without a theme.
- `Swipe` no longer crashes when Reanimated is installed. With only left and right callbacks it leaves vertical scrolling to the page.
- `exportToICS` writes all-day events that end on the next day, with `DTSTAMP`, escaped text and folded lines. It now uses its `title`, `description` and `location` options.
- `getDateRange` keeps the last day when the start has a later clock time.
- `useSystemTheme` and `themeMode: "auto"` follow a change of the system theme.
- A dark `colors` palette now reaches every part of `Calendar`.
- The declarations are at the path that `package.json` names, so TypeScript finds the types in the package.

### Changed results

Check these if your app depends on the old values.

- Callback types have two parameters. Your handlers with one parameter still compile. Code that calls such a callback, for example a custom day component, must pass the date string too, and a test such as `toHaveBeenCalledWith(date)` must expect it.
- `getLocaleConfig` takes the first weekday from the region. For example, `pt-BR`, `ja-JP` and `he-IL` now start on Sunday, and `ar-EG` on Saturday. Before, everything except `en-US` and `en-CA` started on Monday.
- `addMonths` and `addYears` stay in the target month: January 31 plus one month is the last day of February, not March 3.
- `getRecurringDates` and `isRecurringDate` return every day that the rule lists. Before, a weekly rule for Monday and Wednesday gave only the weekday of the start, and a monthly rule with `daysOfWeek` or `daysOfMonth` missed most of its days. A monthly rule on the 31st skips the shorter months, and a yearly rule on February 29 repeats in leap years. Without `end`, the dates go up to `until`, not only one year.
- `getWeekNumber`, `getISOWeekNumber` and the range length no longer change by one around a daylight saving change.
- Weekend days and the days of other months are darker, for readable contrast. Set `colors.weekend` and `colors.otherMonth` to get the old look: `#F43F5E` and `#D1D5DB`.

### Removed

- The file `src/components/tap.tsx`. It was never exported or documented.

### Deprecated

- `showWeekNumbers` in `useCalendarEnhanced` never had an effect. Use `getWeekNumber` or `getISOWeekNumber`.

### Dependencies

- Tested with React Native 0.88 and 0.74, React 19.3 and 18.2, and react-native-gesture-handler 3.3 and 2.16. The peer range of react-native-gesture-handler is now `>=2.3.0 <4.0.0`, because `Swipe` uses an API that 2.3 added and a later version will remove.
- The example app uses Expo SDK 58, and the package is built with TypeScript 6.
- Releases are published from GitHub Actions with npm trusted publishing.
