import { it, expect } from "vitest";
import { change, confirm, quote, valid, returnLine, key } from "./model";
const a = { id: 0, variant: 0, qty: 1 },
  b = { id: 1, variant: 1, qty: 1 };
it("combines quantities and charges one delivery fee per seller", () => {
  const cart = change([a, b], a, 1);
  expect(quote(cart, 0)).toMatchObject({
    items: 20500,
    delivery: 4000,
    total: 24500,
  });
  expect(quote(cart, 0, true).total).toBe(26000);
  expect(change(cart, a, -2)).toEqual([b]);
});
it("rejects invalid stock, quantities, duplicates and unavailable variants", () => {
  for (const cart of [
    [],
    [a, a],
    [{ ...a, qty: 5 }],
    [{ ...a, qty: -1 }],
    [{ ...a, id: 7 }],
    [{ ...a, variant: 9 }],
    [{ ...b, id: 999 }],
  ])
    expect(valid(cart)).toBe(false);
  expect(change([a], a, 4)).toEqual([a]);
});
it("never creates orders on pending, failure or repeated confirmation", () => {
  for (const outcome of ["pending", "failed"] as const)
    expect(confirm([], 1, [a], 0, false, outcome)).toEqual([]);
  const orders = confirm([], 1, [a], 0, false, "confirmed");
  expect(orders).toHaveLength(1);
  expect(confirm(orders, 1, [a], 0, false, "confirmed")).toBe(orders);
  expect(confirm([], 2, [], 0, false, "confirmed")).toEqual([]);
});
it("restricts returns to a delivered shipment's own lines, once", () => {
  const g = quote([a, b], 0).groups[0]!;
  expect(returnLine(g, a, "Damaged", true)).toBe(g);
  const delivered = { ...g, stage: 4 };
  expect(returnLine(delivered, b, "Damaged", true)).toBe(delivered);
  const requested = returnLine(delivered, a, "Damaged", true);
  expect(requested.returns[key(a)]?.status).toBe("Return requested");
  expect(returnLine(requested, a, "Damaged", true)).toBe(requested);
});
