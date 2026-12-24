import React from "react";
import { View, StyleSheet } from "react-native";
import { useCalendar, type UseCalendarOptions } from "../hooks/use-calendar";
import { CalendarHeader } from "./calendar-header";
import { CalendarGrid } from "./calendar-grid";
import { COLORS, type ColorPalette } from "../styles/colors";
import { createDateDisabledCheck, type DateRules } from "../utils/date-rules";

export interface CalendarProps
  extends Omit<UseCalendarOptions, "isDateDisabled">, DateRules {
  style?: any;
  headerStyle?: any;
  gridStyle?: any;
  dayStyle?: any;
  dayTextStyle?: any;
  showTodayButton?: boolean;
  showDayLabels?: boolean;
  separateHeader?: boolean;
  markedDates?: number[];
  showEventIndicators?: boolean;
  dayLabels?: string[];
  monthNames?: string[];
  todayLabel?: string;
  colors?: Partial<ColorPalette>;
}

export function Calendar({
  style,
  headerStyle,
  gridStyle,
  dayStyle,
  dayTextStyle,
  showTodayButton = true,
  showDayLabels = true,
  showEventIndicators = true,
  dayLabels,
  monthNames,
  todayLabel,
  colors,
  separateHeader = true,
  markedDates,
  minDate,
  maxDate,
  disabledDates,
  disabledDateRanges,
  disabledDaysOfWeek,
  isDateDisabled,
  ...calendarOptions
}: CalendarProps) {
  // The hook gets the rules too, because the Today button selects without the grid.
  const isDisabled = createDateDisabledCheck({
    minDate,
    maxDate,
    disabledDates,
    disabledDateRanges,
    disabledDaysOfWeek,
    isDateDisabled,
  });
  const calendar = useCalendar({
    ...calendarOptions,
    isDateDisabled: isDisabled,
  });

  return (
    <View style={[styles.container, style]}>
      <CalendarHeader
        year={calendar.year}
        month={calendar.month}
        monthNames={monthNames}
        todayLabel={todayLabel}
        colors={colors}
        onPreviousMonth={calendar.previousMonth}
        onNextMonth={calendar.nextMonth}
        onToday={calendar.goToToday}
        showTodayButton={showTodayButton}
        style={[
          separateHeader && {
            borderBottomWidth: 1,
            borderBottomColor: colors?.border ?? COLORS.border,
          },
          headerStyle,
        ]}
      />

      <CalendarGrid
        days={calendar.days}
        selectedDate={calendar.selectedDate}
        onDateSelect={calendar.selectDate}
        isToday={calendar.isToday}
        isDateSelected={calendar.isDateSelected}
        showDayLabels={showDayLabels}
        showEventIndicators={showEventIndicators}
        dayLabels={dayLabels}
        monthNames={monthNames}
        colors={colors}
        style={gridStyle}
        dayStyle={dayStyle}
        dayTextStyle={dayTextStyle}
        markedDates={markedDates}
        isDateDisabled={isDisabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    overflow: "hidden",
  },
});
