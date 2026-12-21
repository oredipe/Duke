import {
  callbacks,
  permitted,
  profile,
  submitAuth,
  webOrigin,
  type Workspace,
} from "@duke/domain";
import { local, server } from "../../account/server";
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const denied = () =>
  reply({ error: "You don’t have access to this workspace." }, 403);
let windowStart = 0,
  attempts = 0;
export async function POST(request: Request) {
  if (!local(request)) return new Response(null, { status: 404 });
  if (
    request.headers.get("origin") !== webOrigin ||
    request.headers.get("content-type") !== "application/json"
  )
    return denied();
  const body = await request.json().catch(() => null);
  if (!body || typeof body.action !== "string")
    return reply({ error: "Invalid request." }, 400);
  const { action } = body;
  if (!["status", "signout", "select"].includes(action)) {
    if (Date.now() - windowStart > 60000) {
      windowStart = Date.now();
      attempts = 0;
    }
    if (++attempts > 20)
      return reply({ error: "Too many attempts. Try again in a minute." }, 429);
  }
  try {
    const client = await server(),
      auth = client.auth;
    switch (action) {
      case "signout":
        return (await auth.signOut({ scope: "local" })).error
          ? reply({ error: "Sign-out failed. Try again." }, 503)
          : reply({ signedOut: true });
      case "Create account":
      case "Reset password":
      case "Resend email":
      case "Sign in":
      case "New password": {
        if (action === "New password" && !(await profile(client)))
          return denied();
        const response = await submitAuth(client, action, body, callbacks[0]);
        if (response.error) return reply(response, 400);
        if (action !== "Sign in") return reply(response);
        break;
      }
      case "status":
      case "select":
      case "enroll":
      case "verify":
        break;
      default:
        return denied();
    }
    const user = await profile(client);
    if (!user) return reply({ signedOut: true }, 401);
    const need = await client.rpc("requires_workspace_mfa");
    if (need.error) return denied();
    if (need.data) {
      const assurance = await auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance.error) return denied();
      if (assurance.data.currentLevel !== "aal2") {
        if (action === "select") return denied();
        const factors = await auth.mfa.listFactors();
        if (factors.error) return denied();
        const verified = factors.data.totp.find((f) => f.status === "verified");
        if (action === "enroll" && !verified) {
          const enroll = await auth.mfa.enroll({ factorType: "totp" });
          if (enroll.error)
            return reply(
              { error: "Couldn’t start authenticator setup. Try again." },
              400,
            );
          return reply({
            mfa: true,
            factor: enroll.data.id,
            qr: enroll.data.totp.qr_code,
          });
        }
        if (action !== "verify")
          return reply({ mfa: true, factor: verified?.id });
        const factor =
          verified ??
          factors.data.all.find(
            (f) => f.id === body.factor && f.factor_type === "totp",
          );
        if (
          !factor ||
          typeof body.code !== "string" ||
          !/^\d{6}$/.test(body.code) ||
          (
            await auth.mfa.challengeAndVerify({
              factorId: factor.id,
              code: body.code,
            })
          ).error
        )
          return reply(
            { error: "Check your authenticator code and try again." },
            403,
          );
      }
    }
    const result = await client.rpc("my_workspaces");
    if (result.error || !Array.isArray(result.data)) return denied();
    const rows: Workspace[] = result.data;
    const selected =
      action === "select" ? permitted(rows, body.destination) : undefined;
    if (action === "select" && !selected) return denied();
    return reply({ name: user.name, rows, selected });
  } catch {
    return reply({ error: "Connection unavailable. Try again." }, 503);
  }
}
