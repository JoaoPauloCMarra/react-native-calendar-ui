import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { LIGHT_THEME, type CalendarTheme } from "../types/theme";
import { selectedProps } from "../utils/selected-props";

export interface TimePickerProps {
  value?: { hours: number; minutes: number; seconds?: number };
  onChange: (hours: number, minutes: number, seconds?: number) => void;
  timeFormat?: "12h" | "24h";
  minuteInterval?: number;
  showSeconds?: boolean;
  theme?: CalendarTheme;
}

export function TimePicker({
  value = MIDNIGHT,
  onChange,
  timeFormat = "24h",
  minuteInterval = 1,
  showSeconds = false,
  theme,
}: TimePickerProps) {
  const [time, setTime] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  // Follow a `value` that changed outside, for example after a reset.
  if (
    !Object.is(value.hours, lastValue.hours) ||
    !Object.is(value.minutes, lastValue.minutes) ||
    !Object.is(value.seconds, lastValue.seconds)
  ) {
    setLastValue(value);
    setTime(value);
  }

  const { hours, minutes, seconds = 0 } = time;
  const isPM = hours >= 12;

  const select = (next: { hours?: number; minutes?: number; seconds?: number }) => {
    const selected = { hours, minutes, seconds, ...next };
    setTime(selected);
    onChange(
      selected.hours,
      selected.minutes,
      showSeconds ? selected.seconds : undefined
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme?.background }]}>
      <View style={styles.pickers}>
        {timeFormat === "12h" ? (
          <TimeColumn
            label="Hour"
            values={HOURS_12}
            selected={hours % 12 || 12}
            onSelect={(hour) => select({ hours: (hour % 12) + (isPM ? 12 : 0) })}
            theme={theme}
          />
        ) : (
          <TimeColumn
            label="Hour"
            values={HOURS_24}
            selected={hours}
            onSelect={(hour) => select({ hours: hour })}
            theme={theme}
          />
        )}

        <TimeColumn
          label="Minute"
          values={range(Math.ceil(60 / minuteInterval), minuteInterval)}
          selected={minutes}
          onSelect={(minute) => select({ minutes: minute })}
          theme={theme}
        />

        {showSeconds && (
          <TimeColumn
            label="Second"
            values={SECONDS}
            selected={seconds}
            onSelect={(second) => select({ seconds: second })}
            theme={theme}
          />
        )}

        {timeFormat === "12h" && (
          <View style={styles.periodColumn}>
            <TimeCell
              text="AM"
              isSelected={!isPM}
              onPress={() => select({ hours: hours % 12 })}
              style={styles.periodCell}
              theme={theme}
            />
            <TimeCell
              text="PM"
              isSelected={isPM}
              onPress={() => select({ hours: (hours % 12) + 12 })}
              style={styles.periodCell}
              theme={theme}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const MIDNIGHT = { hours: 0, minutes: 0, seconds: 0 };
const HOURS_12 = range(12, 1, 1);
const HOURS_24 = range(24);
const SECONDS = range(60);

function range(length: number, step = 1, first = 0): number[] {
  return Array.from({ length }, (_, i) => first + i * step);
}

function TimeColumn({
  label,
  values,
  selected,
  onSelect,
  theme,
}: {
  label: string;
  values: number[];
  selected: number;
  onSelect: (value: number) => void;
  theme?: CalendarTheme;
}) {
  return (
    <ScrollView
      nestedScrollEnabled
      style={styles.column}
      showsVerticalScrollIndicator={false}
    >
      {values.map((value) => (
        <TimeCell
          key={value}
          text={String(value).padStart(2, "0")}
          accessibilityLabel={`${label} ${value}`}
          isSelected={value === selected}
          onPress={() => onSelect(value)}
          theme={theme}
        />
      ))}
    </ScrollView>
  );
}

function TimeCell({
  text,
  accessibilityLabel = text,
  isSelected,
  onPress,
  style,
  theme,
}: {
  text: string;
  accessibilityLabel?: string;
  isSelected: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  theme?: CalendarTheme;
}) {
  const { selectedBackground, selectedText } = { ...LIGHT_THEME, ...theme };
  return (
    <TouchableOpacity
      style={[
        styles.timeCell,
        style,
        isSelected && { backgroundColor: selectedBackground },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      {...selectedProps(isSelected)}
    >
      <Text
        style={[
          styles.timeText,
          { color: isSelected ? selectedText : theme?.text },
        ]}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  pickers: {
    flexDirection: "row",
    justifyContent: "center",
    height: 200,
  },
  column: {
    flex: 1,
    marginHorizontal: 4,
  },
  periodColumn: {
    width: 60,
    marginHorizontal: 4,
  },
  timeCell: {
    padding: 12,
    alignItems: "center",
    borderRadius: 8,
    marginVertical: 2,
  },
  periodCell: {
    flex: 1,
    justifyContent: "center",
  },
  timeText: {
    fontSize: 16,
    fontWeight: "500",
  },
});
