import { expect, it } from "vitest";
import { readFileSync } from "node:fs";

const routing = JSON.parse(
  readFileSync(new URL("./vercel.json", import.meta.url), "utf8"),
);
it.each(["merchant", "clinic", "vet", "admin"])(
  "routes only the %s hostname to its protected preview",
  (portal) => {
    const rule = routing.redirects.find(
      (r: { has: { value: string }[] }) =>
        r.has[0]?.value === portal + "[.]pendoya[.]com",
    );
    expect(rule).toEqual({
      source: "/",
      has: [{ type: "host", value: portal + "[.]pendoya[.]com" }],
      destination:
        "https://duke-git-codex-staging-orelans-projects.vercel.app/" + portal,
      permanent: false,
    });
    const host = new RegExp("^" + rule.has[0].value + "$");
    expect(host.test(portal + ".pendoya.com")).toBe(true);
    expect(host.test(portal + ".pendoya.com.invalid")).toBe(false);
    expect(host.test("pendoya.com")).toBe(false);
  },
);
