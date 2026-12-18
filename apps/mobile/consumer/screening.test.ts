import { it, expect } from "vitest";
import { milo } from "./model";
import { gate, finishScan, forPet, setShared, type Request } from "./screening";
const request: Request = {
  petId: 1,
  area: "Ears",
  photo: "jump",
  quality: "clear",
  safety: "none",
  consent: true,
};
const reports = finishScan(request, [milo], [], 1, "Contact a vet");
it("routes possible emergencies away from photos and processing", () => {
  for (const safety of ["yes", "unsure"] as const) {
    expect(gate({ ...request, safety, quality: undefined }, [milo])).toBe(
      "urgent",
    );
    expect(
      finishScan(
        { ...request, safety },
        [milo],
        [],
        1,
        "Monitor with guidance",
      ),
    ).toEqual([]);
  }
});
it("requires safety clearance, a usable sample and processing consent", () => {
  for (const change of [
    { safety: undefined },
    { quality: "blurry" as const },
    { quality: "unsupported" as const },
    { consent: false },
  ]) {
    expect(
      finishScan({ ...request, ...change }, [milo], [], 1, "Contact a vet"),
    ).toEqual([]);
  }
});
it("allows one private report per request even on retry", () => {
  expect(reports).toHaveLength(1);
  expect(reports[0]?.shared).toBe(false);
  expect(finishScan(request, [milo], reports, 1, "Contact a vet")).toBe(
    reports,
  );
});
it("keeps history scoped to owned pets", () => {
  expect(forPet(reports, [milo], 1)).toEqual(reports);
  expect(forPet(reports, [], 1)).toEqual([]);
  expect(forPet(reports, [milo, { ...milo, id: 2 }], 2)).toEqual([]);
  expect(finishScan(request, [], [], 1, "Contact a vet")).toEqual([]);
});
it("requires separate sharing consent and allows revocation", () => {
  expect(setShared(reports, [milo], 1, true)).toBe(reports);
  expect(setShared(reports, [], 1, true, true)).toEqual(reports);
  const shared = setShared(reports, [milo], 1, true, true);
  expect(shared[0]?.shared).toBe(true);
  expect(setShared(shared, [milo], 1, false)).toEqual(reports);
});
