import { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { colors as c } from "@duke/design";
import { Icon, ui } from "../ui/Grove";
import { Avatar, s } from "./Kit";
import type { Photo } from "./model";

const items = [
  ["My profile", "person"],
  ["My pets", "paw"],
  ["My appointments", "calendar"],
  ["Health records", "records"],
  ["Scan history", "scan"],
  ["My orders", "parcel"],
  ["Wishlist", "heart"],
  ["Transactions", "card"],
  ["Drafts", "pencil"],
  ["Saved posts", "bookmark"],
  ["Community reports", "flag"],
  ["Settings", "gear"],
  ["Help & support", "help"],
  ["Appearance", "moon"],
  ["Log out", "exit"],
] as const;
export type Destination = (typeof items)[number][0] | "Workspaces";
const modes = ["System default", "Light", "Dark"] as const;
export type Mode = (typeof modes)[number];

export function Drawer({
  user,
  count,
  reduce,
  close,
  go,
  mode,
  setMode,
}: {
  user: { name: string; photo: Photo };
  count: number;
  reduce: boolean;
  close: () => void;
  go: (to: Destination) => void;
  mode: Mode;
  setMode: (m: Mode) => void;
}) {
  const system = useColorScheme();
  const dark =
    mode === "Dark" || (mode === "System default" && system === "dark");
  const bg = dark ? "#211D24" : c.ivory,
    ink = dark ? "#FFF9F4" : c.ink,
    muted = dark ? "#D5CAD6" : c.muted,
    accent = dark ? c.peach : c.plum,
    line = dark ? "#433B45" : "#E9DFDB";
  const [expanded, expand] = useState(false);
  const progress = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  const head = useRef<React.ComponentRef<typeof View>>(null);
  const list = useRef<React.ComponentRef<typeof ScrollView>>(null);
  function dismiss(after = close) {
    if (reduce) return after();
    Animated.timing(progress, {
      toValue: 0,
      duration: 170,
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      if (finished) after();
    });
  }
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      g.dx < -14 && Math.abs(g.dy) < -g.dx / 2,
    onPanResponderRelease: (_, g) => {
      if (g.dx < -45) dismiss();
    },
  });
  useEffect(() => {
    if (!reduce)
      Animated.timing(progress, {
        toValue: 1,
        duration: 235,
        useNativeDriver: Platform.OS !== "web",
      }).start();
    if (Platform.OS === "web") {
      const trigger = document.activeElement;
      const panel = (head.current as unknown as HTMLElement)?.closest(
        "[data-testid=account-panel]",
      );
      const background = panel?.previousElementSibling as HTMLElement | null;
      if (panel instanceof HTMLElement) {
        panel.tabIndex = -1;
        panel.focus();
      }
      if (background) background.inert = true;
      return () => {
        if (background) background.inert = false;
        if (trigger instanceof HTMLElement) trigger.focus();
      };
    }
  }, [progress, reduce]);
  useEffect(() => {
    const sub =
      Platform.OS === "web"
        ? undefined
        : BackHandler.addEventListener("hardwareBackPress", () => {
            close();
            return true;
          });
    if (typeof document === "undefined") return () => sub?.remove();
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", escape);
    return () => {
      sub?.remove();
      document.removeEventListener("keydown", escape);
    };
  }, [close]);
  return (
    <View
      testID="account-panel"
      style={StyleSheet.absoluteFill}
      accessibilityViewIsModal
      {...swipe.panHandlers}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: "#1F1226",
            opacity: Animated.multiply(progress, 0.49),
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss backdrop"
          style={s.fill}
          onPress={() => dismiss()}
        />
      </Animated.View>
      <Animated.View
        style={{
          width: "82%",
          maxWidth: 380,
          flex: 1,
          backgroundColor: bg,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [-390, 0],
              }),
            },
          ],
        }}
      >
        <View
          style={[
            s.row,
            {
              paddingLeft: 18,
              paddingRight: 8,
              paddingVertical: 16,
              gap: 10,
              borderBottomWidth: 1,
              borderBottomColor: line,
            },
          ]}
        >
          <View
            style={{
              borderWidth: 2,
              borderColor: c.peach,
              borderRadius: 40,
              padding: 2,
            }}
          >
            <Avatar name={user.name} photo={user.photo} size={48} />
          </View>
          <View style={[s.fill, { gap: 3 }]}>
            <Text style={[ui.heading, { fontSize: 18, color: ink }]}>
              {user.name}
            </Text>
            <Text style={[ui.body, { fontSize: 13, color: muted }]}>
              {count
                ? "Pet parent · " + count + (count === 1 ? " pet" : " pets")
                : "Pet lover"}
            </Text>
          </View>
          <Pressable
            ref={head}
            accessibilityRole="button"
            accessibilityLabel="Close profile drawer"
            onPress={() => dismiss()}
            style={({ pressed }) => [
              s.center,
              {
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: pressed ? (dark ? "#483640" : c.blush) : bg,
              },
            ]}
          >
            <Icon name="close" width={23} color={accent} />
          </Pressable>
        </View>
        <ScrollView
          ref={list}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          onContentSizeChange={() => {
            if (expanded) list.current?.scrollToEnd({ animated: !reduce });
          }}
        >
          {items.map(([label, icon]) => {
            const appearance = label === "Appearance",
              logout = label === "Log out",
              color = logout ? (dark ? "#FFB3AB" : c.error) : ink;
            return (
              <View key={label} style={{ flexGrow: 1 }}>
                <Pressable
                  accessibilityLabel={label}
                  accessibilityRole="button"
                  accessibilityState={appearance ? { expanded } : undefined}
                  onPress={() =>
                    appearance ? expand(!expanded) : dismiss(() => go(label))
                  }
                  style={({ pressed }) => ({
                    flexGrow: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingLeft: 20,
                    gap: 16,
                    backgroundColor:
                      pressed || (appearance && expanded)
                        ? dark
                          ? "#463341"
                          : c.blush
                        : bg,
                  })}
                >
                  <Icon
                    name={icon}
                    width={21}
                    color={logout ? color : accent}
                  />
                  <View
                    style={[
                      s.row,
                      {
                        flex: 1,
                        minHeight: 48,
                        paddingVertical: 9,
                        paddingRight: 17,
                        borderBottomColor: line,
                        borderBottomWidth: logout ? 0 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        ui.body,
                        {
                          color,
                          flex: 1,
                          fontFamily: "InterBold",
                          fontSize: 16,
                        },
                      ]}
                    >
                      {label}
                    </Text>
                    {appearance && (
                      <Text style={[ui.body, { fontSize: 13, color: muted }]}>
                        {mode === "System default" ? "Auto" : mode}
                      </Text>
                    )}
                    {!logout && (
                      <Icon
                        name={appearance ? "down" : "next"}
                        width={17}
                        color={muted}
                      />
                    )}
                  </View>
                </Pressable>
                {appearance &&
                  expanded &&
                  modes.map((m) => (
                    <Pressable
                      key={m}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: m === mode }}
                      onPress={() => {
                        setMode(m);
                        expand(false);
                      }}
                      style={[
                        s.row,
                        {
                          paddingLeft: 56,
                          paddingRight: 18,
                          minHeight: 48,
                          backgroundColor:
                            m === mode ? (dark ? "#463341" : c.blush) : bg,
                        },
                      ]}
                    >
                      <Text style={[ui.body, { flex: 1, color: ink }]}>
                        {m}
                      </Text>
                      {m === mode && <Icon name="check" color={accent} />}
                    </Pressable>
                  ))}
              </View>
            );
          })}
          <Text
            style={[
              ui.body,
              {
                fontSize: 12,
                textAlign: "center",
                paddingVertical: 15,
                color: muted,
              },
            ]}
          >
            M1.1 · Account preview
          </Text>
        </ScrollView>
      </Animated.View>
    </View>
  );
}
