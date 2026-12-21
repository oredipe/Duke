import { beforeEach, expect, it, vi } from "vitest";
import { webOrigin } from "@duke/domain";
import { POST } from "../api/session/route";
import { GET } from "../auth/callback/route";

const fake = vi.hoisted(() => ({
  exchange: vi.fn(),
  assurance: vi.fn(),
  rpc: vi.fn(),
  verify: vi.fn(),
}));
vi.mock("./server", () => ({
  local: () => true,
  server: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: { id: "sample", email_confirmed_at: "confirmed" } },
      }),
      exchangeCodeForSession: fake.exchange,
      mfa: {
        getAuthenticatorAssuranceLevel: fake.assurance,
        listFactors: async () => ({
          data: { totp: [{ id: "verified", status: "verified" }] },
        }),
        challengeAndVerify: fake.verify,
      },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { display_name: "Lola" } }),
        }),
      }),
    }),
    rpc: fake.rpc,
  }),
}));
const support = {
  destination: "admin/support",
  permission: "support",
  label: "Support",
};
const post = (action: string, extra: Record<string, string> = {}) =>
  POST(
    new Request(webOrigin + "/api/session", {
      method: "POST",
      headers: { origin: webOrigin, "content-type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    }),
  );
beforeEach(() => {
  vi.resetAllMocks();
  fake.assurance.mockResolvedValue({ data: { currentLevel: "aal2" } });
  fake.rpc.mockImplementation(async (name: string) => ({
    data: name === "requires_workspace_mfa" ? true : [support],
  }));
});
it("revalidates the selected workspace and rejects unauthorized and removed grants", async () => {
  const ok = await post("select", support);
  expect((await ok.json()).selected).toEqual(support);
  expect(
    (await post("select", { destination: "admin/superadmin" })).status,
  ).toBe(403);
  fake.rpc
    .mockResolvedValueOnce({ data: false })
    .mockResolvedValueOnce({ data: [] });
  expect((await post("select", support)).status).toBe(403);
});
it("withholds workspace data until the verified factor succeeds", async () => {
  fake.assurance.mockResolvedValue({ data: { currentLevel: "aal1" } });
  expect(await (await post("status")).json()).toEqual({
    mfa: true,
    factor: "verified",
  });
  expect((await post("select", support)).status).toBe(403);
  fake.verify
    .mockResolvedValueOnce({ error: {} })
    .mockResolvedValueOnce({ error: null });
  expect((await post("verify", { code: "000000" })).status).toBe(403);
  expect(
    (await (await post("verify", { factor: "other", code: "111111" })).json())
      .rows,
  ).toEqual([support]);
  expect(fake.verify).toHaveBeenLastCalledWith({
    factorId: "verified",
    code: "111111",
  });
});
it("handles a simulated recovery callback and rejects reuse and injected redirects", async () => {
  const request = new Request(
    webOrigin + "/auth/callback?code=synthetic-code&next=https://example.test",
  );
  fake.exchange
    .mockResolvedValueOnce({
      data: { user: { email_confirmed_at: "yes" }, redirectType: "recovery" },
    })
    .mockResolvedValueOnce({ error: {} });
  expect((await GET(request)).headers.get("location")).toBe(
    webOrigin + "/account?state=reset",
  );
  expect((await GET(request)).headers.get("location")).toBe(
    webOrigin + "/account?state=invalid",
  );
});
