import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View } from "react-native";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { colors } from "@duke/design";

const supported =
  Platform.OS === "ios" &&
  isGlassEffectAPIAvailable() &&
  isLiquidGlassAvailable();
const surface = { ...StyleSheet.absoluteFill, borderRadius: 48 };

export function DockSurface() {
  const [opaque, setOpaque] = useState(true);
  useEffect(() => {
    if (!supported) return;
    let pending = true;
    const sub = AccessibilityInfo.addEventListener(
      "reduceTransparencyChanged",
      (value) => {
        pending = false;
        setOpaque(value);
      },
    );
    AccessibilityInfo.isReduceTransparencyEnabled().then(
      (value) => {
        if (pending) setOpaque(value);
      },
      () => {},
    );
    return () => {
      pending = false;
      sub.remove();
    };
  }, []);
  if (supported && !opaque)
    return (
      <GlassView
        pointerEvents="none"
        style={surface}
        glassEffectStyle="regular"
        colorScheme="light"
        tintColor="rgba(255,248,243,0.45)"
      />
    );
  return (
    <View
      pointerEvents="none"
      style={[
        surface,
        {
          backgroundColor: colors.ivory,
          borderWidth: 1,
          borderColor: colors.line,
        },
      ]}
    />
  );
}
