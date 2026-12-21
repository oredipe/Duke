import { colors as c } from "@duke/design";
import { Stack } from "expo-router";
export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: c.plum,
        contentStyle: { backgroundColor: c.ivory },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Pendoya" }} />
      <Stack.Screen name="account" options={{ title: "Account" }} />
      <Stack.Screen name="preview" options={{ title: "Sample pet" }} />
      <Stack.Screen
        name="consumer"
        options={{ headerShown: false, title: "Pendoya preview" }}
      />
      <Stack.Screen name="system" options={{ title: "Grove design system" }} />
    </Stack>
  );
}
