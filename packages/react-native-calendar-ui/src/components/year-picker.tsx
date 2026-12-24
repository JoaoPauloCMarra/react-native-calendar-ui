import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LIGHT_THEME, type CalendarTheme } from "../types/theme";
import { selectedProps } from "../utils/selected-props";

export interface YearPickerProps {
  currentYear: number;
  onYearSelect: (year: number) => void;
  minYear?: number;
  maxYear?: number;
  theme?: CalendarTheme;
}

export function YearPicker({
  currentYear,
  onYearSelect,
  minYear = currentYear - 50,
  maxYear = currentYear + 50,
  theme,
}: YearPickerProps) {
  const years: number[] = [];
  for (let year = minYear; year <= maxYear; year++) {
    years.push(year);
  }

  const currentYearIndex = years.indexOf(currentYear);
  const startIndex = Math.max(0, currentYearIndex - 6);
  const visibleYears = years.slice(startIndex, startIndex + 12);

  const { selectedBackground, selectedText } = { ...LIGHT_THEME, ...theme };

  return (
    <View style={[styles.container, { backgroundColor: theme?.background }]}>
      <View style={styles.grid}>
        {visibleYears.map((year) => {
          const isSelected = year === currentYear;
          return (
            <TouchableOpacity
              key={year}
              style={[
                styles.yearCell,
                isSelected && { backgroundColor: selectedBackground },
              ]}
              onPress={() => onYearSelect(year)}
              accessibilityLabel={`Year ${year}`}
              accessibilityRole="button"
              {...selectedProps(isSelected)}
            >
              <Text
                style={[
                  styles.yearText,
                  { color: theme?.text },
                  isSelected && [
                    styles.selectedYearText,
                    { color: selectedText },
                  ],
                ]}
              >
                {year}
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
  yearCell: {
    width: "30%",
    aspectRatio: 2,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderRadius: 8,
  },
  yearText: {
    fontSize: 16,
    fontWeight: "500",
  },
  selectedYearText: {
    fontWeight: "bold",
  },
});
