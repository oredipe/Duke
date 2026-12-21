import { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  Switch,
  Pressable,
  ActivityIndicator,
  Alert,
  AccessibilityInfo,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect } from "expo-router";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import {
  colors as c,
  examples,
  feedback,
  fieldError,
  navigation,
  canCreate,
  navStyles,
  type Destination,
  accountPaths,
  settings,
  space,
  target,
  type as sizes,
  type Example,
} from "@duke/design";
import { Button, Icon, Field, Notice, ui } from "../ui/Grove";
export default function System() {
  return __DEV__ ? <Gallery /> : <Redirect href="/" />;
}
const initial = { name: "Milo", species: "Dog", visible: false };
function Gallery() {
  const [loaded, error] = useFonts({
    Inter: Inter_400Regular,
    InterBold: Inter_600SemiBold,
    Jakarta: PlusJakartaSans_700Bold,
  });
  const [profile, save] = useState(initial),
    [draft, edit] = useState(initial);
  const [stage, set] = useState<"idle" | "busy" | "done" | "invalid">("idle");
  const [nav, choose] = useState<Destination>("Home"),
    [mode, setMode] = useState<(typeof navStyles)[number]>("Glide"),
    [example, show] = useState<Example>("Error");
  const busy = stage === "busy";
  const [tone, title, description] = feedback[example];
  function change(values: Partial<typeof initial>) {
    set("idle");
    edit({ ...draft, ...values });
  }
  useEffect(() => {
    if (stage !== "busy") return;
    const t = setTimeout(() => {
      save({ ...draft, name: draft.name.trim() });
      set("done");
      AccessibilityInfo.announceForAccessibility("Profile saved in preview");
    }, 850);
    return () => clearTimeout(t);
  }, [stage, draft]);
  if (error) return <Text>Fonts couldn’t load. Reopen the gallery.</Text>;
  if (!loaded)
    return (
      <ActivityIndicator accessibilityLabel="Loading fonts" color={c.plum} />
    );
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: c.ivory }}
      edges={["left", "right", "bottom"]}
    >
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: space.lg,
          gap: space.lg,
          width: "100%",
          maxWidth: 620,
          alignSelf: "center",
        }}
      >
        <View style={ui.row}>
          <Icon name="paw" width={34} />
          <Text style={ui.title}>Pendoya</Text>
        </View>
        <Text style={ui.body}>Development preview · Sample data only</Text>
        <View style={ui.card}>
          <Text accessibilityRole="header" style={ui.heading}>
            Form controls
          </Text>
          <Field
            label="Pet name"
            value={draft.name}
            editable={!busy}
            onChangeText={(name) => change({ name })}
            maxLength={28}
            error={stage === "invalid" ? fieldError(draft.name) : undefined}
          />
          <Text style={ui.label}>Species</Text>
          <View style={ui.row}>
            {["Dog", "Cat"].map((species) => (
              <Button
                key={species}
                selected={draft.species === species}
                label={species}
                disabled={busy}
                onPress={() => change({ species })}
              />
            ))}
          </View>
          <Pressable
            disabled={busy}
            accessibilityRole="switch"
            accessibilityState={{ checked: draft.visible, disabled: busy }}
            accessibilityLabel="Public profile"
            onPress={() => change({ visible: !draft.visible })}
            style={[
              ui.row,
              { minHeight: target, justifyContent: "space-between" },
            ]}
          >
            <Text style={ui.label}>Public profile</Text>
            <Switch
              accessible={false}
              pointerEvents="none"
              value={draft.visible}
              trackColor={{ true: c.plum }}
            />
          </Pressable>
          <View style={ui.row}>
            <Button
              label="Save changes"
              busy={busy}
              onPress={() => {
                const message = fieldError(draft.name);
                if (message)
                  AccessibilityInfo.announceForAccessibility(message);
                set(message ? "invalid" : "busy");
              }}
            />
            <Button
              secondary
              label="Cancel"
              disabled={busy}
              onPress={() => change(profile)}
            />
          </View>
          {stage === "done" && (
            <Notice
              tone="success"
              title="Profile saved"
              description="Only this preview has changed."
            />
          )}
        </View>
        <View style={ui.card}>
          <Text style={ui.heading} accessibilityRole="header">
            Profile card
          </Text>
          <Text style={ui.title}>{profile.name}</Text>
          <Text style={ui.body}>
            {profile.species} · {profile.visible ? "Public" : "Private"}
          </Text>
          <Button
            secondary
            disabled={busy}
            label="Reset example"
            onPress={() =>
              Alert.alert(
                "Reset this example?",
                "Your preview edits will be cleared.",
                [
                  { text: "Keep editing", style: "cancel" },
                  {
                    text: "Reset profile",
                    style: "destructive",
                    onPress: () => {
                      change(initial);
                      save(initial);
                    },
                  },
                ],
              )
            }
          />
        </View>
        <View style={ui.card}>
          <Text style={ui.heading} accessibilityRole="header">
            Mobile navigation
          </Text>

          <View style={ui.row}>
            {navStyles.map((v) => (
              <Button
                key={v}
                label={v}
                selected={mode === v}
                onPress={() => setMode(v)}
              />
            ))}
          </View>
          <View style={[ui.row, { justifyContent: "space-between" }]}>
            {canCreate(nav) ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create post"
                style={{
                  width: target,
                  height: target,
                  justifyContent: "center",
                  alignItems: "center",
                }}
                onPress={() =>
                  Alert.alert(
                    "Create post",
                    "Post composer preview in Community",
                  )
                }
              >
                <Icon name="plus" width={26} />
              </Pressable>
            ) : (
              <View style={{ width: target }} />
            )}
            <Text style={ui.heading}>{nav === "Home" ? "Pendoya" : nav}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open account"
              style={{
                width: target,
                height: target,
                justifyContent: "center",
                alignItems: "center",
                borderRadius: target,
                backgroundColor: c.lilac,
              }}
              onPress={() =>
                Alert.alert("Account", "Ada Okafor", [
                  ...accountPaths.map((path) => ({
                    text: path,
                    onPress: () =>
                      Alert.alert(
                        path,
                        path === "Settings"
                          ? settings.join(" · ")
                          : "Photo · Display name · Bio",
                      ),
                  })),
                  { text: "Close", style: "cancel" },
                ])
              }
            >
              <Text style={ui.label}>AO</Text>
            </Pressable>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              borderRadius: 32,
              padding: 6,
              backgroundColor: mode === "Glide" ? c.plum : c.ivory,
            }}
          >
            {navigation.map(([icon, label]) => {
              const selected = nav === label,
                glide = mode === "Glide";
              const color = glide
                ? selected
                  ? c.plum
                  : c.surface
                : selected
                  ? c.ink
                  : c.plum;
              return (
                <Pressable
                  key={icon}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityState={{ selected }}
                  onPress={() => choose(label)}
                  style={{
                    minHeight: target,
                    minWidth: target,
                    flexBasis: target,
                    flexGrow: selected && glide ? 3 : 1,
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: glide ? "row" : "column",
                    flexWrap: "wrap",
                    gap: 3,
                    borderRadius: 28,
                    padding: 3,
                    backgroundColor: selected
                      ? glide
                        ? c.lilac
                        : c.peach
                      : "transparent",
                    borderWidth: 1,
                    borderColor:
                      selected && !glide ? c.terracotta : "transparent",
                  }}
                >
                  <Icon name={icon} color={color} />
                  {(!glide || selected) && (
                    <Text style={[ui.label, { fontSize: 11, color }]}>
                      {label}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
          <Button label="Disabled" disabled />
        </View>
        <View style={ui.card}>
          <Text style={ui.heading} accessibilityRole="header">
            Feedback states
          </Text>
          <View style={ui.row}>
            {examples.map((label) => (
              <Button
                key={label}
                label={label}
                selected={label === example}
                onPress={() => show(label)}
              />
            ))}
          </View>
          <Notice tone={tone} title={title} description={description} />
          {example === "Error" && (
            <Button label="Try again" onPress={() => show("Success")} />
          )}
        </View>
        <View style={ui.card}>
          <Text style={ui.heading} accessibilityRole="header">
            Foundations
          </Text>
          {(
            [
              "peach",
              "plum",
              "lilac",
              "blush",
              "ivory",
              "ink",
              "terracotta",
            ] as const
          ).map((k) => (
            <Text
              key={k}
              style={[
                ui.label,
                {
                  padding: space.lg,
                  borderRadius: 12,
                  backgroundColor: c[k],
                  color:
                    k === "plum" || k === "terracotta" || k === "ink"
                      ? c.surface
                      : c.ink,
                },
              ]}
            >
              {k} · {c[k]}
            </Text>
          ))}
          {Object.entries(sizes).map(([name, size]) => (
            <Text
              key={name}
              style={[size >= 20 ? ui.title : ui.body, { fontSize: size }]}
            >
              {name} · {size}
            </Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
