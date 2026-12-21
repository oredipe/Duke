import { it, expect } from "vitest";
import {
  stages,
  deliveredStage,
  addresses,
  addressLabel,
  findAddresses,
  savedMatch,
  makeAddress,
  productSelection,
  product,
  change,
  confirm,
  ongoing,
  deliveryProgress,
  methods,
  quote,
  valid,
  returnLine,
  key,
} from "./model";
const a = { id: 0, variant: 0, qty: 1 },
  b = { id: 1, variant: 1, qty: 1 };
it("combines quantities and charges one delivery fee per seller", () => {
  const cart = change([a, b], a, 1);
  expect(quote(cart, addresses[0])).toMatchObject({
    items: 20500,
    delivery: 4000,
    total: 24500,
  });
  expect(quote(cart, addresses[0], true).total).toBe(26000);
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
    expect(confirm([], 1, [a], addresses[0], false, outcome)).toEqual([]);
  const orders = confirm([], 1, [a], addresses[0], false, "confirmed");
  expect(orders).toHaveLength(1);
  expect(confirm(orders, 1, [a], addresses[0], false, "confirmed")).toBe(
    orders,
  );
  expect(confirm([], 2, [], addresses[0], false, "confirmed")).toEqual([]);
});
it("restricts returns to a delivered shipment's own lines, once", () => {
  const g = quote([a, b], addresses[0]).groups[0]!;
  expect(returnLine(g, a, "Damaged", true)).toBe(g);
  const delivered = { ...g, stage: deliveredStage };
  expect(returnLine(delivered, b, "Damaged", true)).toBe(delivered);
  const requested = returnLine(delivered, a, "Damaged", true);
  expect(requested.returns[key(a)]?.status).toBe("Return requested");
  expect(returnLine(requested, a, "Damaged", true)).toBe(requested);
});

it("keeps the selected size and its cart quantity in sync", () => {
  const p = product(0),
    large = { ...a, variant: 1, qty: 2 };
  expect(productSelection([], p)).toEqual({ variant: 0, quantity: 0 });
  expect(productSelection([large], p)).toEqual({ variant: 1, quantity: 2 });
  expect(productSelection([large], p, 0).quantity).toBe(0);
  expect(productSelection([large, a], p, 0).quantity).toBe(1);
  expect(productSelection(change([large, a], a, -1), p, 0).quantity).toBe(0);
  expect(productSelection([large], product(1)).quantity).toBe(0);
  expect(productSelection(change([large], large, 1), p).quantity).toBe(2);
});
it("searches saved addresses and sample streets without duplicates", () => {
  expect(findAddresses(addresses, "YABA, demo")).toEqual([addresses[1]]);
  expect(findAddresses(addresses, "unknown")).toEqual([]);
  const [sample] = findAddresses(addresses, "Ikoyi");
  expect(findAddresses([sample!, ...addresses], "ikoyi")).toEqual([sample]);
  expect(findAddresses(addresses, "")).toEqual(addresses);
});
it("validates new addresses and prices delivery by area", () => {
  expect(makeAddress(" ", "Lekki")).toBeUndefined();
  expect(makeAddress("1 Test Close", "  ")).toBeUndefined();
  const address = makeAddress(" 1 Test  Close ", "lekki ")!;
  expect(addressLabel(address)).toBe("1 Test Close, lekki, Lagos");
  expect(quote([a], address).delivery).toBe(1500);
  expect(quote([a], { ...address, area: "Ikeja" }).delivery).toBe(2000);
  const [order] = confirm([], 1, [a], address, false, "confirmed");
  address.area = "Yaba";
  expect(order?.address.area).toBe("lekki");
  expect(
    confirm([], 1, [a], { street: "", area: "" }, false, "confirmed"),
  ).toEqual([]);
});

it("keeps address book results scoped to saved entries and reuses existing addresses", () => {
  const extra = { street: "99 Test Lane", area: "Ikoyi" };
  expect(findAddresses(addresses, "Ikoyi", true)).toEqual([]);
  const saved = [extra, ...addresses];
  expect(findAddresses(saved, "ikoyi", true)).toEqual([extra]);
  expect(savedMatch(saved, { street: "99 TEST  lane", area: "ikoyi" })).toBe(
    extra,
  );
  expect(savedMatch(addresses, extra)).toBeUndefined();
});

it("only creates prepaid orders after confirmation", () => {
  for (const method of methods) {
    for (const outcome of ["pending", "failed"] as const)
      expect(confirm([], 1, [a], addresses[0], false, outcome, method)).toEqual(
        [],
      );
    expect(
      confirm([], 1, [a], addresses[0], false, "confirmed", method)[0]?.method,
    ).toBe(method);
  }
  expect(
    confirm(
      [],
      1,
      [a],
      addresses[0],
      false,
      "confirmed",
      "unsupported" as (typeof methods)[number],
    ),
  ).toEqual([]);
});
it("keeps a split order ongoing until the last delivery", () => {
  const [o] = confirm([], 1, [a, b], addresses[0], false, "confirmed");
  expect(o!.groups.reduce((n, g) => n + g.subtotal + g.fee, 0)).toBe(o!.total);
  o!.groups[0]!.stage = deliveredStage;
  expect(ongoing(o!)).toBe(true);
  expect(deliveryProgress(o!)).toBe("1 of 2 delivered");
  o!.groups[1]!.stage = deliveredStage;
  expect(ongoing(o!)).toBe(false);
});

it("shows fulfilment once on single-parcel orders", () => {
  const [order] = confirm([], 1, [a], addresses[0], false, "confirmed");
  expect(stages[order!.groups[0]!.stage]).toBe("Order received");
  expect(deliveryProgress(order!)).toBeNull();
  order!.groups[0]!.stage = deliveredStage;
  expect(deliveryProgress(order!)).toBeNull();
});
