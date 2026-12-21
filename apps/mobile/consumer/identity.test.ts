import { expect, it } from "vitest";
import { canShare, detailsError } from "./identity";
it("accepts optional information and valid units", () => {
  expect(detailsError({})).toBe("");
  expect(
    detailsError({ Weight: "2.3", unit: "lb", Birthday: "2020-02-29" }),
  ).toBe("");
});
it("catches impossible dates and non-positive weights", () => {
  for (const data of [
    { Birthday: "2025-02-29" },
    { Birthday: "2999-10-10" },
    { Weight: "0" },
    { Weight: "-3" },
  ])
    expect(detailsError(data)).not.toBe("");
});
it("requires an assigned sample pet and a nonempty selection", () => {
  const data = { Allergies: "Chicken" };
  expect(canShare(1, ["Allergies"], data)).toBe(true);
  expect(canShare(2, ["Allergies"], data)).toBe(false);
  expect(canShare(1, [], data)).toBe(false);
  expect(canShare(1, ["Medications"], data)).toBe(false);
});
