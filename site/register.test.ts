import { expect, it, vi } from "vitest";
import { register } from "./register";
const env = {
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  WAITLIST_TOKEN: "x".repeat(48),
};
function request(
  overrides: Record<string, unknown> = {},
  origin = "https://pendoya.com",
) {
  const body = JSON.stringify({
    email: "Milo@example.com",
    audience: "Pet lover",
    consent: true,
    website: "",
    ...overrides,
  });
  return new Request("https://pendoya.com/api/waitlist", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
      "Content-Length": String(body.length),
    },
    body,
  });
}
it.each(["Pet lover", "Pet store", "Veterinary clinic"])(
  "accepts %s without returning private fields",
  async (audience) => {
    const send = vi.fn(async () => new Response(null, { status: 204 }));
    const r = await register(request({ audience }), env, send);
    expect(r.status).toBe(204);
    expect(await r.text()).toBe("");
    expect(send).toHaveBeenCalledOnce();
  },
);
it.each([
  { consent: false },
  { consent: "true" },
  { email: "bad" },
  { website: "bot" },
  { email: "a".repeat(2100) },
  { audience: "Admin" },
])("rejects invalid input before storage", async (input) => {
  const send = vi.fn();
  const r = await register(request(input), env, send);
  expect([400, 413]).toContain(r.status);
  expect(send).not.toHaveBeenCalled();
});
it("rejects foreign submissions and disabled storage", async () => {
  const send = vi.fn();
  expect(
    (await register(request({}, "https://other.invalid"), env, send)).status,
  ).toBe(403);
  expect((await register(request(), {}, send)).status).toBe(503);
  expect(send).not.toHaveBeenCalled();
});
it("does not report an outage as a signup", async () => {
  expect(
    (
      await register(
        request(),
        env,
        async () => new Response("private", { status: 500 }),
      )
    ).status,
  ).toBe(503);
  expect(
    (
      await register(request(), env, async () => {
        throw Error();
      })
    ).status,
  ).toBe(503);
});
it("rejects reads and enforces actual byte size without content length", async () => {
  expect(
    (await register(new Request("https://pendoya.com/api/waitlist"), env))
      .status,
  ).toBe(405);
  const large = request({ email: "a".repeat(3000) });
  large.headers.delete("Content-Length");
  expect((await register(large, env)).status).toBe(413);
});
