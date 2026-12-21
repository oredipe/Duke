import { sampleOrder } from "./feedback";
import { visibleCode, deliveryUpdates } from "./tracking";
import { it, expect } from "vitest";
import { addresses, quote, stages, returnLine } from "./model";
import { assignedRider, simulate } from "./tracking";
const [a, b] = quote(
  [
    { id: 0, variant: 0, qty: 1 },
    { id: 1, variant: 0, qty: 1 },
  ],
  addresses[0],
).groups;
const arrive = (seller = 0) =>
  simulate(
    { ...a!, seller, stage: stages.indexOf("Out for delivery") },
    999,
    { type: "advance" },
    0,
  );
it("assigns a rider only after packing and gates handoff on arrival", () => {
  let g = a!;
  expect(assignedRider(g)).toBeUndefined();
  while (stages[g.stage] !== "Rider arrived") {
    expect(g.handoff).toBeUndefined();
    expect(simulate(g, 999, { type: "verify", code: "1234" }, 0)).toBe(g);
    g = simulate(g, 999, { type: "advance" }, 0);
  }
  expect(assignedRider(g)).toBeDefined();
  expect(simulate(g, 999, { type: "advance" }, 0)).toBe(g);
  expect(returnLine(g, g.lines[0]!, "Test", false)).toBe(g);
});
it("rejects the other parcel’s code, expires and replaces codes, and prevents reuse", () => {
  const g = arrive(),
    other = arrive(b!.seller);
  const verify = { type: "verify", code: g.handoff!.code } as const;
  expect(simulate(other, 999, verify, 1).handoff?.attempts).toBe(1);
  expect(simulate(g, 999, verify, 300000)).toBe(g);
  const next = simulate(g, 999, { type: "replace" }, 300001);
  expect(simulate(next, 999, verify, 300002).confirmedAt).toBeUndefined();
  const done = simulate(
    next,
    999,
    { type: "verify", code: next.handoff!.code },
    300003,
  );
  expect(stages[done.stage]).toBe("Delivered");
  expect(done.handoff).toBeUndefined();
  expect(simulate(done, 999, verify, 300004)).toBe(done);
});
it("blocks entry after three wrong attempts until replacement", () => {
  let g = arrive();
  for (let i = 0; i < 3; i++)
    g = simulate(g, 999, { type: "verify", code: "0000" }, i);
  expect(simulate(g, 999, { type: "verify", code: g.handoff!.code }, 4)).toBe(
    g,
  );
  expect(simulate(g, 999, { type: "replace" }, 5).handoff?.attempts).toBe(0);
});
it("links the active parcel without exposing a code in notifications", () => {
  const g = arrive(1);
  const o = { ...sampleOrder(), groups: [sampleOrder().groups[0]!, g] };
  const updates = deliveryUpdates([o], []);
  expect(updates).toHaveLength(1);
  expect(updates[0]).toMatchObject({ group: 1, order: o.id, unread: true });
  expect(JSON.stringify(updates)).not.toContain(g.handoff!.code);
  expect(deliveryUpdates([o], [updates[0]!.id])[0]?.unread).toBe(false);
});
it("shows each parcel's code from payment through arrival and removes stale codes", () => {
  let g = a!;
  const first = visibleCode(g, 999, 0)!;
  expect(first).toMatch(/^\d{4}$/);
  expect(first).not.toBe(visibleCode(b!, 999, 0));
  expect(simulate(g, 999, { type: "verify", code: first }, 0)).toBe(g);
  while (stages[g.stage] !== "Rider arrived") {
    g = simulate(g, 999, { type: "advance" }, 0);
    expect(visibleCode(g, 999, 1)).toBe(first);
  }
  expect(visibleCode(g, 999, 300000)).toBeUndefined();
  const next = simulate(g, 999, { type: "replace" }, 300001);
  expect(visibleCode(next, 999, 300002)).not.toBe(first);
  const done = simulate(
    next,
    999,
    { type: "verify", code: next.handoff!.code },
    300003,
  );
  expect(visibleCode(done, 999, 300004)).toBeUndefined();
});
