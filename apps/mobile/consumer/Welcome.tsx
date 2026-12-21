import { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import { Action, Copy, Input, Logo, Title, Toggle, s } from "./Kit";
import { Walkthrough } from "./Walkthrough";
export type Entry =
  | "Splash"
  | "Welcome"
  | "Care"
  | "Intro"
  | "Sign up"
  | "Sign in"
  | "Reset password"
  | "New password"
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
  const [email, address] = useState("lola@example.test"),
    [password, type] = useState("Sample123"),
    [expected, remember] = useState("Sample123"),
    [seconds, tick] = useState(0),
    [offline, disconnect] = useState(false);
  useEffect(() => {
    if (!seconds) return;
    const t = setTimeout(() => tick(seconds - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);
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
  if (screen === "Welcome" || screen === "Care" || screen === "Intro")
    return <Walkthrough screen={screen} go={change} />;
  const signup = screen === "Sign up",
    renew = screen === "New password",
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
            renew
              ? "Sign in"
              : verify
                ? reset
                  ? "Reset password"
                  : "Sign up"
                : recover
                  ? "Sign in"
                  : "Intro",
          )
        }
      />
      <Title>{screen}</Title>
      <Copy>
        {verify
          ? reset
            ? "If an account matches that email, we’ll send a reset code."
            : "Check " + email + " for a verification code."
          : renew
            ? "Choose a sample password of at least eight characters."
            : "Preview only. Use fictional details and a made-up password. No email will be sent."}
      </Copy>
      {signup && <Input label="Display name" value={name} set={setName} />}
      {verify ? (
        <>
          <Copy small>Sample code · 123456</Copy>
          <Input label="Verification code" value={code} set={setCode} />
          <Button
            secondary
            disabled={seconds > 0 || offline}
            label={seconds ? "Resend in " + seconds + "s" : "Resend code"}
            onPress={() => {
              tick(30);
              setError("");
              setCode("");
            }}
          />
          <Action
            label="Change email"
            onPress={() => change(reset ? "Reset password" : "Sign up")}
          />
        </>
      ) : (
        <>
          {!renew && <Input label="Email" value={email} set={address} />}
          {!recover && (
            <Input
              secure
              label={renew ? "New sample password" : "Sample password"}
              value={password}
              set={type}
            />
          )}
          {screen === "Sign in" && (
            <Action
              label="Use sample sign-in"
              onPress={() => {
                address("lola@example.test");
                type(expected);
                setError("");
              }}
            />
          )}
        </>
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
          renew
            ? "Save password"
            : signup
              ? "Continue"
              : recover
                ? "Send reset code"
                : verify
                  ? reset
                    ? "Verify code"
                    : "Verify email"
                  : "Sign in"
        }
        onPress={() => {
          if (offline)
            return setError("You’re offline. Reconnect and try again.");
          if (renew) {
            if (password.length < 8)
              return setError("Use at least eight characters.");
            remember(password);
            change("Sign in");
            setError("Sample password reset. You can sign in.");
            return;
          }
          if (!verify && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()))
            return setError("Enter a valid sample email.");
          if (signup && password.length < 8)
            return setError("Use at least eight characters.");
          if (
            screen === "Sign in" &&
            (email.trim().toLowerCase() !== "lola@example.test" ||
              password !== expected)
          )
            return setError("Check your email and password and try again.");
          if (signup && (!consent || !name.trim()))
            return setError("Add a display name and accept the sample terms.");
          if (signup || recover) {
            tick(30);
            setReset(recover);
            change("Check email");
          } else if (verify && code !== "123456")
            setError("Invalid or expired code. Try 123456.");
          else if (verify && reset) {
            type("");
            change("New password");
          } else start(verify ? name.trim() : undefined);
        }}
      />
      <Toggle
        label="Simulate offline"
        on={offline}
        toggle={() => {
          disconnect(!offline);
          setError("");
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
