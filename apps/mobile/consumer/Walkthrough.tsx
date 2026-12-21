import {
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import { Action, pictures, s } from "./Kit";
import type { Entry } from "./Welcome";

const slides = {
  Welcome: {
    title: "Life with pets,\nbetter together.",
    copy: "Share the little moments and meet people who love pets as much as you do.",
    photos: ["garden", "flowers", "jump"],
    background: c.ivory,
    accent: c.blush,
    icon: "heartFilled",
  },
  Care: {
    title: "Everyday care,\nall in one place.",
    copy: "Find a nearby clinic, keep track of appointments and order pet supplies.",
    photos: ["rain", "nap", "bunny"],
    background: c.lilac,
    accent: c.surface,
    icon: "calendar",
  },
  Intro: {
    title: "Every pet lover\nbelongs here.",
    copy: "Add your pets or join without one. You choose what to share.",
    photos: ["cuddles", "kitten", "corgi"],
    background: c.ivory,
    accent: c.lilac,
    icon: "chat",
  },
} as const;

function Arrow({
  back = false,
  onPress,
}: {
  back?: boolean;
  onPress: () => void;
}) {
  const color = back ? c.plum : c.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={back ? "Previous slide" : "Next slide"}
      onPress={onPress}
      style={({ pressed }) => [
        s.center,
        {
          width: 56,
          height: 56,
          borderRadius: 28,
          borderWidth: 1,
          borderColor: c.plum,
          backgroundColor: back ? "transparent" : c.plum,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={{
          width: 22,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: back ? "180deg" : "0deg" }],
        }}
      >
        <View
          style={{
            position: "absolute",
            right: 1,
            top: -6,
            width: 14,
            height: 14,
            borderTopWidth: 2,
            borderRightWidth: 2,
            borderColor: color,
            transform: [{ rotate: "45deg" }],
          }}
        />
      </View>
    </Pressable>
  );
}

export function Walkthrough({
  screen,
  go,
}: {
  screen: keyof typeof slides;
  go: (next: Entry) => void;
}) {
  const { height, width } = useWindowDimensions();
  const compact = height < 760 || width < 360;
  const slide = slides[screen];
  const last = screen === "Intro";
  const index = Object.keys(slides).indexOf(screen);
  const back = screen !== "Welcome" && (
    <Arrow back onPress={() => go(last ? "Care" : "Welcome")} />
  );
  const flip = screen === "Care";
  return (
    <View
      style={{
        flexGrow: 1,
        backgroundColor: slide.background,
        paddingVertical: compact ? 18 : 32,
        paddingHorizontal: compact ? 20 : 28,
        gap: compact ? 16 : 26,
      }}
    >
      <View key={screen} aria-hidden style={[s.center, { flexGrow: 1 }]}>
        <View
          style={{
            width: "100%",
            maxWidth: Math.min(
              342,
              Math.max(188, (height - (last ? 420 : 335)) * 0.9),
            ),
            aspectRatio: 1,
          }}
        >
          <View
            style={{
              position: "absolute",
              width: "94%",
              height: "94%",
              left: "3%",
              top: "3%",
              borderRadius: 200,
              backgroundColor: slide.accent,
            }}
          />
          {slide.photos.map((photo, i) => {
            const [left, size, angle] =
              i === 0
                ? ([14, 72, -6] as const)
                : i === 1
                  ? ([0, flip ? 28 : 34, 9] as const)
                  : last
                    ? ([0, 36, -12] as const)
                    : ([61, 39, 11] as const);
            return (
              <View
                key={photo}
                style={{
                  position: "absolute",
                  left: `${flip ? 100 - left - size : left}%`,
                  top: i === 0 ? "9%" : i === 1 ? "0%" : "57%",
                  width: `${size}%`,
                  aspectRatio: i === 0 ? 0.86 : 1,
                  transform: [{ rotate: `${angle * (flip ? -1 : 1)}deg` }],
                  padding: 4,
                  borderRadius: i === 0 ? 38 : 24,
                  backgroundColor: c.surface,
                  boxShadow: "0 8px 18px rgba(65,36,57,0.15)",
                }}
              >
                <Image
                  source={pictures[photo]}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: i === 0 ? 34 : 20,
                  }}
                />
              </View>
            );
          })}
          <View
            style={[
              s.center,
              {
                position: "absolute",
                top: "4%",
                left: flip ? "10%" : "73%",
                width: "17%",
                aspectRatio: 1,
                borderRadius: 50,
                backgroundColor: c.peach,
                transform: [{ rotate: "12deg" }],
              },
            ]}
          >
            <Icon name={slide.icon} color={c.plum} width={compact ? 21 : 27} />
          </View>
        </View>
      </View>
      <View accessibilityLiveRegion="polite" style={s.stack}>
        <Text
          accessibilityRole="header"
          style={[s.title, !compact && { fontSize: 39, lineHeight: 47 }]}
        >
          {slide.title}
        </Text>
        <Text style={[ui.body, { lineHeight: 24 }]}>{slide.copy}</Text>
      </View>
      <View style={[s.row, { justifyContent: "space-between" }]}>
        <View
          accessible
          accessibilityLabel={`Slide ${index + 1} of 3`}
          style={s.row}
        >
          {Object.keys(slides).map((key) => (
            <View
              key={key}
              style={{
                width: key === screen ? 28 : 8,
                height: 8,
                borderRadius: 8,
                backgroundColor: c.plum,
                opacity: key === screen ? 1 : 0.28,
              }}
            />
          ))}
        </View>
        <View style={[s.row, { gap: 14 }]}>
          {back}
          {!last && <Arrow onPress={() => go(flip ? "Intro" : "Care")} />}
        </View>
      </View>
      {last && (
        <View style={{ gap: 6 }}>
          <Button label="Create account" onPress={() => go("Sign up")} />
          <Action
            label="Already a member? Sign in"
            onPress={() => go("Sign in")}
          />
        </View>
      )}
    </View>
  );
}
