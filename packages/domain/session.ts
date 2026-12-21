import type { SupabaseClient } from "@supabase/supabase-js";
export const devProject = "https://zqgihlevwthjjyykpkbh.supabase.co";
export const webOrigin = "http://127.0.0.1:3001";
export const callbacks = [
  webOrigin + "/auth/callback",
  "duke://account",
  "http://127.0.0.1:8084/account",
] as const;
export type Workspace = {
  destination: string;
  label: string;
  permission: string;
};
export type Credentials = {
  email: string;
  password: string;
  name: string;
  agree: boolean;
};
export type Mode =
  | "Sign in"
  | "Create account"
  | "Reset password"
  | "New password"
  | "Resend email";
export const neutral =
  "If the address is eligible, check your inbox. Open the latest link on this device in the same browser or app.";
export const expired =
  "This link is unavailable. Return to the device where you started or request a new email.";
export const failure =
  "Couldn’t sign in. Check your details and confirm your email before trying again.";
export function validInput(mode: Mode, c: Credentials) {
  if (
    mode !== "New password" &&
    (typeof c.email !== "string" ||
      c.email.length > 254 ||
      !/^\S+@[^@\s]+\.[^@\s]+$/.test(c.email))
  )
    return "Enter a valid email address.";
  if (
    mode === "Create account" &&
    (typeof c.name !== "string" ||
      !c.name.trim() ||
      c.name.length > 80 ||
      c.agree !== true)
  )
    return "Enter your name and accept the development terms.";
  if (
    mode !== "Reset password" &&
    mode !== "Resend email" &&
    (typeof c.password !== "string" ||
      c.password.length > 128 ||
      c.password.length < (mode === "Sign in" ? 1 : 12))
  )
    return "Use a password of 12 to 128 characters.";
  return "";
}
export function permitted(rows: Workspace[], destination: unknown) {
  return rows.find(
    (x) =>
      x.destination === destination &&
      /^(admin\/(verification|moderation|support|finance|safety|superadmin)|(clinic|vet|merchant)\/[a-f0-9-]{36}\/(manager|vet|owner|staff))$/.test(
        x.destination,
      ),
  );
}
export async function submitAuth(
  client: SupabaseClient,
  mode: Mode,
  c: Credentials,
  callback: (typeof callbacks)[number],
) {
  const invalid = validInput(mode, c);
  if (invalid || !callbacks.includes(callback))
    return { error: invalid || expired };
  const { auth } = client;
  const { email, password } = c;
  if (mode === "Sign in") {
    const result = await auth.signInWithPassword({ email, password });
    return result.error || !result.data.user?.email_confirmed_at
      ? { error: failure }
      : { ok: true };
  }
  if (mode === "New password") {
    const result = await auth.updateUser({ password });
    if (result.error)
      return {
        error:
          "Couldn’t update your password. Request a new link or try a different password.",
      };
    const exit = await auth.signOut();
    return exit.error
      ? { error: "Password changed. Please sign out again." }
      : { changed: true };
  }
  const result =
    mode === "Create account"
      ? await auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: callback,
            data: { display_name: c.name.trim(), terms: "development-v1" },
          },
        })
      : mode === "Reset password"
        ? await auth.resetPasswordForEmail(email, { redirectTo: callback })
        : await auth.resend({
            type: "signup",
            email,
            options: { emailRedirectTo: callback },
          });
  if (result.error && (!result.error.status || result.error.status >= 500))
    return { error: "Email service unavailable. Try again later." };
  return { notice: neutral };
}
export async function profile(client: SupabaseClient) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user?.email_confirmed_at) return null;
  const row = await client
    .from("profiles")
    .select("display_name")
    .eq("id", data.user.id)
    .single();
  if (row.error || typeof row.data?.display_name !== "string") return null;
  return { name: row.data.display_name as string, id: data.user.id };
}
