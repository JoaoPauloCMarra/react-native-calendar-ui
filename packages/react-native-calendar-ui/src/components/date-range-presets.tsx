import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import type { CalendarTheme } from "../types/theme";
import { toDateStrings, type DateRangeStrings } from "../utils/date-string";
import { DATE_PRESETS, getPresetValue } from "../utils/presets";

export interface DateRangePresetsProps {
  /** `dateStrings` are the same two days as local YYYY-MM-DD strings */
  onPresetSelect: (
    range: { start: Date; end: Date },
    dateStrings: DateRangeStrings
  ) => void;
  presets?: string[];
  theme?: CalendarTheme;
}

export function DateRangePresets({
  onPresetSelect,
  presets = [
    "today",
    "yesterday",
    "last7days",
    "last30days",
    "thisWeek",
    "thisMonth",
  ],
  theme,
}: DateRangePresetsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.container, { backgroundColor: theme?.background }]}
      contentContainerStyle={styles.content}
    >
      {presets.map((presetKey) => {
        const preset = DATE_PRESETS[presetKey];
        if (!preset) return null;

        return (
          <TouchableOpacity
            key={presetKey}
            style={[styles.presetButton, theme && { borderColor: theme.borderColor }]}
            onPress={() => {
              const value = getPresetValue(presetKey);
              if (value) onPresetSelect(value, toDateStrings(value));
            }}
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityLabel={preset.label}
            accessibilityRole="button"
          >
            <Text style={[styles.presetText, { color: theme?.text }]}>
              {preset.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 0,
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  presetButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  presetText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
