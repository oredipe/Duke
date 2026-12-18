import { it, expect } from "vitest";
import {
  today,
  free,
  sharedRecord,
  ownerCopy,
  update,
  type Encounter,
  type Action,
} from "./encounter";
const first = today[0]!;
function run(v: Encounter, a: Action) {
  const r = update(v, a);
  if ("error" in r) throw Error(r.error);
  return r.value;
}
const active = run(first, { kind: "start" });
const signed = run(run(active, { kind: "note", text: "Private example" }), {
  kind: "sign",
});
it("limits patient records to assigned visits with consent", () => {
  expect(sharedRecord(first)).toBeTruthy();
  expect(sharedRecord(run(first, { kind: "revoke" }))).toBeUndefined();
  expect(sharedRecord(today[1]!)).toBeUndefined();
  for (const v of [
    { ...first, vet: 1 },
    { ...first, clinic: "Other" },
    { ...first, cancelled: true },
  ]) {
    expect(sharedRecord(v)).toBeUndefined();
    expect(update(v, { kind: "start" })).toHaveProperty("error");
  }
});
it("rejects empty signatures and preserves the signed original", () => {
  expect(() => run(active, { kind: "sign" })).toThrow();
  expect(() => run(signed, { kind: "note", text: "Replacement" })).toThrow();
  const done = run(signed, { kind: "complete", text: "Visit finished" });
  const amended = run(done, { kind: "append", text: "Clarification" });
  expect(amended.note).toBe("Private example");
  expect(amended.corrections).toEqual(["Clarification"]);
  expect(done.corrections).toEqual([]);
});
it("releases only owner-facing fields after explicit approval", () => {
  const draft = run(signed, { kind: "summary", text: "Owner example" });
  expect(ownerCopy(draft)).toBeUndefined();
  expect(() => run({ ...draft, signed: false }, { kind: "release" })).toThrow();
  const published = run(draft, { kind: "release" });
  expect(ownerCopy(published)).toEqual({
    summary: "Owner example",
    followUp: "",
  });
  expect(() => run(published, { kind: "summary", text: "New" })).toThrow();
});
it("requires reasons and does not reopen no-shows", () => {
  expect(() => run(first, { kind: "absence", text: " " })).toThrow();
  expect(() => run(signed, { kind: "complete", text: " " })).toThrow();
  expect(() =>
    run(run(first, { kind: "absence", text: "Missed" }), { kind: "start" }),
  ).toThrow();
});
it("keeps assigned appointments and breaks out of availability", () => {
  expect(free("09:00")).toBe(false);
  expect(free("13:30")).toBe(false);
  expect(free("09:30")).toBe(true);
});
