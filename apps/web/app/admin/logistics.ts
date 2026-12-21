import { riders, store } from "../merchant/model";
import { reviewers, type Role, type EventRecord } from "./verification";

const nest = "Nest & Nuzzle";
export const fleet = [
  ...riders,
  {
    id: "JO",
    name: "Jide Oni",
    vehicle: "Red motorcycle",
    plate: "DEMO 206",
    provider: nest,
  },
  {
    id: "FA",
    name: "Fola Ade",
    vehicle: "Silver van",
    plate: "DEMO 238",
    provider: "Pendoya",
  },
];
export type Parcel = {
  id: string;
  shop: string;
  area: string;
  stage: "Packed" | "Rider assigned" | "In transit" | "Delivered" | "Failed";
  rider: string;
  due: string;
  evidence: string;
  issue: "Delayed" | "";
  lateBy?: number;
  disputed?: boolean;
};
export const samples: Parcel[] = [
  {
    id: "NN-2073",
    shop: nest,
    area: "Yaba",
    stage: "Failed",
    rider: "",
    due: "11:00",
    issue: "",
    evidence:
      "10:54 · Jide Oni could not reach the recipient. Parcel returned to store. Confirm a new delivery window before retrying.",
  },
  {
    id: "PP-1044",
    shop: store,
    area: "Lekki",
    stage: "In transit",
    rider: "KB",
    due: "11:30",
    issue: "Delayed",
    evidence:
      "10:20 · Pickup verified. Rider reported a road closure. Check the route and agree a new arrival time.",
  },
  {
    id: "NN-2071",
    shop: nest,
    area: "Ikeja",
    stage: "Delivered",
    rider: "JO",
    due: "10:30",
    lateBy: 12,
    issue: "",
    disputed: true,
    evidence:
      "10:42 · Receipt DEMO-71. Customer reports a damaged bowl. Store has offered a replacement.",
  },
  {
    id: "PP-1046",
    shop: store,
    area: "Yaba",
    stage: "Packed",
    rider: "",
    due: "14:00",
    issue: "",
    evidence: "11:26 · Packed and ready for pickup in Lekki.",
  },
  {
    id: "PP-1043",
    shop: store,
    area: "Ajah",
    stage: "Rider assigned",
    rider: "EO",
    due: "13:00",
    issue: "",
    evidence: "11:32 · Packed in Lekki. Pickup verification pending.",
  },
  {
    id: "NN-2075",
    shop: nest,
    area: "Ikoyi",
    stage: "In transit",
    rider: "FA",
    due: "14:30",
    issue: "",
    evidence: "11:28 · Pickup verified in Yaba.",
  },
  {
    id: "PP-1041",
    shop: store,
    area: "Lekki",
    stage: "Delivered",
    rider: "TA",
    due: "10:00",
    lateBy: 0,
    issue: "",
    evidence: "09:48 · Receipt DEMO-41.",
  },
  {
    id: "NN-2069",
    shop: nest,
    area: "Yaba",
    stage: "Delivered",
    rider: "JO",
    due: "09:30",
    lateBy: 0,
    issue: "",
    evidence: "09:14 · Receipt DEMO-69.",
  },
];
export type Board = { parcels: Parcel[]; paused: string[] };
export const startBoard: Board = { parcels: samples, paused: [] };
export const active = (p: Parcel) =>
  p.stage !== "Delivered" && p.stage !== "Failed";
export const job = (b: Board, id: string) =>
  b.parcels.find((p) => active(p) && p.rider === id);
export const riderName = (id: string) => fleet.find((r) => r.id === id)?.name;
export const available = (b: Board, p: Parcel) =>
  fleet.filter(
    (r) =>
      (r.provider === "Pendoya" || r.provider === p.shop) &&
      !job(b, r.id) &&
      !b.paused.includes(r.id),
  );
export const filters = {
  "Needs attention": (p: Parcel) =>
    !!p.disputed || !!p.issue || p.stage === "Failed",
  "Awaiting rider": (p: Parcel) => p.stage === "Packed",
  "In transit": (p: Parcel) => p.stage === "In transit",
  Delivered: (p: Parcel) => p.stage === "Delivered",
};
export function options(p: Parcel) {
  if (p.disputed) return ["Resolve dispute"] as const;
  if (p.issue === "Delayed") return ["Clear delay", "Report dispute"] as const;
  switch (p.stage) {
    case "Failed":
      return ["Schedule retry", "Report dispute"] as const;
    case "Packed":
      return ["Assign rider", "Report dispute"] as const;
    case "Rider assigned":
      return ["Reassign rider", "Report dispute"] as const;
    case "In transit":
      return ["Flag delay", "Report dispute"] as const;
    case "Delivered":
      return ["Report dispute"] as const;
  }
}
export type Operation =
  ReturnType<typeof options>[number] | "Pause rider" | "Resume rider";
export type Audit = Omit<EventRecord, "decision" | "before" | "after"> & {
  decision: string;
  before: string;
  after: string;
};
export function update(
  b: Board,
  role: Role,
  id: string,
  decision: Operation,
  reason: string,
  rider = "",
  due = "",
): { error: string } | { board: Board; entry: Audit } {
  if (role !== "Super admin")
    return { error: "Only super admins can make logistics changes." };
  if (reason.trim().length < 8)
    return { error: "Add a reason or outcome of at least 8 characters." };
  let board = b,
    before = "",
    after = "";
  if (decision === "Pause rider" || decision === "Resume rider") {
    const name = riderName(id);
    const paused = b.paused.includes(id);
    if (!name || job(b, id) || paused !== (decision === "Resume rider"))
      return { error: "Check the rider’s availability and active deliveries." };
    before = name + (paused ? " · Paused" : " · Available");
    after = name + (paused ? " · Available" : " · Paused");
    board = {
      ...b,
      paused: paused ? b.paused.filter((x) => x !== id) : [...b.paused, id],
    };
  } else {
    const p = b.parcels.find((x) => x.id === id);
    if (!p || !options(p).some((x) => x === decision))
      return {
        error: "This action is unavailable at the current delivery stage.",
      };
    const next = { ...p };
    switch (decision) {
      case "Assign rider":
      case "Reassign rider":
        if (!available(b, p).some((r) => r.id === rider))
          return { error: "Select an available rider for this store." };
        next.stage = "Rider assigned";
        next.rider = rider;
        break;
      case "Flag delay":
        next.issue = "Delayed";
        break;
      case "Report dispute":
        next.disputed = true;
        break;
      case "Resolve dispute":
        next.disputed = false;
        break;
      case "Schedule retry":
      case "Clear delay":
        if (
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(due) ||
          due <= "12:00" ||
          due <= p.due
        )
          return {
            error: "Choose a time later than noon and the previous deadline.",
          };
        next.due = due;
        next.issue = "";
        if (decision === "Schedule retry") {
          next.stage = "Packed";
          next.rider = "";
        }
        break;
    }
    const summary = (x: Parcel) =>
      [x.disputed ? "Disputed" : x.issue || x.stage, riderName(x.rider), x.due]
        .filter(Boolean)
        .join(" · ");
    before = summary(p);
    after = summary(next);
    board = { ...b, parcels: b.parcels.map((x) => (x === p ? next : x)) };
  }
  return {
    board,
    entry: {
      id,
      decision,
      before,
      after,
      role,
      reviewer: reviewers[role],
      reason: reason.trim(),
      impact: "",
      at: new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos" }),
    },
  };
}
