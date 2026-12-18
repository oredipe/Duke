import { it, expect } from "vitest";
import {
  initial,
  decide,
  documents,
  matches,
  type Review,
} from "./verification";
const review: Review = {
  id: "PV-2048",
  before: "Pending",
  reason: "Sample evidence checked",
  decision: "Approve",
  checked: true,
  impact: "",
};
it("records the reviewer and transition without changing the original", () => {
  const result = decide(initial, "Reviewer", review);
  if ("error" in result) throw Error(result.error);
  expect(result.entry).toMatchObject({
    before: "Pending",
    after: "Approved",
    reviewer: "Sam Obi",
  });
  expect(initial[0]?.status).toBe("Pending");
  expect(decide(result.list, "Reviewer", review)).toHaveProperty("error");
});
it("requires evidence, current status and a reason", () => {
  for (const patch of [
    { checked: false },
    { reason: " " },
    { id: "PV-2046" },
    { id: "unknown" },
    { before: "Renewal due" as const },
  ])
    expect(
      decide(initial, "Super admin", { ...review, ...patch }),
    ).toHaveProperty("error");
  expect(
    decide(initial, "Reviewer", {
      ...review,
      id: "PV-2046",
      decision: "Request changes",
    }),
  ).toHaveProperty("entry.after", "Changes requested");
});
it("prevents unauthorized actions and requires a suspension plan", () => {
  expect(decide(initial, "View only", review)).toHaveProperty("error");
  const suspension: Review = {
    ...review,
    id: "PV-2042",
    before: "Approved",
    decision: "Suspend",
  };
  expect(decide(initial, "Super admin", suspension)).toHaveProperty("error");
  const complete = {
    ...suspension,
    impact: "Review existing visits with the clinic",
  };
  expect(decide(initial, "Reviewer", complete)).toHaveProperty("error");
  expect(decide(initial, "Super admin", complete)).toHaveProperty(
    "entry.after",
    "Suspended",
  );
});
it("filters sample entries, masks references and allows review of renewals", () => {
  expect(
    initial.filter((x) => matches(x, "Theo", "Veterinarian", "Renewal due")),
  ).toHaveLength(1);
  expect(
    initial.flatMap(documents).every((d) => d.ref.startsWith("••••")),
  ).toBe(true);
  expect(
    decide(initial, "Reviewer", {
      ...review,
      id: "PV-2045",
      before: "Renewal due",
    }),
  ).toHaveProperty("entry.after", "Approved");
});
