import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LIGHT_THEME, type CalendarTheme } from "../types/theme";
import { selectedProps } from "../utils/selected-props";
import { getLocalizedMonthName } from "../utils/locale";

export interface MonthPickerProps {
  currentMonth: number;
  currentYear: number;
  onMonthSelect: (month: number) => void;
  locale?: string;
  theme?: CalendarTheme;
}

export function MonthPicker({
  currentMonth,
  currentYear,
  onMonthSelect,
  locale,
  theme,
}: MonthPickerProps) {
  const months = Array.from({ length: 12 }, (_, i) => i);

  const { selectedBackground, selectedText } = { ...LIGHT_THEME, ...theme };

  return (
    <View style={[styles.container, { backgroundColor: theme?.background }]}>
      <View style={styles.grid}>
        {months.map((month) => {
          const isSelected = month === currentMonth;
          const monthName = getLocalizedMonthName(month, locale, true);

          return (
            <TouchableOpacity
              key={month}
              style={[
                styles.monthCell,
                isSelected && { backgroundColor: selectedBackground },
              ]}
              onPress={() => onMonthSelect(month)}
              accessibilityLabel={`Month ${monthName}`}
              accessibilityRole="button"
              {...selectedProps(isSelected)}
            >
              <Text
                style={[
                  styles.monthText,
                  { color: theme?.text },
                  isSelected && [
                    styles.selectedMonthText,
                    { color: selectedText },
                  ],
                ]}
              >
                {monthName}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  monthCell: {
    width: "30%",
    aspectRatio: 2,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderRadius: 8,
  },
  monthText: {
    fontSize: 14,
    fontWeight: "500",
  },
  selectedMonthText: {
    fontWeight: "bold",
  },
});
