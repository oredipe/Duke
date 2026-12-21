import { it, expect } from "vitest";
import {
  samples,
  visible,
  defaults,
  submit,
  changeFeedback,
  sampleOrder,
  invitations,
  type Entry,
} from "./feedback";
const o = sampleOrder(),
  rows = samples(),
  p = { order: o.id, group: 0, line: o.groups[0]!.lines[0]! },
  e: Entry = { stars: 4, text: "Great", photos: ["jump"], scores: {} };
it("allows one review per delivered variant and a separate store rating per parcel", () => {
  const next = submit(rows, [o], p, e);
  expect(next[0]?.variant).toBe("25 cm");
  expect(submit(next, [o], p, e)).toBe(next);
  const both = submit(
    next,
    [o],
    { order: o.id, group: 0 },
    { ...e, stars: 2, scores: { Delivery: 1 } },
  );
  expect(visible(both, { kind: "Store", id: 0 })[0]?.scores.Delivery).toBe(1);
  expect(visible(both, { kind: "Product", id: 0 })[0]?.stars).toBe(4);
  expect(visible(both, { kind: "Store", id: 1 }).some((r) => r.own)).toBe(
    false,
  );
});
it("rejects other buyers, wrong shipments, missing variants, early feedback and invalid ratings", () => {
  expect(submit(rows, [], p, e)).toBe(rows);
  expect(submit(rows, [o], { ...p, group: 1 }, e)).toBe(rows);
  expect(submit(rows, [o], { ...p, line: { ...p.line, variant: 1 } }, e)).toBe(
    rows,
  );
  const pending = { ...o, groups: o.groups.map((g) => ({ ...g, stage: 3 })) };
  expect(submit(rows, [pending], p, e)).toBe(rows);
  expect(invitations([pending], [])).toHaveLength(0);
  expect(invitations([o], [])).toHaveLength(2);
  for (const stars of [0, 1.2, 6])
    expect(submit(rows, [o], p, { ...e, stars })).toBe(rows);
});
it("scopes replies and moderation to the demo role", () => {
  const r = rows[0]!,
    a = { type: "reply" as const, text: "Thanks" };
  expect(changeFeedback(r, 1, a)).toBe(r);
  expect(changeFeedback(r, 0, a).reply).toBe("Thanks");
  expect(changeFeedback(r, "Admin", { type: "Hide" })).toBe(r);
  const reported = changeFeedback(r, "Buyer", { type: "report", text: "Spam" });
  expect(changeFeedback(reported, 0, { type: "Hide" })).toBe(reported);
  expect(
    visible([changeFeedback(reported, "Admin", { type: "Hide" })], r),
  ).toHaveLength(0);
  expect(
    changeFeedback(changeFeedback(r, "Buyer", { type: "helpful" }), "Buyer", {
      type: "helpful",
    }).votes,
  ).toBe(r.votes);
});
it("combines pet, photo and star filters without changing the full set", () => {
  const t = { kind: "Product" as const, id: 1 };
  expect(
    visible(rows, t, { ...defaults, photos: true, pet: "Cats", stars: 3 }),
  ).toHaveLength(1);
  expect(
    visible(rows, t, { ...defaults, sort: "Lowest rating" })[0]?.stars,
  ).toBe(3);
  expect(visible(rows, t)).toHaveLength(6);
});
