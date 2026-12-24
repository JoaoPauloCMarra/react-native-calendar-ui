import React from "react";
import { Pressable, Text, StyleSheet, View } from "react-native";
import type { CalendarDay as CalendarDayType } from "../types/calendar";
import { COLORS, type ColorPalette } from "../styles/colors";
import { DAYS } from "../constants/days";
import { MONTHS } from "../constants/months";
import { isWeekend } from "../utils/date-math";
import { toDateString } from "../utils/date-string";
import { selectedProps } from "../utils/selected-props";

export interface CalendarDayProps {
  /** Day data */
  day: CalendarDayType;
  /** Whether this day is selected */
  isSelected: boolean;
  /** Whether this day is today */
  isToday: boolean;
  /** Whether the day is disabled / not selectable */
  isDisabled?: boolean;
  /** Callback when day is pressed. `dateString` is the local day as YYYY-MM-DD */
  onPress: (date: Date, dateString: string) => void;
  /** Whether this day has events */
  hasEvent?: boolean;
  /** Whether event markers should be shown */
  showEventIndicators?: boolean;
  /** Optional color overrides */
  colors?: Partial<ColorPalette>;
  /** Screen reader label. Defaults to the full date in English, with "today" and "has events" */
  accessibilityLabel?: string;

  style?: any;
  textStyle?: any;
  selectedStyle?: any;
  todayStyle?: any;
  eventIndicatorStyle?: any;
}

/**
 * Individual calendar day cell
 * Fully customizable via props
 */
export function CalendarDay({
  day,
  isSelected,
  isToday,
  isDisabled,
  showEventIndicators = true,
  colors,
  accessibilityLabel,
  hasEvent,
  onPress,
  style,
  textStyle,
  selectedStyle,
  todayStyle,
  eventIndicatorStyle,
}: CalendarDayProps) {
  const date = new Date(day.timestamp);
  const weekend = isWeekend(date);
  const palette = colors ? ({ ...COLORS, ...colors } as ColorPalette) : COLORS;

  const hasDot = showEventIndicators && hasEvent;

  const handlePress = () => {
    if (isDisabled) return;
    onPress(date, toDateString(date));
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ??
        [
          `${DAYS[date.getDay()]}, ${MONTHS[day.month]} ${day.date}, ${day.year}`,
          isToday && "today",
          hasDot && "has events",
        ]
          .filter(Boolean)
          .join(", ")
      }
      {...selectedProps(isSelected)}
      style={({ pressed }) => [
        styles.container,
        style,
        isDisabled && styles.disabled,
        isToday &&
          !isSelected && [{ backgroundColor: palette.today }, todayStyle],
        isSelected && [{ backgroundColor: palette.selected }, selectedStyle],
        !isDisabled &&
          pressed && { backgroundColor: palette.pressed },
      ]}
    >
      <View style={styles.inner}>
        <Text
          style={[
            styles.text,
            { color: palette.text },
            textStyle,
            !day.isCurrentMonth && { color: palette.otherMonth },

            weekend &&
              day.isCurrentMonth &&
              !isSelected &&
              !isToday && { color: palette.weekend },
            isToday &&
              !isSelected && [{ color: palette.todayText }, styles.todayText],
            isSelected && [
              { color: palette.selectedText },
              styles.selectedText,
            ],
            isDisabled && { color: palette.textMuted },
          ]}
        >
          {day.date}
        </Text>
        {hasDot && (
          <View
            style={[
              styles.eventIndicator,
              { backgroundColor: palette.primary },
              isSelected && [
                styles.eventIndicatorSelected,
                {
                  borderColor: palette.selected,
                  backgroundColor: palette.selectedText,
                },
              ],
              isDisabled && { backgroundColor: palette.textMuted },
              eventIndicatorStyle,
            ]}
          />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  text: {
    fontSize: 16,
    textAlign: "center",
  },
  inner: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  todayText: {
    fontWeight: "600",
  },
  selectedText: {
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.45,
  },
  // The negative margin takes no space, so the dot sits under the number at every text size.
  eventIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginBottom: -6,
  },
  eventIndicatorSelected: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    marginBottom: -8,
  },
});
