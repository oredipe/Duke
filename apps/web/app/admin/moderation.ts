import { reviewers, type Role } from "./verification";
import type { Audit } from "./logistics";
type Stage =
  | "Pending"
  | "Escalated"
  | "Appeal"
  | "Removed"
  | "Kept"
  | "Restored"
  | "Upheld";
export type Case = {
  id: string;
  group: string;
  kind: "Post" | "Reply";
  reason: string;
  excerpt: string;
  stage: Stage;
  urgent?: boolean;
  appeal?: string;
};
export const cases: Case[] = [
  {
    id: "CM-104",
    group: "Dog training",
    kind: "Reply",
    reason: "Dangerous health advice",
    excerpt:
      "A reply recommends skipping emergency care. The original question describes a possible emergency.",
    stage: "Pending",
    urgent: true,
  },
  {
    id: "CM-103",
    group: "Cat life",
    kind: "Post",
    reason: "Spam",
    excerpt: "A lost cat notice appeared several times in the same discussion.",
    appeal:
      "The second notice was an update with a new sighting. Please review both posts.",
    stage: "Appeal",
  },
  {
    id: "CM-102",
    group: "Outdoor adventures",
    kind: "Post",
    reason: "Scam",
    excerpt:
      "An organiser requests a transfer to a personal account for an unverified park permit.",
    stage: "Pending",
  },
  {
    id: "CM-101",
    group: "Small pets",
    kind: "Reply",
    reason: "Harassment",
    excerpt:
      "A personal attack on another member was reported during a discussion about rabbit enclosures.",
    stage: "Escalated",
  },
];
const outcomes = {
  "Keep visible": "Kept",
  "Remove content": "Removed",
  Escalate: "Escalated",
  "Restore content": "Restored",
  "Uphold removal": "Upheld",
} as const;
export type Action = keyof typeof outcomes;
export function permissions(item: Case, role: Role): Action[] {
  if (role === "Super admin") {
    if (item.stage === "Appeal") return ["Restore content", "Uphold removal"];
    if (item.stage === "Pending" || item.stage === "Escalated")
      return ["Remove content", "Keep visible"];
  }
  if (role === "Reviewer" && item.stage === "Pending")
    return item.urgent ? ["Escalate"] : ["Escalate", "Keep visible"];
  return [];
}
export function moderate(
  list: Case[],
  role: Role,
  request: { id: string; before: Stage; action: Action; reason: string },
): { error: string } | { list: Case[]; entry: Audit } {
  const item = list.find((i) => i.id === request.id);
  const { action, before } = request;
  if (
    !item ||
    item.stage !== before ||
    !permissions(item, role).includes(action)
  )
    return { error: "This action is unavailable for this case or role." };
  const reason = request.reason.trim();
  if (reason.length < 10 || reason.length > 500)
    return { error: "Give a decision reason in 10 to 500 characters." };
  const after = outcomes[action];
  return {
    list: list.map((i) => (i === item ? { ...i, stage: after } : i)),
    entry: {
      id: item.id,
      decision: action,
      before,
      after,
      reason,
      role,
      reviewer: reviewers[role],
      impact: "",
      at: new Date().toLocaleTimeString("en-GB", {
        timeZone: "Africa/Lagos",
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  };
}
