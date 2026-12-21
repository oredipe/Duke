"use client";
import { useState } from "react";
import Link from "next/link";
import "./identity.css";

const workspaces = [
  { name: "Grove Clinic", role: "Clinic manager", path: "/clinic" },
  { name: "Paw & Pine", role: "Merchant", path: "/merchant" },
  { name: "Dr Ada", role: "Veterinarian", path: "/vet" },
  { name: "Partner verification", role: "Admin · Verifier", path: "/admin" },
];
export default function Identity() {
  const [stage, go] = useState("login"),
    [selected, select] = useState(0),
    [code, setCode] = useState(""),
    [error, fail] = useState(false);
  const workspace = workspaces[selected] ?? workspaces[0]!;
  function jump(to: string) {
    go(to);
    fail(false);
    setCode("");
  }
  return (
    <section className="identityPreview">
      <strong>Pendoya</strong>
      <p>Workspace preview · Fictional accounts</p>
      <div className="identityCard">
        {stage === "login" ? (
          <>
            <h1>Welcome back</h1>
            <p>
              Choose a sample staff account to try sign-in. No credentials are
              sent.
            </p>
            <label>
              Sample account
              <select
                value={selected}
                onChange={(e) => select(Number(e.target.value))}
              >
                {workspaces.map((w, i) => (
                  <option key={w.path} value={i}>
                    {w.role} · {w.name}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => jump("verify")}>Sign in</button>
          </>
        ) : stage === "verify" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (code !== "123456") fail(true);
              else jump("choose");
            }}
          >
            <h1>Verify your identity</h1>
            <p>
              Use the six-digit code from your authenticator. Try 123456 in this
              preview.
            </p>
            <label>
              Verification code
              <input
                inputMode="numeric"
                autoFocus
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            {error && <p role="alert">Invalid or expired code. Try again.</p>}
            <button>Verify and continue</button>
          </form>
        ) : stage === "denied" ? (
          <>
            <h1>Access denied</h1>
            <p>
              You don’t have access to Lake Clinic. Ask the clinic manager about
              your membership.
            </p>
            <button onClick={() => jump("choose")}>Back to workspaces</button>
          </>
        ) : stage === "choose" ? (
          <>
            <h1>Choose a workspace</h1>
            <p>
              Signed in as {workspace.role.toLowerCase()}. Your personal account
              stays separate.
            </p>
            <button onClick={() => jump("landing")}>{workspace.name} →</button>
            <button className="plain" onClick={() => jump("personal")}>
              Personal account
            </button>
            <button className="plain" onClick={() => jump("denied")}>
              Try restricted clinic
            </button>
          </>
        ) : (
          <>
            <h1>
              {stage === "personal" ? "Personal account" : workspace.name}
            </h1>
            {stage === "personal" ? (
              <p>
                Open the mobile preview to manage your pets and private records.
              </p>
            ) : (
              <>
                <p>{workspace.role} · Sample membership</p>
                <Link href={workspace.path}>
                  Open {workspace.role.toLowerCase()} preview →
                </Link>
              </>
            )}
            <button className="plain" onClick={() => jump("choose")}>
              Switch workspace
            </button>
          </>
        )}
        {stage !== "login" && (
          <button
            className="plain"
            onClick={() => {
              select(0);
              jump("login");
            }}
          >
            {stage === "verify" ? "Back" : "Log out"}
          </button>
        )}
      </div>
      <p>Simulation only. Access controls are planned for M1.3.</p>
    </section>
  );
}
