import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  toDateString,
  useFocusManagement,
  useSystemTheme,
} from "react-native-calendar-ui";
import { StatusBar } from "expo-status-bar";
import { CHECKS } from "../utils/checks";
import { COLORS } from "../utils/colors";

export default function ChecksScreen() {
  const results = useMemo(
    () => Object.entries(CHECKS).map(([name, run]) => ({ name, ...runCheck(run) })),
    []
  );
  const passed = results.filter((result) => result.ok).length;
  const systemTheme = useSystemTheme();
  const focus = useFocusManagement({
    initialFocusedDate: new Date(2026, 1, 1),
  });
  const moves = [
    { label: "Left", onPress: focus.moveFocusLeft },
    { label: "Up", onPress: focus.moveFocusUp },
    { label: "Down", onPress: focus.moveFocusDown },
    { label: "Right", onPress: focus.moveFocusRight },
  ];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <StatusBar style="auto" />
      <Text style={styles.title}>
        {passed} of {results.length} checks passed
      </Text>
      <Text style={styles.text}>
        Time zone: {Intl.DateTimeFormat().resolvedOptions().timeZone}
      </Text>
      <Text style={styles.text}>System theme: {systemTheme}</Text>
      <Text style={styles.text}>
        Focused day: {toDateString(focus.focusedDate)}
      </Text>
      <View style={styles.row}>
        {moves.map(({ label, onPress }) => (
          <Text key={label} onPress={onPress} style={styles.action}>
            {label}
          </Text>
        ))}
      </View>
      {results.map(({ name, ok, error }) => (
        <Text key={name} style={[styles.result, !ok && styles.failed]}>
          {ok ? "✓" : "✗ FAILED"} {name} {error}
        </Text>
      ))}
    </ScrollView>
  );
}

function runCheck(run: () => boolean): { ok: boolean; error?: string } {
  try {
    return { ok: run() };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: {
    padding: 16,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
  },
  text: { fontSize: 14, color: COLORS.text, marginBottom: 4 },
  row: { flexDirection: "row", gap: 24 },
  action: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.primary,
    paddingVertical: 12,
  },
  result: { fontSize: 13, color: COLORS.success, paddingVertical: 2 },
  failed: { color: COLORS.warning, fontWeight: "700" },
});
