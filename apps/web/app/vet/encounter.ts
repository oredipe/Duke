import { clinic, visits, available, type Visit } from "../clinic/schedule";

// Fixed sample identity for this local design preview.
export const assigned = (v: Visit) =>
  v.clinic === clinic && v.vet === 0 && !v.cancelled;
export type Encounter = Visit & {
  state: "Confirmed" | "In progress" | "Completed" | "No-show";
  shared: boolean;
  note: string;
  signed: boolean;
  corrections: string[];
  summary: string;
  followUp: string;
  released: boolean;
  outcome: string;
};
export const today = visits
  .filter((v) => assigned(v) && v.day === 0)
  .map((v): Encounter => ({
    ...v,
    state: "Confirmed",
    shared: v.id === 101 || v.id === 108,
    note: "",
    signed: false,
    corrections: [],
    summary: "",
    followUp: "",
    released: false,
    outcome: "",
  }));
export function sharedRecord(v: Encounter) {
  if (!assigned(v) || !v.shared || v.state === "No-show") return;
  return v.id === 101
    ? "Shared screening · 16 Dec 2026 · Skin & coat. The owner requested a review. Screening does not establish a diagnosis."
    : v.id === 108
      ? "Shared visit summary · 8 Dec 2026 · The owner requested a follow-up discussion."
      : undefined;
}
export type Action =
  | { kind: "start" | "sign" | "release" | "revoke" }
  | {
      kind: "note" | "summary" | "followUp" | "append" | "complete" | "absence";
      text: string;
    };
export function update(
  v: Encounter,
  a: Action,
): { value: Encounter } | { error: string } {
  if (!assigned(v))
    return { error: "You don’t have access to this appointment." };
  const apply = (changes: Partial<Encounter>) => ({
    value: { ...v, ...changes },
  });
  const text = "text" in a ? a.text.trim() : "";
  if (a.kind === "revoke") return apply({ shared: false });
  if (v.state === "Confirmed") {
    if (a.kind === "start") return apply({ state: "In progress" });
    if (a.kind === "absence")
      return text
        ? apply({ state: "No-show", outcome: text })
        : { error: "Add a reason for the no-show." };
  }
  if (v.state === "In progress") {
    if (a.kind === "note" && !v.signed) return apply({ note: a.text });
    if (a.kind === "sign" && !v.signed)
      return v.note.trim()
        ? apply({ signed: true })
        : { error: "Write a private note before signing." };
    if (a.kind === "complete" && v.signed)
      return text
        ? apply({ state: "Completed", outcome: text })
        : { error: "Record the visit outcome." };
  }
  if (v.state === "In progress" || v.state === "Completed") {
    if (a.kind === "append" && v.signed)
      return text
        ? apply({ corrections: [...v.corrections, text] })
        : { error: "Enter a correction." };
    if (!v.released) {
      if (a.kind === "summary") return apply({ summary: a.text });
      if (a.kind === "followUp") return apply({ followUp: a.text });
      if (a.kind === "release" && v.signed)
        return v.summary.trim()
          ? apply({ released: true })
          : { error: "Write the owner summary before releasing it." };
    }
  }
  return { error: "This action is unavailable for this visit." };
}
export function ownerCopy(v: Encounter) {
  if (assigned(v) && v.released && v.signed)
    return { summary: v.summary, followUp: v.followUp };
}
export const free = (time: string) =>
  available(visits, { vet: 0, day: 0, time });
