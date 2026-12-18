import { useEffect, useState } from "react";
import { View, Text, Image } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import { Action, Copy, Input, Logo, Title, Toggle, pictures, s } from "./Kit";
export type Entry =
  | "Splash"
  | "Welcome"
  | "Intro"
  | "Sign up"
  | "Sign in"
  | "Reset password"
  | "Check email";
export function Welcome({
  screen,
  go,
  start,
  reduce,
}: {
  screen: Entry;
  go: (v: Entry) => void;
  start: (name?: string) => void;
  reduce: boolean;
}) {
  const [name, setName] = useState("Lola A."),
    [consent, setConsent] = useState(false),
    [code, setCode] = useState(""),
    [reset, setReset] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (screen === "Splash") {
      const t = setTimeout(() => go("Welcome"), reduce ? 100 : 1050);
      return () => clearTimeout(t);
    }
  }, [screen, go, reduce]);
  function change(next: Entry) {
    setError("");
    setCode("");
    go(next);
  }
  if (screen === "Splash")
    return (
      <View style={[s.fill, s.center, { backgroundColor: c.plum, gap: 28 }]}>
        <Icon name="paw" color={c.peach} width={88} />
        <Logo light />
      </View>
    );
  if (screen === "Welcome" || screen === "Intro") {
    const intro = screen === "Intro";
    return (
      <View style={{ flexGrow: 1, backgroundColor: c.ivory }}>
        <View style={{ flexGrow: 1, minHeight: 270 }}>
          <Image
            source={intro ? pictures.sofa : pictures.garden}
            accessible
            accessibilityLabel={
              intro
                ? "A kitten on a sofa"
                : "A woman and her dog enjoying the garden"
            }
            style={{ position: "absolute", width: "100%", height: "100%" }}
          />
          <View
            style={{
              paddingHorizontal: 26,
              paddingTop: 24,
              paddingBottom: 78,
              backgroundImage:
                "linear-gradient(180deg, rgba(30, 16, 35, 0.78) 0%, rgba(30, 16, 35, 0.57) 38%, rgba(30, 16, 35, 0) 100%)",
            }}
          >
            <Logo light />
          </View>
        </View>
        <View
          style={{
            borderTopLeftRadius: 36,
            borderTopRightRadius: 36,
            marginTop: -32,
            padding: 26,
            backgroundColor: c.ivory,
            gap: 15,
          }}
        >
          <View style={s.row}>
            {[false, true].map((i) => (
              <View
                key={String(i)}
                style={{
                  width: i === intro ? 32 : 8,
                  height: 7,
                  borderRadius: 8,
                  backgroundColor: i === intro ? c.terracotta : c.blush,
                }}
              />
            ))}
          </View>
          <Text
            accessibilityRole="header"
            style={[s.title, { fontSize: 38, lineHeight: 45 }]}
          >
            {intro
              ? "Every pet lover belongs."
              : "Life with pets,\nbetter together."}
          </Text>
          <Copy>
            {intro
              ? "Join the conversation with or without a pet. You decide which pet details to share."
              : "Share everyday moments, meet other pet lovers and keep your pets close."}
          </Copy>
          <Button
            label={intro ? "Create account" : "Get started"}
            onPress={() => change(intro ? "Sign up" : "Intro")}
          />
          <Action
            label={intro ? "Back" : "Already a member? Sign in"}
            onPress={() => change(intro ? "Welcome" : "Sign in")}
          />
        </View>
      </View>
    );
  }
  const signup = screen === "Sign up",
    verify = screen === "Check email",
    recover = screen === "Reset password";
  return (
    <View style={s.pad}>
      <Action
        style={{ alignSelf: "flex-start" }}
        icon="back"
        label="Back"
        onPress={() =>
          change(
            verify
              ? reset
                ? "Reset password"
                : "Sign up"
              : recover
                ? "Sign in"
                : signup
                  ? "Intro"
                  : "Welcome",
          )
        }
      />
      <Title>{screen}</Title>
      <Copy>
        {verify
          ? "Enter the sample code for lola@example.test. Try 123456 to continue."
          : recover
            ? "We’ll simulate a recovery email. No email will be sent."
            : "Use the sample account. No real credentials are needed."}
      </Copy>
      {signup && <Input label="Display name" value={name} set={setName} />}
      {verify ? (
        <Input label="Verification code" value={code} set={setCode} />
      ) : (
        <View style={ui.card}>
          <Text style={ui.label}>lola@example.test</Text>
          {!recover && <Copy small>Sample password ••••••••</Copy>}
        </View>
      )}
      {signup && (
        <>
          <Copy small>
            Your display name appears on public posts. Pet profiles start
            private. Use fictional details only.
          </Copy>
          <Toggle
            label="I agree to the sample terms and privacy notice"
            on={consent}
            toggle={() => setConsent(!consent)}
          />
        </>
      )}
      {!!error && (
        <Text
          accessibilityRole="alert"
          style={[
            ui.label,
            {
              color: error.startsWith("Sample password reset")
                ? c.success
                : c.error,
            },
          ]}
        >
          {error}
        </Text>
      )}
      <Button
        label={
          signup
            ? "Continue"
            : recover
              ? "Send reset code"
              : verify
                ? reset
                  ? "Reset sample password"
                  : "Verify email"
                : "Sign in"
        }
        onPress={() => {
          if (signup && (!consent || !name.trim()))
            return setError("Add a display name and accept the sample terms.");
          if (signup || recover) {
            setReset(recover);
            change("Check email");
          } else if (verify && code !== "123456")
            setError("Invalid or expired code. Try 123456.");
          else if (verify && reset) {
            change("Sign in");
            setError("Sample password reset. You can sign in.");
          } else start(verify ? name.trim() : undefined);
        }}
      />
      {screen === "Sign in" && (
        <Action
          label="Forgot password?"
          onPress={() => change("Reset password")}
        />
      )}
    </View>
  );
}
