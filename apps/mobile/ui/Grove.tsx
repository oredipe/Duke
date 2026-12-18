import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  View,
  TextInput,
  StyleSheet,
  type TextInputProps,
} from "react-native";
import {
  colors as c,
  target,
  type as size,
  radius,
  space,
  toneStyles,
  type Tone,
} from "@duke/design";
import { images } from "./icons";
export const ui = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: space.sm,
    flexWrap: "wrap",
    alignItems: "center",
  },
  card: {
    backgroundColor: c.surface,
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
  },
  title: { fontFamily: "Jakarta", fontSize: size.title, color: c.plum },
  heading: { fontFamily: "Jakarta", fontSize: size.heading, color: c.ink },
  body: { fontFamily: "Inter", fontSize: size.body, color: c.ink },
  label: { fontFamily: "InterBold", fontSize: size.label, color: c.ink },
  button: {
    minHeight: target,
    minWidth: target,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.input,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    flexDirection: "row",
    gap: space.sm,
  },
});
export function Icon({
  name,
  color = c.plum,
  width = 22,
}: {
  name: keyof typeof images;
  color?: string;
  width?: number;
}) {
  return (
    <Image
      accessible={false}
      source={images[name]}
      style={{ width, height: width, tintColor: color }}
    />
  );
}
export function Button({
  label,
  onPress,
  disabled = false,
  busy = false,
  selected,
  secondary = false,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  busy?: boolean;
  selected?: boolean;
  secondary?: boolean;
}) {
  const off = disabled || busy;
  const outline = secondary || selected === false;
  const color = off ? c.muted : outline ? c.plum : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy, selected }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        {
          backgroundColor: off
            ? c.disabled
            : pressed
              ? outline
                ? c.lilac
                : c.blush
              : outline
                ? c.surface
                : c.peach,
          borderColor: off ? c.disabled : outline ? c.plum : c.terracotta,
        },
      ]}
    >
      {busy && <ActivityIndicator color={color} />}
      <Text style={[ui.label, { color, flexShrink: 1 }]}>
        {busy ? "Saving…" : label}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ gap: space.xs }}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error || "Use a fictional name."}
        style={[
          ui.body,
          {
            padding: space.md,
            minHeight: target,
            borderWidth: error ? 2 : 1,
            borderRadius: radius.input,
            borderColor: error ? c.error : c.border,
          },
        ]}
        {...props}
      />
      <Text
        accessibilityLiveRegion="polite"
        style={[
          ui.body,
          { fontSize: size.caption, color: error ? c.error : c.muted },
        ]}
      >
        {error || "Use a fictional name."}
      </Text>
    </View>
  );
}
export function Notice({
  tone,
  title,
  description,
}: {
  tone: Tone;
  title: string;
  description: string;
}) {
  const [color, backgroundColor, icon] = toneStyles[tone];
  return (
    <View
      accessible
      accessibilityRole={
        tone === "urgent" || tone === "error" ? "alert" : "text"
      }
      accessibilityLiveRegion={tone === "urgent" ? "assertive" : "polite"}
      style={{
        backgroundColor,
        borderRadius: radius.input,
        padding: space.lg,
        flexDirection: "row",
        gap: space.sm,
      }}
    >
      <Icon name={icon} color={color} />
      <View style={{ flex: 1, gap: space.xs }}>
        <Text style={[ui.label, { color }]}>{title}</Text>
        <Text style={[ui.body, { color }]}>{description}</Text>
      </View>
    </View>
  );
}
