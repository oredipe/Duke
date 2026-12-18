import { expect, it } from "vitest";
import {
  orders,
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
  expect(() => step(packed)).toThrow(/tracking/);
  const shipped = step(packed, "TR-1");
  expect(() => step(shipped)).toThrow(/receipt/);
  const done = step(shipped, "Receipt 1");
  expect(done).toMatchObject({
    stage: "Delivered",
    tracking: "TR-1",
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
