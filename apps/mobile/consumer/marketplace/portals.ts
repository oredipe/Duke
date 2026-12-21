import { changeFeedback, samples, type Feedback } from "./feedback";

export type Portal = "merchant" | "merchant:1" | "admin";
export type ReviewRow = Feedback & {
  resolution?: { reason: string; at: string };
};
export const mobileOrigin = "http://127.0.0.1:8084";
export const portalOrigin = "http://127.0.0.1:3001";
export const channel = "pendoya-review-preview";
export function fixtures(): ReviewRow[] {
  return samples().map((r) => {
    if (r.uid === "Product0-0") return { ...r, report: "Spam" };
    if (r.uid === "Store1-1") return { ...r, report: "Offensive content" };
    if (r.uid === "Product1-2") return { ...r, report: "Personal information" };
    return r;
  });
}
export function scoped(rows: ReviewRow[], portal: Portal) {
  if (portal === "admin") return rows.filter((r) => r.report);
  return rows
    .filter(
      (r) =>
        r.seller === (portal === "merchant:1" ? 1 : 0) && r.decision !== "Hide",
    )
    .map((r) => {
      const copy = { ...r };
      delete copy.report;
      delete copy.decision;
      delete copy.resolution;
      return copy;
    });
}
export type Command = {
  uid: string;
  type: "reply" | "Hide" | "Keep";
  text: string;
};
export function applyReview(
  row: ReviewRow,
  portal: Portal,
  cmd: Command,
  at: string,
): ReviewRow {
  if (
    row.uid !== cmd.uid ||
    typeof cmd.text !== "string" ||
    !cmd.text.trim() ||
    cmd.text.length > 500
  )
    return row;
  if (portal !== "admin" && cmd.type === "reply")
    return changeFeedback(row, portal === "merchant:1" ? 1 : 0, {
      type: "reply",
      text: cmd.text,
    });
  if (portal !== "admin" || (cmd.type !== "Keep" && cmd.type !== "Hide"))
    return row;
  const next = changeFeedback(row, "Admin", { type: cmd.type });
  return next === row
    ? row
    : { ...next, resolution: { reason: cmd.text.trim(), at } };
}
