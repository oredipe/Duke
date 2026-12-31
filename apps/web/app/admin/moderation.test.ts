import { expect, it } from "vitest";
import { cases, moderate, permissions } from "./moderation";
const request = {
  id: "CM-104",
  before: "Pending",
  action: "Escalate",
  reason: "Urgent safety review required.",
} as const;
it("records one escalation and rejects stale or duplicate decisions", () => {
  const r = moderate(cases, "Reviewer", request);
  if ("error" in r) throw Error(r.error);
  expect(r.entry).toMatchObject({
    after: "Escalated",
    before: "Pending",
    role: "Reviewer",
    reason: request.reason,
  });
  expect(moderate(r.list, "Reviewer", request)).toHaveProperty("error");
});
it("requires reasons and limits urgent actions", () => {
  expect(
    moderate(cases, "Reviewer", { ...request, reason: "  " }),
  ).toHaveProperty("error");
  expect(
    moderate(cases, "Reviewer", { ...request, action: "Keep visible" }),
  ).toHaveProperty("error");
  expect(moderate(cases, "View only", request)).toHaveProperty("error");
  expect(permissions(cases[1]!, "Reviewer")).toEqual([]);
});
it("reserves appeal decisions for super admins", () => {
  const appeal = {
    ...request,
    id: "CM-103",
    before: "Appeal",
    action: "Restore content",
  } as const;
  expect(moderate(cases, "Reviewer", appeal)).toHaveProperty("error");
  expect(moderate(cases, "Super admin", appeal)).toHaveProperty(
    "entry.after",
    "Restored",
  );
});
