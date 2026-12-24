import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  adjustDaysForWeekStart,
  getLocaleConfig,
  getTheme,
  isRecurringDate,
  toDateString,
  useCalendarEnhanced,
  useInfiniteCalendar,
  useSystemTheme,
  type CalendarDayData,
  type RecurringDateOptions,
  type WeekStartDay,
} from "react-native-calendar-ui";

const LOCALES = ["en-US", "pt-BR", "de-DE", "ar-EG", "ja-JP"];

export default function MoreScreen() {
  const { months, loadMoreMonths } = useInfiniteCalendar({
    initialMonthsToLoad: 6,
  });
  const theme = getTheme(useSystemTheme());

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      data={months}
      keyExtractor={({ year, month }) => `${year}-${month}`}
      onEndReached={() => loadMoreMonths("future", 6)}
      ListHeaderComponent={
        <>
          <StatusBar style="auto" />
          <LocaleCalendar />
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.month}>
          <Text style={[styles.title, { color: theme.text }]}>
            {new Date(item.year, item.month).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </Text>
          <View style={styles.grid}>
            {item.days.map((day) => (
              <Text
                key={day.timestamp}
                style={[
                  styles.smallDay,
                  { color: theme.text },
                  !day.isCurrentMonth && styles.hidden,
                ]}
              >
                {day.date}
              </Text>
            ))}
          </View>
        </View>
      )}
    />
  );
}

/** First weekday, names, right-to-left, system theme, limits and a recurring rule. */
function LocaleCalendar() {
  const [localeName, setLocaleName] = useState(LOCALES[0]);
  const locale = getLocaleConfig(localeName);
  const today = useMemo(() => new Date(), []);
  const [selected, setSelected] = useState("nothing");

  const calendar = useCalendarEnhanced({
    locale,
    firstDayOfWeek: locale.firstDayOfWeek,
    themeMode: "auto",
    minDate: today,
    disabledDaysOfWeek: [0],
    onDateSelect: (_, dateString) => setSelected(dateString),
  });
  const { theme } = calendar;
  const everySecondFriday = useMemo<RecurringDateOptions>(
    () => ({
      start: today,
      rule: { pattern: "weekly", interval: 2, daysOfWeek: [5] },
    }),
    [today]
  );
  const weekdays = adjustDaysForWeekStart(
    locale.dayNamesShort ?? [],
    (locale.firstDayOfWeek ?? 0) as WeekStartDay
  );
  const row = locale.direction === "rtl" ? styles.rowReverse : styles.row;

  const renderDay = (day: CalendarDayData) => {
    const date = new Date(day.timestamp);
    const disabled = calendar.isDateDisabled(date);
    const isSelected = calendar.isDateSelected(date);
    return (
      <Pressable
        key={day.timestamp}
        disabled={disabled}
        onPress={() => calendar.selectDate(date)}
        accessibilityRole="button"
        accessibilityLabel={toDateString(date)}
        style={[
          styles.day,
          isSelected && { backgroundColor: theme.selectedBackground },
        ]}
      >
        <Text
          style={[
            styles.dayText,
            {
              color:
                day.isCurrentMonth && !disabled
                  ? theme.text
                  : theme.textSecondary,
            },
            disabled && styles.disabled,
            isSelected && { color: theme.selectedText },
          ]}
        >
          {day.date}
        </Text>
        {isRecurringDate(date, everySecondFriday) && (
          <View style={[styles.dot, { backgroundColor: theme.eventDot }]} />
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.month}>
      <View style={[styles.row, styles.chips]}>
        {LOCALES.map((name) => (
          <Pressable
            key={name}
            onPress={() => setLocaleName(name)}
            style={[
              styles.chip,
              { borderColor: theme.borderColor },
              name === localeName && { backgroundColor: theme.primary },
            ]}
          >
            <Text
              style={{
                color: name === localeName ? theme.primaryText : theme.text,
              }}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={[row, styles.header]}>
        <Text
          style={[styles.nav, { color: theme.primary }]}
          onPress={calendar.previousMonth}
        >
          {locale.direction === "rtl" ? "→" : "←"}
        </Text>
        <Text style={[styles.title, { color: theme.text }]}>
          {locale.monthNames?.[calendar.month]} {calendar.year}
        </Text>
        <Text
          style={[styles.nav, { color: theme.primary }]}
          onPress={calendar.nextMonth}
        >
          {locale.direction === "rtl" ? "←" : "→"}
        </Text>
      </View>
      <View style={row}>
        {weekdays.map((name) => (
          <Text
            key={name}
            style={[styles.weekday, { color: theme.textSecondary }]}
          >
            {name}
          </Text>
        ))}
      </View>
      <View style={[row, styles.wrap]}>{calendar.days.map(renderDay)}</View>
      <Text style={[styles.note, { color: theme.textSecondary }]}>
        Selected: {selected}. Past days and Sundays are off. Dots: every second
        Friday.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },
  month: { marginBottom: 32 },
  title: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  row: { flexDirection: "row" },
  rowReverse: { flexDirection: "row-reverse" },
  wrap: { flexWrap: "wrap" },
  header: {
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
  },
  nav: { fontSize: 24, padding: 12 },
  chips: { flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  weekday: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", marginTop: 12 },
  day: {
    width: "14.28%",
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  dayText: { fontSize: 16 },
  smallDay: { width: "14.28%", textAlign: "center", paddingVertical: 8 },
  disabled: { opacity: 0.45, textDecorationLine: "line-through" },
  dot: {
    position: "absolute",
    bottom: 6,
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  hidden: { opacity: 0 },
  note: { fontSize: 14, marginTop: 12, textAlign: "center" },
});
