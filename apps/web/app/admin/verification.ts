// Fictional fixtures for a single local review session on 18 December 2026.
export const kinds = ["Merchant", "Clinic", "Veterinarian"] as const;
export type Kind = (typeof kinds)[number];
export const roles = ["Super admin", "Reviewer", "View only"] as const;
export type Role = (typeof roles)[number];
export const states = [
  "Pending",
  "Renewal due",
  "Changes requested",
  "Approved",
  "Rejected",
  "Suspended",
] as const;
export type State = (typeof states)[number];
export const outcomes = {
  Approve: "Approved",
  "Request changes": "Changes requested",
  Reject: "Rejected",
  Suspend: "Suspended",
  "Start recheck": "Renewal due",
} as const;
export type Decision = keyof typeof outcomes;
export type Application = {
  id: string;
  name: string;
  kind: Kind;
  area: string;
  submitted: string;
  status: State;
  expiry: string;
  issue: string;
};
function sample(
  id: number,
  name: string,
  kind: Kind,
  area: string,
  submitted: string,
  status: State = "Pending",
  issue = "",
  expiry = "30 Jun 2027",
): Application {
  return { id: "PV-" + id, name, kind, area, submitted, status, issue, expiry };
}
export const initial = [
  sample(2048, "Willow Veterinary Centre", "Clinic", "Lekki", "18 Dec"),
  sample(2047, "Dr Simi Adeniyi", "Veterinarian", "Ikeja", "18 Dec"),
  sample(
    2046,
    "Paws & Whiskers",
    "Merchant",
    "Yaba",
    "17 Dec",
    "Pending",
    "The trading name differs from the registration extract.",
  ),
  sample(
    2045,
    "Dr Theo Eze",
    "Veterinarian",
    "Ikoyi",
    "17 Dec",
    "Renewal due",
    "",
    "17 Dec 2026",
  ),
  sample(
    2044,
    "Harbour Pet Clinic",
    "Clinic",
    "Victoria Island",
    "16 Dec",
    "Changes requested",
    "The premises certificate is missing.",
  ),
  sample(2043, "Tail & Trail", "Merchant", "Ajah", "16 Dec"),
  sample(2042, "Clover Animal Care", "Clinic", "Lekki", "15 Dec", "Approved"),
  sample(2041, "Paw & Pine", "Merchant", "Lekki", "15 Dec", "Approved"),
  sample(2040, "Dr Amara Bello", "Veterinarian", "Lekki", "15 Dec", "Approved"),
  sample(
    2039,
    "Meadow Pet Supply",
    "Merchant",
    "Surulere",
    "14 Dec",
    "Renewal due",
    "",
    "12 Dec 2026",
  ),
];
export const reviewers: Record<Role, string> = {
  "Super admin": "Kemi Cole",
  Reviewer: "Sam Obi",
  "View only": "Alex Ade",
};
export function documents(a: Application) {
  const labels = {
    Merchant: ["Business registration", "Trading address"],
    Clinic: ["Facility registration", "Premises certificate"],
    Veterinarian: ["Professional licence", "Clinic affiliation"],
  }[a.kind];
  return labels.map((label, index) => ({
    label,
    ref: "•••• " + a.id.slice(-4) + (index ? "B" : "A"),
    detail: index
      ? a.issue || a.area + ", Lagos · Matches application"
      : a.name +
        " · " +
        (a.expiry.endsWith("2026")
          ? "Previous credential expired " +
            a.expiry +
            ". Replacement valid until 30 Jun 2027"
          : "Valid until " + a.expiry),
  }));
}
export function actions(a: Application, role: Role): Decision[] {
  if (role === "View only") return [];
  switch (a.status) {
    case "Pending":
    case "Renewal due":
      return ["Approve", "Request changes", "Reject"];
    case "Approved":
      return role === "Super admin"
        ? ["Start recheck", "Suspend"]
        : ["Start recheck"];
    case "Suspended":
      return role === "Super admin" ? ["Start recheck"] : [];
    default:
      return [];
  }
}
export type EventRecord = {
  id: string;
  before: State;
  after: State;
  reason: string;
  impact: string;
  reviewer: string;
  role: Role;
  at: string;
  decision: Decision;
};
export type Review = {
  id: string;
  before: State;
  decision: Decision;
  reason: string;
  impact: string;
  checked: boolean;
};
export function decide(
  list: Application[],
  role: Role,
  r: Review,
): { error: string } | { list: Application[]; entry: EventRecord } {
  const a = list.find((x) => x.id === r.id);
  if (!a || !actions(a, role).includes(r.decision))
    return { error: "You don’t have permission for this decision." };
  if (r.before !== a.status)
    return { error: "The status changed. Reopen the application." };
  if (!r.checked)
    return { error: "Review the evidence and confirm your check." };
  if (r.decision === "Approve" && a.issue)
    return { error: "Resolve the evidence issue before approval." };
  if (!r.reason.trim()) return { error: "Enter a reason for your decision." };
  if (r.decision === "Suspend" && !r.impact.trim())
    return { error: "Document how existing commitments will be handled." };
  const after = outcomes[r.decision];
  const entry: EventRecord = {
    id: a.id,
    before: a.status,
    after,
    decision: r.decision,
    reason: r.reason.trim(),
    impact: r.decision === "Suspend" ? r.impact.trim() : "",
    reviewer: reviewers[role],
    role,
    at: new Date().toLocaleString("en-GB", {
      timeZone: "Africa/Lagos",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
  return {
    list: list.map((x) =>
      x === a
        ? {
            ...a,
            status: after,
            expiry: after === "Approved" ? "30 Jun 2027" : x.expiry,
          }
        : x,
    ),
    entry,
  };
}
export function matches(
  a: Application,
  query: string,
  kind: string,
  status: string,
) {
  return (
    (kind === "All" || kind === a.kind) &&
    (status === "All" || status === a.status) &&
    [a.name, a.area, a.id]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
}
