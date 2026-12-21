import { useEffect, useState, useRef } from "react";
import {
  BackHandler,
  Platform,
  Pressable,
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";
import { colors as c } from "@duke/design";
import { Button, ui } from "../../ui/Grove";
import { Action, s } from "../Kit";
import { clinics, listed, defaults, findClinics, type Criteria } from "./model";
import type { useClinics } from "./Clinics";

type Care = ReturnType<typeof useClinics>;
export function FilterButton({ care }: { care: Care }) {
  const count = Object.values(care.criteria).filter(Boolean).length;
  return (
    <Action
      label={count ? "Filter clinics, " + count + " applied" : "Filter clinics"}
      onPress={() => care.expand(true)}
      style={{ backgroundColor: c.subtle, borderRadius: 24 }}
    >
      <View style={{ gap: 5 }}>
        {[4, 12, 5].map((left) => (
          <View
            key={left}
            style={{
              width: 21,
              height: 2,
              borderRadius: 1,
              backgroundColor: c.plum,
            }}
          >
            <View
              style={{
                position: "absolute",
                top: -2,
                left,
                width: 6,
                height: 6,
                borderRadius: 3,
                borderWidth: 1.6,
                borderColor: c.plum,
                backgroundColor: c.subtle,
              }}
            />
          </View>
        ))}
      </View>
      {count > 0 && (
        <Text
          style={{
            position: "absolute",
            right: -1,
            top: -3,
            borderRadius: 10,
            minWidth: 19,
            lineHeight: 19,
            textAlign: "center",
            backgroundColor: c.peach,
            color: c.ink,
            fontFamily: "InterBold",
            fontSize: 12,
          }}
        >
          {count}
        </Text>
      )}
    </Action>
  );
}
export function Filters({ care }: { care: Care }) {
  const [draft, set] = useState(care.criteria);
  const head = useRef<React.ComponentRef<typeof View>>(null);
  const close = () => care.expand(false);
  const { expand } = care;
  useEffect(() => {
    const back =
      Platform.OS === "android"
        ? BackHandler.addEventListener("hardwareBackPress", () => {
            expand(false);
            return true;
          })
        : undefined;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    if (Platform.OS === "web") {
      head.current?.focus();
      document.addEventListener("keydown", escape);
    }
    return () => {
      back?.remove();
      if (Platform.OS === "web")
        document.removeEventListener("keydown", escape);
    };
  }, [expand]);
  const count = findClinics(care.query, draft).length;
  function group<K extends keyof Criteria>(
    key: K,
    title: string,
    choices: Criteria[K][],
    format: (value: Criteria[K]) => string = String,
  ) {
    return (
      <View style={{ gap: 8 }}>
        <Text style={ui.label}>{title}</Text>
        <View style={[s.row, { flexWrap: "wrap" }]}>
          {choices.map((value) => {
            const active = draft[key] === value;
            return (
              <Action
                key={String(value)}
                label={format(value)}
                selected={active}
                onPress={() =>
                  set({ ...draft, [key]: active ? defaults[key] : value })
                }
                style={{
                  borderRadius: 24,
                  borderWidth: 1,
                  borderColor: active ? c.plum : c.line,
                  paddingHorizontal: 13,
                  backgroundColor: active ? c.lilac : c.surface,
                }}
              >
                <Text
                  style={[
                    ui.label,
                    { fontSize: 14, color: active ? c.plum : c.ink },
                  ]}
                >
                  {format(value)}
                </Text>
              </Action>
            );
          })}
        </View>
      </View>
    );
  }
  return (
    <View
      accessibilityViewIsModal
      style={[
        StyleSheet.absoluteFill,
        { justifyContent: "flex-end", backgroundColor: "rgba(30,17,34,0.42)" },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss filters"
        style={StyleSheet.absoluteFill}
        onPress={close}
      />
      <View
        style={{
          backgroundColor: c.surface,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          maxHeight: "92%",
          paddingBottom: 18,
        }}
      >
        <View
          ref={head}
          tabIndex={-1}
          style={[
            s.row,
            s.line,
            { paddingVertical: 10, paddingLeft: 20, paddingRight: 10 },
          ]}
        >
          <Text accessibilityRole="header" style={[ui.heading, s.fill]}>
            Filter clinics
          </Text>
          <Action label="Close filters" icon="close" onPress={close} />
        </View>
        <ScrollView contentContainerStyle={s.pad}>
          {group("area", "Location", [
            ...new Set(clinics.filter(listed).map((x) => x.area)),
          ])}
          {group("mode", "Consultation type", ["In person", "Video"])}
          {group(
            "fee",
            "Maximum consultation fee",
            [10000, 12000, 15000],
            (value) => "₦" + value.toLocaleString("en-US"),
          )}
          {group(
            "rating",
            "Minimum rating",
            [4.5, 4.8, 4.9],
            (n) => "★ " + n + "+",
          )}
          {group("species", "Pet type", ["Dog", "Cat", "Rabbit"])}
        </ScrollView>
        <View
          style={[s.row, { paddingHorizontal: 20, paddingTop: 10, gap: 20 }]}
        >
          <Action label="Reset" onPress={() => set(defaults)} />
          <View style={s.fill}>
            <Button
              label={
                count
                  ? "Show " + count + (count === 1 ? " clinic" : " clinics")
                  : "No matches"
              }
              disabled={!count}
              onPress={() => {
                care.apply(draft);
                close();
              }}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
