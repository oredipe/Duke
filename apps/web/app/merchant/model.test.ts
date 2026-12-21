import { expect, it } from "vitest";
import {
  orders,
  paymentStatus,
  advance,
  adjust,
  items,
  matches,
  status,
  total,
  type Order,
} from "./model";
const paid = orders[0]!,
  item = items[0]!;
function step(o: Order, note = "") {
  const result = advance(o, "Fulfilment", "advance", note);
  if ("error" in result) throw Error(result.error);
  return result.value;
}
it("moves a paid order through packing, tracking and evidenced delivery", () => {
  const packed = step(step(paid));
  expect(packed.stage).toBe("Packed");
  expect(() => step(packed, "TR-1")).toThrow(/Assign/);
  const assigned = advance(packed, "Fulfilment", "assign", "Pendoya");
  if ("error" in assigned) throw Error(assigned.error);
  const shipped = step(assigned.value, assigned.value.pickup!);
  expect(shipped.pickup).toBeUndefined();
  expect(() => step(shipped)).toThrow(/receipt/);
  const done = step(shipped, "Receipt 1");
  expect(done).toMatchObject({
    stage: "Delivered",
    tracking: "TEST-PP-1048-1",
    proof: "Receipt 1",
  });
  expect(total(done)).toBe(10500);
  expect(() => step(done)).toThrow();
});
it("blocks unpaid, view-only and other stores", () => {
  expect(() => step({ ...paid, stage: "Awaiting payment" })).toThrow();
  const other = { ...paid, shop: "Another store" };
  expect(matches(other, "", "All")).toBe(false);
  expect(() => step(other)).toThrow(/permission/);
  expect(advance(paid, "View only", "finance", "Review")).toHaveProperty(
    "error",
  );
  expect(adjust(item, "View only", "4", "Count")).toHaveProperty("error");
  expect(
    adjust({ ...item, shop: "Other" }, "Fulfilment", "8", "Count"),
  ).toHaveProperty("error");
});
it("holds fulfilment during finance review without changing the paid total", () => {
  const r = advance(
    paid,
    "Fulfilment",
    "finance",
    "Customer requested cancellation",
  );
  if ("error" in r) throw Error(r.error);
  expect(status(r.value)).toBe("Finance review");
  expect(total(r.value)).toBe(total(paid));
  expect(() => step(r.value)).toThrow();
});
it("requires a stock reason and records nonnegative counts", () => {
  for (const n of ["-1", "", "1.2"])
    expect(adjust(item, "Fulfilment", n, "Audit")).toHaveProperty("error");
  expect(adjust(item, "Fulfilment", "0", " ")).toHaveProperty("error");
  expect(adjust(item, "Fulfilment", "0", "Count")).toMatchObject({
    value: { stock: 0, history: ["4 → 0 · Count"] },
  });
});
it("keeps unconfirmed orders on hold and restricts delivery updates", () => {
  const pending = orders.find((o) => o.stage === "Awaiting payment")!;
  expect(paymentStatus(pending)).toBe("Pending");
  expect(() => step(pending)).toThrow();
  expect(paymentStatus(paid)).toBe("Paid");
  const shipped = orders.find((o) => o.stage === "Shipped")!;
  expect(advance(shipped, "View only", "advance", "Receipt")).toHaveProperty(
    "error",
  );
  expect(
    advance({ ...shipped, shop: "Other" }, "Fulfilment", "advance", "Receipt"),
  ).toHaveProperty("error");
  expect(paymentStatus(step(shipped, "Receipt"))).toBe("Paid");
});
it("rejects busy riders, mismatched codes and stale pickup after reassignment", () => {
  const packed = orders.find((o) => o.stage === "Packed")!;
  const assign = (o: Order, r: string) => advance(o, "Fulfilment", "assign", r);
  expect(assign(packed, "EO")).toHaveProperty("error");
  const assigned = assign(packed, "Pendoya");
  if ("error" in assigned) throw Error(assigned.error);
  expect(() => step(assigned.value, "")).toThrow(/code/);
  const next = assign(assigned.value, "AS");
  if ("error" in next) throw Error(next.error);
  expect(() => step(next.value, assigned.value.pickup!)).toThrow(/code/);
  const shipped = step(next.value, next.value.pickup);
  expect(assign(shipped, "Pendoya")).toHaveProperty("error");
  expect(shipped.events[0]).toContain("Ari Smith");
});
it("restricts dispatch, pauses delays and keeps ineligible orders out", () => {
  const packed = orders.find((o) => o.stage === "Packed")!;
  for (const o of [
    { ...packed, shop: "Other" },
    { ...packed, request: "Refund" },
    paid,
    orders.find((o) => o.stage === "Awaiting payment")!,
  ])
    expect(advance(o, "Fulfilment", "assign", "Pendoya")).toHaveProperty(
      "error",
    );
  expect(advance(packed, "View only", "assign", "Pendoya")).toHaveProperty(
    "error",
  );
  const delayed = advance(packed, "Fulfilment", "delay", "Road closure");
  if ("error" in delayed) throw Error(delayed.error);
  expect(matches(delayed.value, "", "Delayed")).toBe(true);
  expect(
    advance(delayed.value, "Fulfilment", "assign", "Pendoya"),
  ).toHaveProperty("error");
  expect(advance(delayed.value, "Fulfilment", "resolve", "")).toMatchObject({
    value: { issue: undefined },
  });
});
