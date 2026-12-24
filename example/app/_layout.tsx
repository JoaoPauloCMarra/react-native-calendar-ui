import { Stack } from "expo-router";
import { getTheme, useSystemTheme } from "react-native-calendar-ui";

export default function RootLayout() {
  const theme = getTheme(useSystemTheme());

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerBackTitle: "Back",
        headerStyle: { backgroundColor: theme.headerBackground },
        headerTintColor: theme.headerText,
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="more"
        options={{ headerShown: true, title: "Locales and limits" }}
      />
      <Stack.Screen
        name="checks"
        options={{ headerShown: true, title: "Self-check" }}
      />
    </Stack>
  );
}
