"use client";
import { VetRecords } from "./VetRecords";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { expired, type Mode, type Workspace } from "@duke/domain";
import { Sidebar } from "../../ui/Sidebar";
import { Icon, theme } from "../../ui/Grove";
import "../identity/identity.css";
import "./access.css";

type State = {
  name?: string;
  rows?: Workspace[];
  selected?: Workspace;
  mfa?: boolean;
  factor?: string;
  qr?: string;
  error?: string;
  notice?: string;
  signedOut?: boolean;
  changed?: boolean;
};
export default function Access() {
  const [mode, setMode] = useState<Mode>("Sign in"),
    [state, set] = useState<State>({}),
    [busy, wait] = useState(true),
    [error, fail] = useState(""),
    [email, address] = useState(""),
    [cooldown, tick] = useState(0);
  const { rows, selected, mfa, qr, factor } = state;
  function change(v: Mode) {
    setMode(v);
    fail("");
    set({});
  }
  async function send(action: string, fields: Record<string, unknown> = {}) {
    wait(true);
    fail("");
    try {
      const r = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, action }),
      });
      const data: State = await r.json();
      if (data.signedOut) {
        change("Sign in");
        return;
      }
      if (data.error) {
        if (action === "select" || action === "status") set({});
        fail(data.error);
        return;
      }
      if (data.notice) tick(60);
      if (data.changed) {
        change("Sign in");
        set({ changed: true, notice: "Password updated. Sign in again." });
        return;
      }
      set({
        ...data,
        selected:
          data.selected ?? (data.rows?.length === 1 ? data.rows[0] : undefined),
      });
    } catch {
      if (action === "select" || action === "status") set({});
      fail("Can’t connect. Check your connection and try again.");
    } finally {
      wait(false);
    }
  }
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const code = new URLSearchParams(location.search).get("state");
    if (code) history.replaceState(null, "", "/account");
    if (code === "reset") {
      setMode("New password");
      wait(false);
    } else if (code === "invalid") {
      fail(expired);
      wait(false);
    } else void send("status");
  }, []);
  useEffect(() => {
    if (cooldown) {
      const timer = setTimeout(() => tick(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);
  const signout = (
    <button className="plain" disabled={busy} onClick={() => send("signout")}>
      Sign out
    </button>
  );
  if (selected && rows)
    return (
      <div className="grove accountWorkspace" style={theme}>
        <Sidebar title="My workspaces">
          <nav aria-label="My workspaces">
            {rows.map((x) => (
              <button
                key={x.destination}
                disabled={busy}
                aria-current={
                  x.destination === selected.destination ? "page" : undefined
                }
                onClick={() => send("select", { destination: x.destination })}
              >
                <Icon name="person" />
                {x.label} · {x.permission}
              </button>
            ))}
            {signout}
          </nav>
          <div>{state.name}</div>
        </Sidebar>
        <section className="identityPreview">
          <h1>{selected.label}</h1>
          <p>{selected.permission} · Verified workspace</p>
          {selected.permission === "vet" ? (
            <VetRecords
              key={selected.destination}
              clinic={selected.destination.split("/")[1]!}
            />
          ) : (
            <p>
              Development access confirmed. Operational tools are still in the
              separate preview.
            </p>
          )}
          {error && <p role="alert">{error}</p>}
        </section>
      </div>
    );
  const title = mfa
    ? "Verify your identity"
    : rows?.length
      ? "Choose a workspace"
      : rows
        ? "Account"
        : state.notice && !state.changed
          ? "Check your email"
          : mode;
  return (
    <section className="identityPreview accountAccess">
      <strong>Pendoya</strong>
      <p>Development · Use test accounts only</p>
      <div className="identityCard" aria-busy={busy}>
        <h1>{title}</h1>
        {error && <p role="alert">{error}</p>}
        {rows ? (
          <>
            <p>Welcome, {state.name}.</p>
            {rows.length === 0 && (
              <p>
                You’re signed in as a pet lover. No staff workspaces are
                assigned to this account.
              </p>
            )}
            {rows.map((x) => (
              <button
                disabled={busy}
                key={x.destination}
                onClick={() => send("select", { destination: x.destination })}
              >
                {x.label} · {x.permission}
              </button>
            ))}
            {signout}
          </>
        ) : mfa ? (
          <>
            {!factor ? (
              <button disabled={busy} onClick={() => send("enroll")}>
                Set up authenticator
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void send("verify", {
                    factor,
                    code: new FormData(e.currentTarget).get("code"),
                  });
                }}
              >
                {qr && (
                  <>
                    <p>
                      Scan with your authenticator app. Keep the setup image
                      private.
                    </p>
                    <Image
                      unoptimized
                      alt="Authenticator setup QR"
                      width={200}
                      height={200}
                      src={qr}
                    />
                  </>
                )}
                <label>
                  Authenticator code
                  <input
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    pattern="[0-9]{6}"
                  />
                </label>
                <button disabled={busy}>Verify</button>
              </form>
            )}
            {signout}
          </>
        ) : state.notice ? (
          <>
            <p role="status">{state.notice}</p>
            {!state.changed && (
              <button
                disabled={busy || cooldown > 0}
                onClick={() =>
                  send(mode === "Reset password" ? mode : "Resend email", {
                    email,
                  })
                }
              >
                Resend email{cooldown ? " (" + cooldown + "s)" : ""}
              </button>
            )}
            <button className="plain" onClick={() => change("Sign in")}>
              Back to sign in
            </button>
          </>
        ) : (
          <>
            <form
              key={mode}
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                void send(mode, {
                  name: f.get("name"),
                  agree: f.has("agree"),
                  email: email.trim(),
                  password: f.get("password"),
                });
              }}
            >
              {mode === "Create account" && (
                <label>
                  Display name
                  <input
                    required
                    name="name"
                    maxLength={80}
                    autoComplete="nickname"
                  />
                </label>
              )}
              {mode !== "New password" && (
                <label>
                  Email address
                  <input
                    required
                    autoComplete="email"
                    type="email"
                    value={email}
                    onChange={(e) => address(e.target.value)}
                  />
                </label>
              )}
              {mode !== "Reset password" && (
                <label>
                  {mode === "Sign in"
                    ? "Password"
                    : "Password (12–128 characters)"}
                  <input
                    name="password"
                    type="password"
                    required
                    maxLength={128}
                    minLength={mode === "Sign in" ? 1 : 12}
                    autoComplete={
                      mode === "Sign in" ? "current-password" : "new-password"
                    }
                  />
                </label>
              )}
              {mode === "Create account" && (
                <label className="agreement">
                  <input type="checkbox" required name="agree" />
                  I’ll use fictional details only. This test account may be
                  removed.
                </label>
              )}
              <button disabled={busy}>
                {busy
                  ? "Please wait…"
                  : mode === "Reset password"
                    ? "Send reset link"
                    : mode === "New password"
                      ? "Update password"
                      : mode}
              </button>
            </form>
            {mode === "Sign in" ? (
              <>
                <button
                  className="plain"
                  disabled={busy}
                  onClick={() => change("Create account")}
                >
                  Create account
                </button>
                <button
                  className="plain"
                  disabled={busy}
                  onClick={() => change("Reset password")}
                >
                  Forgot password?
                </button>
              </>
            ) : mode === "New password" ? (
              signout
            ) : (
              <button
                className="plain"
                disabled={busy}
                onClick={() => change("Sign in")}
              >
                Back to sign in
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
