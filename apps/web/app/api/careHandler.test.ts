import { expect, it, vi } from "vitest";
import { webOrigin } from "@duke/domain";
import { careHandler } from "./careHandler";
vi.mock("../account/server", () => ({
  local: () => true,
  server: async () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
  }),
}));
it("denies anonymous pet requests", async () => {
  expect((await careHandler(new Request(webOrigin + "/api/pets"))).status).toBe(
    401,
  );
});
it("rejects cross-origin deletion before accessing the session", async () => {
  expect(
    (
      await careHandler(
        new Request(webOrigin + "/api/account/deletion", {
          method: "POST",
          headers: {
            origin: "https://example.test",
            "content-type": "application/json",
          },
        }),
        true,
      )
    ).status,
  ).toBe(403);
});
