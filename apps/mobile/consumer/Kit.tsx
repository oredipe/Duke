import { photoLabel } from "./communityLabels";
import { DockSurface } from "./DockSurface";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import {
  Animated,
  Platform,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors as c, navigation } from "@duke/design";
import { Icon, ui } from "../ui/Grove";
import { type Attachment, type Photo } from "./model";
/* eslint-disable @typescript-eslint/no-require-imports */
export const pictures: Record<Photo, number> = {
  ride: require("./explore/0.jpg"),
  flowers: require("./explore/1.jpg"),
  cuddles: require("./explore/2.jpg"),
  bunny: require("./explore/3.jpg"),
  rain: require("./explore/4.jpg"),
  nap: require("./explore/5.jpg"),
  waves: require("./explore/6.jpg"),
  parakeet: require("./explore/7.jpg"),
  kitten: require("./explore/8.jpg"),
  corgi: require("./explore/9.jpg"),
  berry: require("./explore/10.jpg"),
  sun: require("./explore/11.jpg"),
  garden: require("./garden.jpg"),
  sofa: require("./sofa.jpg"),
  jump: require("./jump.jpg"),
};
/* eslint-enable @typescript-eslint/no-require-imports */
export const s = StyleSheet.create({
  pad: { padding: 20, gap: 16 },
  stack: { gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  fill: { flex: 1 },
  center: { justifyContent: "center", alignItems: "center" },
  small: { ...ui.body, color: c.muted, fontSize: 13, lineHeight: 19 },
  title: { ...ui.title, fontSize: 32, letterSpacing: -1.3, lineHeight: 40 },
  line: { borderBottomWidth: 1, borderColor: c.line },
  pill: { borderRadius: 99, backgroundColor: c.lilac, paddingHorizontal: 16 },
  shadow: { boxShadow: "0px 6px 24px rgba(89,58,98,0.14)" },
});
export function Copy({
  children,
  small = false,
}: {
  children: ReactNode;
  small?: boolean;
}) {
  return (
    <Text style={small ? s.small : [ui.body, { lineHeight: 23 }]}>
      {children}
    </Text>
  );
}
export function Title({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={s.title}>
      {children}
    </Text>
  );
}
export function Action({
  accessibleName,
  expanded,
  label,
  icon,
  onPress,
  selected,
  danger,
  children,
  style,
}: {
  accessibleName?: string;
  expanded?: boolean;
  label: string;
  icon?: ComponentProps<typeof Icon>["name"];
  onPress: () => void;
  selected?: boolean;
  danger?: boolean;
  children?: ReactNode;
  style?: ComponentProps<typeof View>["style"];
}) {
  const color = danger ? c.error : c.plum;
  return (
    <Pressable
      accessibilityLabel={accessibleName ?? label}
      accessibilityRole="button"
      accessibilityState={{ selected, expanded }}
      aria-pressed={selected}
      aria-expanded={expanded}
      onPress={onPress}
      style={({ pressed }) => [
        s.row,
        s.center,
        { minHeight: 48, minWidth: 48, opacity: pressed ? 0.58 : 1 },
        style,
      ]}
    >
      {icon && <Icon name={icon} color={color} />}
      {children ??
        (!icon && (
          <Text style={[ui.label, { color, textAlign: "center" }]}>
            {label}
          </Text>
        ))}
    </Pressable>
  );
}
export function Logo({ light = false }: { light?: boolean }) {
  const color = light ? c.ivory : c.plum;
  return (
    <View style={s.row}>
      <Icon name="paw" width={27} color={light ? c.peach : c.terracotta} />
      <Text style={[ui.title, { color, letterSpacing: -1.1 }]}>Pendoya</Text>
    </View>
  );
}
export function SearchField({
  label,
  value,
  onChangeText,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const field = useRef<React.ComponentRef<typeof TextInput>>(null);
  return (
    <View
      style={[
        s.row,
        {
          borderRadius: 28,
          paddingLeft: 16,
          backgroundColor: focused ? c.surface : c.subtle,
        },
      ]}
    >
      <Icon name="search" width={20} color={focused ? c.plum : c.muted} />
      <TextInput
        ref={field}
        autoFocus={autoFocus}
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={c.muted}
        returnKeyType="search"
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          s.fill,
          ui.body,
          {
            minHeight: 48,
            fontSize: 15,
            paddingRight: 8,
            ...(Platform.OS === "web" ? { outline: "none" } : {}),
          },
        ]}
      />
      {!!value && (
        <Action
          icon="close"
          label="Clear search"
          onPress={() => {
            onChangeText("");
            field.current?.focus();
          }}
        />
      )}
      {focused && (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: 28, borderWidth: 2, borderColor: c.plum },
          ]}
        />
      )}
    </View>
  );
}
export function Input({
  autoFocus = false,
  label,
  value,
  set,
  secure = false,
  lines = 1,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  secure?: boolean;
  lines?: number;
  autoFocus?: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoFocus={autoFocus}
        value={value}
        secureTextEntry={secure}
        autoComplete={secure ? "off" : undefined}
        onChangeText={set}
        maxLength={lines > 1 ? 500 : 80}
        multiline={lines > 1}
        style={[
          ui.body,
          {
            backgroundColor: c.surface,
            padding: 12,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: c.border,
            minHeight: lines * 22 + 26,
          },
        ]}
      />
    </View>
  );
}
export function Toggle({
  label,
  on,
  toggle,
}: {
  label: string;
  on: boolean;
  toggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      aria-checked={on}
      onPress={toggle}
      style={[s.row, { minHeight: 48 }]}
    >
      <Text style={[ui.label, s.fill]}>{label}</Text>
      <View
        style={{
          backgroundColor: on ? c.plum : c.border,
          padding: 3,
          width: 46,
          borderRadius: 25,
          alignItems: on ? "flex-end" : "flex-start",
        }}
      >
        <View
          style={{
            backgroundColor: c.surface,
            borderRadius: 22,
            width: 22,
            height: 22,
          }}
        />
      </View>
    </Pressable>
  );
}
export function Avatar({
  photo,
  size = 38,
  name,
}: {
  photo?: Photo;
  size?: number;
  name: string;
}) {
  return photo ? (
    <Image
      source={pictures[photo]}
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  ) : (
    <View
      style={[
        s.center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: c.lilac,
        },
      ]}
    >
      <Text style={ui.label}>{name.slice(0, 1)}</Text>
    </View>
  );
}
export function Picker({
  selected,
  choose,
}: {
  selected: Photo[];
  choose: (p: Photo) => void;
}) {
  return (
    <View style={s.row}>
      {(["garden", "jump", "sofa"] as const).map((p) => {
        const i = selected.indexOf(p);
        return (
          <Action
            key={p}
            label={"Choose " + p}
            selected={i >= 0}
            onPress={() => choose(p)}
            style={s.fill}
          >
            <View style={{ width: "100%", aspectRatio: 1 }}>
              <Image
                source={pictures[p]}
                style={{ width: "100%", height: "100%", borderRadius: 16 }}
              />
            </View>
            {i >= 0 && (
              <View
                style={[
                  s.center,
                  {
                    position: "absolute",
                    right: 6,
                    top: 6,
                    width: 26,
                    height: 26,
                    borderRadius: 20,
                    backgroundColor: c.plum,
                  },
                ]}
              >
                <Text style={[ui.label, { color: c.surface }]}>{i + 1}</Text>
              </View>
            )}
          </Action>
        );
      })}
    </View>
  );
}
export function Carousel({
  media,
  compact = false,
}: {
  media: Attachment[];
  compact?: boolean;
}) {
  const [index, set] = useState(0),
    position = index < media.length ? index : 0,
    current = media[position];
  if (!current) return null;
  return (
    <View>
      <View
        style={{
          width: "100%",
          overflow: "hidden",
          borderRadius: 18,
          aspectRatio: compact
            ? 1.35
            : ["garden", "jump", "sofa"].includes(current.photo)
              ? 1.1
              : 0.75,
        }}
      >
        <Image
          source={pictures[current.photo]}
          accessibilityLabel={photoLabel(current.alt, position, media.length)}
          accessible
          style={{
            width: "100%",
            height: compact && current.photo === "jump" ? "125%" : "100%",
          }}
        />
      </View>
      {media.length > 1 && (
        <View
          style={[
            s.row,
            s.center,
            {
              position: "absolute",
              bottom: 10,
              alignSelf: "center",
              backgroundColor: c.ivory,
              borderRadius: 48,
            },
          ]}
        >
          <Action
            icon="back"
            label="Previous photo"
            onPress={() => set((position + media.length - 1) % media.length)}
          />
          <Text
            style={s.small}
            accessibilityLiveRegion="polite"
            aria-live="polite"
            accessibilityLabel={`Photo ${position + 1} of ${media.length}`}
          >
            {position + 1} / {media.length}
          </Text>
          <Action
            label="Next photo"
            icon="next"
            onPress={() => set((position + 1) % media.length)}
          />
        </View>
      )}
    </View>
  );
}
export function Dock({
  tab,
  select,
  reduce,
}: {
  tab: number;
  select: (v: number) => void;
  reduce: boolean;
}) {
  const position = useRef(new Animated.Value(tab)).current;
  useEffect(() => {
    const animation = Animated.timing(position, {
      toValue: tab,
      duration: reduce ? 0 : 210,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [position, reduce, tab]);
  return (
    <View
      style={[
        s.shadow,
        {
          margin: 8,
          marginTop: 4,
          borderRadius: 48,
          padding: 4,
          borderWidth: 1,
          borderColor: "transparent",
        },
      ]}
    >
      <DockSurface />
      <View style={{ flexDirection: "row" }}>
        <Animated.View
          nativeID="pendoyaDockSelection"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: position.interpolate({
              inputRange: [0, 1, 2, 3, 4],
              outputRange: ["18%", "18%", "28%", "18%", "18%"],
            }),
            left: position.interpolate({
              inputRange: [0, 1, 2, 3, 4],
              outputRange: ["0%", "18%", "36%", "64%", "82%"],
            }),
            backgroundColor: c.peach,
            borderWidth: 1,
            borderColor: c.terracotta,
            borderRadius: 40,
          }}
        />
        {navigation.map(([icon, name], i) => (
          <Action
            key={name}
            label={name}
            selected={tab === i}
            onPress={() => select(i)}
            style={{
              width: i === 2 ? "28%" : "18%",
              flexDirection: "column",
              gap: 3,
              minHeight: 56,
            }}
          >
            <Icon name={icon} color={tab === i ? c.ink : c.plum} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                ui.label,
                { fontSize: 11, color: tab === i ? c.ink : c.plum },
              ]}
            >
              {name}
            </Text>
          </Action>
        ))}
      </View>
    </View>
  );
}
