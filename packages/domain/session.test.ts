import { describe, it, expect, vi } from "vitest";
import {
  callbacks,
  expired,
  failure,
  neutral,
  permitted,
  profile,
  submitAuth,
  validInput,
} from "./session";
import type { SupabaseClient } from "@supabase/supabase-js";
const input = {
  email: "owner@example.test",
  name: "Lola",
  password: "synthetic example",
  agree: true,
};
function mock() {
  const auth = {
    signUp: vi.fn().mockResolvedValue({ error: null }),
    signInWithPassword: vi
      .fn()
      .mockResolvedValue({ data: { user: { email_confirmed_at: "today" } } }),
    resend: vi.fn().mockResolvedValue({ error: null }),
    resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
    updateUser: vi.fn().mockResolvedValue({ error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    getUser: vi.fn().mockResolvedValue({ error: {}, data: { user: null } }),
  };
  return { auth, client: { auth } as unknown as SupabaseClient };
}
describe("development identity", () => {
  it("accepts only an exact assigned workspace", () => {
    const row = {
      destination: "admin/support",
      permission: "support",
      label: "Support",
    };
    expect(permitted([row], row.destination)).toEqual(row);
    for (const key of [
      "admin/superadmin",
      "//elsewhere",
      "admin/support?next=admin",
      null,
    ])
      expect(permitted([row], key)).toBeUndefined();
  });
  it("rejects missing terms and invalid inputs", () => {
    expect(
      validInput("Create account", { ...input, agree: false }),
    ).toBeTruthy();
    expect(
      validInput("New password", { ...input, password: "short" }),
    ).toBeTruthy();
    expect(
      validInput("Reset password", { ...input, email: "bad" }),
    ).toBeTruthy();
  });
  it("simulates verification and resend with allowlisted callbacks only", async () => {
    const { client, auth } = mock();
    expect(
      await submitAuth(client, "Create account", input, callbacks[1]),
    ).toEqual({ notice: neutral });
    expect(auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        options: {
          emailRedirectTo: callbacks[1],
          data: { display_name: "Lola", terms: "development-v1" },
        },
      }),
    );
    expect(
      await submitAuth(client, "Resend email", input, callbacks[0]),
    ).toEqual({ notice: neutral });
    expect(
      await submitAuth(
        client,
        "Reset password",
        input,
        "https://example.test" as (typeof callbacks)[0],
      ),
    ).toEqual({ error: expired });
    expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });
  it("does not disclose whether a reset address exists", async () => {
    const { client, auth } = mock();
    for (const error of [null, { status: 400 }]) {
      auth.resetPasswordForEmail.mockResolvedValueOnce({ error });
      expect(
        await submitAuth(client, "Reset password", input, callbacks[2]),
      ).toEqual({ notice: neutral });
    }
  });
  it("blocks unverified users and invalid sessions", async () => {
    const { client, auth } = mock();
    expect(await submitAuth(client, "Sign in", input, callbacks[0])).toEqual({
      ok: true,
    });
    auth.signInWithPassword.mockResolvedValueOnce({ data: { user: {} } });
    expect(await submitAuth(client, "Sign in", input, callbacks[0])).toEqual({
      error: failure,
    });
    expect(await profile(client)).toBeNull();
  });
  it("signs out after a successful password update", async () => {
    const { client, auth } = mock();
    expect(
      await submitAuth(client, "New password", input, callbacks[0]),
    ).toEqual({ changed: true });
    expect(auth.signOut).toHaveBeenCalledOnce();
  });
});
