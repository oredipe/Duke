import { it, expect } from "vitest";
import { applyReview, fixtures, scoped } from "./portals";
const rows = fixtures(),
  r = rows[0]!,
  at = "2026-12-19T00:00:00Z";
it("shows the merchant only its visible reviews without moderation details", () => {
  const merchant = scoped(rows, "merchant");
  expect(merchant.length).toBeGreaterThan(0);
  expect(
    merchant.every((x) => x.seller === 0 && !x.report && !x.resolution),
  ).toBe(true);
  expect(scoped(rows, "admin")).toHaveLength(3);
});
it("limits replies to the merchant and prevents edits or moderation", () => {
  const reply = { type: "reply" as const, uid: r.uid, text: "Thanks" };
  const next = applyReview(r, "merchant", reply, at);
  expect(next.reply).toBe("Thanks");
  expect(applyReview(next, "merchant", { ...reply, text: "Edit" }, at)).toBe(
    next,
  );
  expect(applyReview(r, "admin", reply, at)).toBe(r);
  expect(applyReview(r, "merchant", { ...reply, type: "Hide" }, at)).toBe(r);
  const other = rows.find((x) => x.seller === 1)!;
  expect(applyReview(other, "merchant", { ...reply, uid: other.uid }, at)).toBe(
    other,
  );
});
it("requires a report and reason, records a single decision and removes hidden reviews", () => {
  const cmd = { uid: r.uid, type: "Hide" as const, text: "Duplicate" };
  expect(applyReview(r, "admin", { ...cmd, text: " " }, at)).toBe(r);
  const clean = rows[1]!;
  expect(applyReview(clean, "admin", { ...cmd, uid: clean.uid }, at)).toBe(
    clean,
  );
  const hidden = applyReview(r, "admin", cmd, at);
  expect(hidden.resolution?.at).toBe(at);
  expect(scoped([hidden], "merchant")).toHaveLength(0);
  expect(applyReview(hidden, "admin", { ...cmd, type: "Keep" }, at)).toBe(
    hidden,
  );
  expect(
    scoped(
      [applyReview(r, "admin", { ...cmd, type: "Keep" }, at)],
      "merchant",
    )[0]?.resolution,
  ).toBeUndefined();
});
it("isolates the second shop's replies from Paw & Pine", () => {
  const nest = scoped(rows, "merchant:1");
  expect(nest.length).toBeGreaterThan(0);
  expect(nest.every((x) => x.seller === 1)).toBe(true);
  const reply = { uid: nest[0]!.uid, type: "reply" as const, text: "Hello" };
  expect(applyReview(nest[0]!, "merchant:1", reply, at).reply).toBe("Hello");
  expect(applyReview(r, "merchant:1", { ...reply, uid: r.uid }, at)).toBe(r);
});
