import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { CalendarDay as CalendarDayType } from "../types/calendar";
import { CalendarDay } from "./calendar-day";
import { COLORS, type ColorPalette } from "../styles/colors";
import { createDateDisabledCheck, type DateRules } from "../utils/date-rules";
import { toDateString } from "../utils/date-string";
import { adjustDaysForWeekStart } from "../utils/locale";
import type { WeekStartDay } from "../types/locale";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export interface CalendarGridProps extends DateRules {
  /** Calendar days */
  days: CalendarDayType[];
  /** Currently selected date */
  selectedDate: Date | null;
  /** Callback when date is selected. `dateString` is the local day as YYYY-MM-DD */
  onDateSelect: (date: Date, dateString: string) => void;
  /** Check if date is today */
  isToday: (date: Date) => boolean;
  /** Check if date is selected */
  isDateSelected: (date: Date) => boolean;
  /** Custom container style */
  style?: any;
  /** Custom day style */
  dayStyle?: any;
  /** Custom day text style */
  dayTextStyle?: any;
  /** Show day labels (Sun, Mon, etc.) */
  showDayLabels?: boolean;
  /** Custom day label style */
  dayLabelStyle?: any;
  /** Override weekday labels, from the first column. Defaults to Sun..Sat in the order of `days` */
  dayLabels?: string[];
  /** Show/hide event markers inside days */
  showEventIndicators?: boolean;
  /** Optional color overrides */
  colors?: Partial<ColorPalette>;
  /** Dates with events (timestamps) */
  markedDates?: number[];
  /** Month names for the screen reader labels of the days */
  monthNames?: string[];
}

/**
 * Calendar grid with day labels and day cells
 * Fully customizable via props
 */
export function CalendarGrid({
  days,
  onDateSelect,
  isToday,
  isDateSelected,
  style,
  dayStyle,
  dayTextStyle,
  showDayLabels = true,
  dayLabelStyle,
  markedDates = [],
  dayLabels,
  showEventIndicators = true,
  colors,
  minDate,
  maxDate,
  disabledDates,
  disabledDateRanges,
  disabledDaysOfWeek,
  isDateDisabled,
  monthNames,
}: CalendarGridProps) {
  const eventDays = new Set(
    markedDates.map((timestamp) => toDateString(new Date(timestamp)))
  );
  const isDisabled = createDateDisabledCheck({
    minDate,
    maxDate,
    disabledDates,
    disabledDateRanges,
    disabledDaysOfWeek,
    isDateDisabled,
  });

  // Start with the weekday of the first column.
  const firstWeekday = days.length ? new Date(days[0].timestamp).getDay() : 0;
  const defaultLabels = adjustDaysForWeekStart(
    DAY_LABELS,
    firstWeekday as WeekStartDay
  );

  const palette = colors ? ({ ...COLORS, ...colors } as ColorPalette) : COLORS;

  return (
    <View
      style={[styles.container, style, { backgroundColor: palette.background }]}
    >
      {showDayLabels && (
        <View style={[styles.dayLabels, { borderBottomColor: palette.border }]}>
          {(dayLabels ?? defaultLabels).map((label, i) => (
            <Text
              key={`${label}-${i}`}
              style={[
                styles.dayLabel,
                dayLabelStyle,
                { color: palette.textSecondary },
              ]}
            >
              {label}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.grid}>
        {days.map((day, index) => {
          const date = new Date(day.timestamp);
          return (
            <CalendarDay
              key={`${day.year}-${day.month}-${day.date}-${index}`}
              day={day}
              isSelected={isDateSelected(date)}
              isToday={isToday(date)}
              hasEvent={eventDays.has(toDateString(date))}
              showEventIndicators={showEventIndicators}
              colors={colors}
              accessibilityLabel={
                monthNames &&
                `${day.date} ${monthNames[day.month]} ${day.year}`
              }
              isDisabled={isDisabled(date)}
              onPress={onDateSelect}
              style={dayStyle}
              textStyle={dayTextStyle}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
  },
  dayLabels: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dayLabel: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 12,
  },
});
