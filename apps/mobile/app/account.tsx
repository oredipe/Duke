import { PetCare } from "../care/PetCare";
import { example } from "../care/example";
import { careStore } from "@duke/domain";
import { useMemo, useEffect, useState, useRef } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  Platform,
  AppState,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { Button, ui } from "../ui/Grove";
import { Action, Copy, Title, Toggle, s } from "../consumer/Kit";
import { Walkthrough } from "../consumer/Walkthrough";
import {
  callbacks,
  devProject,
  expired,
  profile,
  submitAuth,
  type Mode,
} from "@duke/domain";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Screen } from "../Screen";

const web = Platform.OS === "web";
const key = process.env.EXPO_PUBLIC_PENDOYA_DEV_KEY;
const client =
  __DEV__ && key?.startsWith("sb_publishable_")
    ? createClient(devProject, key, {
        auth: {
          flowType: "pkce",
          detectSessionInUrl: false,
          autoRefreshToken: web,
          persistSession: true,
          storage: web
            ? undefined
            : {
                getItem: SecureStore.getItemAsync,
                setItem: SecureStore.setItemAsync,
                removeItem: SecureStore.deleteItemAsync,
              },
        },
      })
    : null;

export default function Account() {
  const [loaded] = useFonts({
    Inter: Inter_400Regular,
    InterBold: Inter_600SemiBold,
    Jakarta: PlusJakartaSans_700Bold,
  });
  const { code, error, preview } = useLocalSearchParams<{
    code?: string;
    preview?: string;
    error?: string;
  }>();
  const [mode, go] = useState<Mode | "Welcome" | "Care" | "Intro">("Welcome"),
    [busy, wait] = useState(true),
    [email, address] = useState(""),
    [password, passwordTo] = useState(""),
    [agree, toggle] = useState(false),
    [name, rename] = useState(""),
    [owner, set] = useState(""),
    [notice, tell] = useState(""),
    [problem, fail] = useState(""),
    [seconds, tick] = useState(0);
  const demo =
    (__DEV__ || process.env.EXPO_PUBLIC_PENDOYA_STAGE === "1") &&
    preview === "pets" &&
    !code &&
    !error;
  const store = useMemo(
    () => (demo ? example() : client ? careStore(client) : null),
    [demo],
  );
  const [pets, manage] = useState(false),
    [receipt, received] = useState("");
  const consumed = useRef("");
  function change(next: typeof mode) {
    go(next);
    passwordTo("");
    fail("");
    tell("");
    toggle(false);
  }
  useEffect(() => {
    if (seconds) {
      const t = setTimeout(() => tick(seconds - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [seconds]);
  useEffect(() => {
    if (!client || demo) return;
    const api = client;
    if (!web) api.auth.startAutoRefresh();
    const sub = AppState.addEventListener("change", (state) => {
      if (!web) {
        if (state === "active") api.auth.startAutoRefresh();
        else api.auth.stopAutoRefresh();
      }
    });
    const { data } = api.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        set("");
        manage(false);
      }
    });
    return () => {
      sub.remove();
      data.subscription.unsubscribe();
      if (!web) api.auth.stopAutoRefresh();
    };
  }, [demo]);
  useEffect(() => {
    if (demo || !client || (consumed.current === "handled" && !code && !error))
      return;
    const api = client;
    async function restore() {
      try {
        if (code || error) {
          if (consumed.current === code) return;
          consumed.current = code || "invalid";
          const result =
            typeof code === "string" && !error
              ? await api.auth.exchangeCodeForSession(code)
              : null;
          consumed.current = "handled";
          router.setParams({ code: undefined, error: undefined });
          set("");
          if (!result?.data.user?.email_confirmed_at) {
            change("Sign in");
            fail(expired);
            return;
          }
          if (
            "redirectType" in result.data &&
            result.data.redirectType === "recovery"
          ) {
            change("New password");
            return;
          }
        }
        const user = await profile(api);
        set(user?.name ?? "");
      } catch {
        fail("Couldn’t connect. Please try again.");
        go("Sign in");
      } finally {
        wait(false);
      }
    }
    void restore();
  }, [code, error, demo]);
  async function submit(action: Mode | "exit") {
    if (!client || busy) return;
    wait(true);
    fail("");
    try {
      if (action === "exit") {
        const out = await client.auth.signOut({ scope: "local" });
        if (out.error) throw Error();
        set("");
        change("Sign in");
        return;
      }
      const result = await submitAuth(
        client,
        action,
        { email: email.trim(), password, name, agree },
        web ? callbacks[2] : callbacks[1],
      );
      if (result.error) {
        fail(result.error);
        return;
      }
      passwordTo("");
      if (result.notice) {
        tell(result.notice);
        tick(60);
        return;
      }
      if (result.changed) {
        change("Sign in");
        tell("Password updated. Sign in again.");
        return;
      }
      const user = await profile(client);
      if (user) set(user.name);
      else fail("Account unavailable. Sign in again.");
    } catch {
      fail("Couldn’t connect. Please try again.");
    } finally {
      wait(false);
    }
  }
  function exitDemo() {
    if (router.canGoBack()) router.back();
    else router.replace("/consumer");
  }
  if (loaded && receipt)
    return (
      <View style={s.pad}>
        <Title>Request received</Title>
        <Copy>
          {demo
            ? "Simulation only. No account was changed."
            : "Your account is locked pending review."}
        </Copy>
        <Copy>Reference · {receipt}</Copy>
        <Button
          label="Done"
          onPress={() => {
            received("");
            manage(false);
            set("");
            change("Sign in");
            if (demo) exitDemo();
          }}
        />
      </View>
    );
  if (loaded && store && (demo || (owner && pets)))
    return (
      <PetCare
        key={demo ? "sample" : "private"}
        demo={demo}
        store={store}
        receipt={received}
        exit={() => (demo ? exitDemo() : manage(false))}
      />
    );
  if (!client) return <Screen title="Account access unavailable" />;
  if (!loaded || busy) return <Screen title="Please wait…" />;
  const field = (
    label: string,
    value: string,
    edit: (x: string) => void,
    kind: "email" | "password" | "name",
  ) => (
    <View>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        style={[
          ui.body,
          {
            padding: 14,
            borderWidth: 1,
            borderColor: "#788287",
            borderRadius: 14,
            marginTop: 6,
          },
        ]}
        accessibilityLabel={label}
        value={value}
        onChangeText={edit}
        secureTextEntry={kind === "password"}
        autoCapitalize="none"
        keyboardType={kind === "email" ? "email-address" : "default"}
        autoComplete={
          kind === "password"
            ? mode === "Sign in"
              ? "current-password"
              : "new-password"
            : kind
        }
      />
    </View>
  );
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1 }}
    >
      {owner ? (
        <View style={s.pad}>
          <Title>Welcome, {owner}</Title>
          <Copy>
            Your development account is active. Adding a pet is optional.
          </Copy>
          {problem && <Text accessibilityRole="alert">{problem}</Text>}
          <Button label="My pets" onPress={() => manage(true)} />
          <Button secondary label="Sign out" onPress={() => submit("exit")} />
        </View>
      ) : mode === "Welcome" || mode === "Intro" || mode === "Care" ? (
        <Walkthrough
          screen={mode}
          go={(v) => {
            if (
              v === "Intro" ||
              v === "Care" ||
              v === "Welcome" ||
              v === "Sign in"
            )
              change(v);
            else change("Create account");
          }}
        />
      ) : (
        <View style={s.pad}>
          <Copy small>Development · Test accounts only</Copy>
          <Title>
            {notice && mode !== "Sign in" ? "Check your email" : mode}
          </Title>
          {!!problem && (
            <Text accessibilityRole="alert" style={ui.body}>
              {problem}
            </Text>
          )}
          {!!notice && <Copy>{notice}</Copy>}
          {notice && mode !== "Sign in" ? (
            <Button
              disabled={!!seconds}
              label={seconds ? "Resend in " + seconds + "s" : "Resend email"}
              onPress={() =>
                submit(mode === "Reset password" ? mode : "Resend email")
              }
            />
          ) : (
            <>
              {mode === "Create account" &&
                field("Display name", name, rename, "name")}
              {mode !== "New password" &&
                field("Email address", email, address, "email")}
              {mode !== "Reset password" &&
                field(
                  mode === "Sign in"
                    ? "Password"
                    : "Password (12–128 characters)",
                  password,
                  passwordTo,
                  "password",
                )}
              {mode === "Create account" && (
                <Toggle
                  label="I’ll use fictional details only. This test account may be removed."
                  on={agree}
                  toggle={() => toggle(!agree)}
                />
              )}
              <Button
                label={
                  mode === "New password"
                    ? "Update password"
                    : mode === "Reset password"
                      ? "Send reset link"
                      : mode
                }
                onPress={() => submit(mode)}
              />
            </>
          )}
          {mode === "Sign in" && (
            <Action
              label="Forgot password?"
              onPress={() => change("Reset password")}
            />
          )}
          <Action
            label={mode === "New password" ? "Sign out" : "Back"}
            icon="back"
            onPress={() =>
              mode === "New password"
                ? submit("exit")
                : change(mode === "Reset password" ? "Sign in" : "Intro")
            }
          />
        </View>
      )}
    </ScrollView>
  );
}
