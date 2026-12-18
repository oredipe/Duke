import { expect, it } from "vitest";
import { visits, change, available, type Change } from "./schedule";
const slot = { day: 0, time: "09:30", vet: 0 };
const move: Change = {
  kind: "move",
  slot,
  reason: "Owner requested",
  consent: false,
};
const cancel: Change = { kind: "cancel", reason: "Owner requested" };
it("moves once, releases the old slot and preserves history", () => {
  const r = change(visits, 101, "Manager", move);
  if ("error" in r) throw Error(r.error);
  const list = visits.map((v) => (v.id === 101 ? r.value : v));
  expect(available(list, visits[0]!)).toBe(true);
  expect(
    change(list, 102, "Manager", { ...move, consent: true }),
  ).toHaveProperty("error");
  expect(r.value.history[0]).toContain("09:30");
});
it("rejects breaks, closures, absences and conflicts", () => {
  for (const x of [
    { time: "13:00" },
    { day: 2 },
    { day: 1, time: "15:00" },
    { day: 3, vet: 2 },
    { time: "09:00" },
    { time: "09:15" },
  ])
    expect(available(visits, { ...slot, ...x })).toBe(false);
});
it("requires owner agreement for vet changes and checks video eligibility", () => {
  expect(change(visits, 102, "Manager", move)).toHaveProperty("error");
  expect(
    change(visits, 102, "Manager", { ...move, consent: true }),
  ).toHaveProperty("value");
  expect(
    change(visits, 103, "Manager", {
      ...move,
      slot: { ...slot, vet: 1 },
      consent: true,
    }),
  ).toHaveProperty("error");
});
it("rejects read-only and cross-clinic changes", () => {
  for (const action of [move, cancel]) {
    expect(change(visits, 101, "View only", action)).toHaveProperty("error");
    expect(
      change([{ ...visits[0]!, clinic: "Other" }], 101, "Manager", action),
    ).toHaveProperty("error");
  }
});
it("keeps cancellation records and prevents editing them", () => {
  expect(
    change(visits, 101, "Manager", { ...cancel, reason: " " }),
  ).toHaveProperty("error");
  const r = change(visits, 101, "Manager", cancel);
  if ("error" in r) throw Error(r.error);
  expect(available([r.value], r.value)).toBe(true);
  expect(change([r.value], 101, "Manager", move)).toHaveProperty("error");
});
