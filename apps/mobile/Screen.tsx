import { colors as c } from "@duke/design";
import { ScrollView, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
type Action = { href: "/" | "/preview"; label: string };
export function Screen({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: Action;
}) {
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {detail && <Text style={styles.body}>{detail}</Text>}
        {action && (
          <Pressable
            accessibilityRole="link"
            onPress={() =>
              action.href === "/"
                ? router.dismissTo("/")
                : router.push(action.href)
            }
            style={({ pressed }) => [
              styles.button,
              pressed && { backgroundColor: c.blush },
            ]}
          >
            <Text style={styles.label}>{action.label}</Text>
          </Pressable>
        )}
        {__DEV__ && action?.href === "/preview" && (
          <>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push("/consumer")}
              style={styles.button}
            >
              <Text style={styles.label}>Try Pendoya mobile</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push("/system")}
              style={styles.button}
            >
              <Text style={styles.label}>Explore Grove components</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { padding: 24, gap: 20 },
  title: { fontSize: 32, fontWeight: "700", color: c.ink },
  body: { fontSize: 18, color: c.ink },
  button: {
    minHeight: 48,
    justifyContent: "center",
    padding: 16,
    borderRadius: 16,
    backgroundColor: c.peach,
    borderColor: c.terracotta,
    borderWidth: 1,
  },
  label: {
    fontSize: 18,
    color: c.ink,
    textAlign: "center",
    fontWeight: "600",
  },
});
