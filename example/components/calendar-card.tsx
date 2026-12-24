import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Calendar, toDateString } from "react-native-calendar-ui";
import { Card } from "./card";
import { COLORS } from "../utils/colors";

export function CalendarCard() {
  const today = useMemo(() => new Date(), []);
  const [selected, setSelected] = useState(toDateString(today));

  const dayOfMonth = (day: number) =>
    new Date(today.getFullYear(), today.getMonth(), day);
  const markedDates = [10, 15, 20, 25].map((day) => dayOfMonth(day).getTime());
  const disabledDates = [5, 12, 28].map(dayOfMonth);

  const dayLabels = useMemo(() => ["S", "M", "T", "W", "T", "F", "S"], []);

  const calendarColors = useMemo(
    () => ({
      primary: "#6B46C1",
      selected: "#6B46C1",
      selectedText: "#FFFFFF",
    }),
    []
  );

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Interactive Calendar</Text>
      <Text style={styles.subtitle}>
        Tap any date to select • Marked dates with indicators
      </Text>

      <View style={styles.calendarContainer}>
        <Calendar
          markedDates={markedDates}
          initialSelectedDate={today}
          onDateSelect={(_, dateString) => setSelected(dateString)}
          disabledDates={disabledDates}
          showEventIndicators={true}
          dayLabels={dayLabels}
          todayLabel={"Today"}
          colors={calendarColors}
        />
      </View>

      <Text style={styles.selectedText}>
        Selected: {selected}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  calendarContainer: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 8,
  },
  selectedText: {
    marginTop: 16,
    fontSize: 14,
    color: COLORS.text,
    textAlign: "center",
    fontWeight: "500",
  },
});
