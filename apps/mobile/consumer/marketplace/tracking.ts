import { sellers, stages, type Order, type Shipment } from "./model";

// Fictional dispatch events and deterministic codes for the local preview only.
const riders = [
  {
    name: "Tobi Aina",
    initials: "TA",
    vehicle: "Blue motorcycle",
    plate: "DEMO 042",
    minutes: 15,
  },
  {
    name: "Kemi Bello",
    initials: "KB",
    vehicle: "White van",
    plate: "DEMO 081",
    minutes: 25,
  },
];
export function assignedRider(g: Shipment) {
  return g.stage >= stages.indexOf("Rider assigned")
    ? riders[g.seller]
    : undefined;
}
export function estimate(g: Shipment) {
  const rider = assignedRider(g);
  switch (stages[g.stage]) {
    case "Delivered":
      return "Delivered";
    case "Rider arrived":
      return "Ready for handoff";
    case "Out for delivery":
      return "In about " + rider!.minutes + " min";
    case "Picked up":
      return "In about " + (rider!.minutes + 10) + " min";
    case "Rider assigned":
      return "Pickup in about 10 min";
    default:
      return sellers[g.seller]!.eta;
  }
}
// Show the preview code throughout fulfilment. Verification only opens at the door.
function initialCode(orderId: number, seller: number) {
  return String((orderId * 37 + seller * 239 + 1531) % 10000).padStart(4, "0");
}
export function visibleCode(g: Shipment, orderId: number, now: number) {
  const stage = stages[g.stage];
  if (!stage || stage === "Delivered") return;
  if (stage !== "Rider arrived") return initialCode(orderId, g.seller);
  const h = g.handoff;
  if (h && now < h.expires && h.attempts < 3) return h.code;
}
export type Event =
  { type: "advance" } | { type: "replace" } | { type: "verify"; code: string };
export function simulate(
  g: Shipment,
  orderId: number,
  event: Event,
  now: number,
): Shipment {
  const stage = stages[g.stage];
  if (!stage || stage === "Delivered") return g;
  const issue = () => {
    const prior = g.handoff?.code;
    return {
      code: prior
        ? String((Number(prior) + 173) % 10000).padStart(4, "0")
        : initialCode(orderId, g.seller),
      attempts: 0,
      expires: now + 300000,
    };
  };
  if (event.type === "advance") {
    if (stage === "Rider arrived") return g;
    const next = g.stage + 1;
    return {
      ...g,
      stage: next,
      handoff: stages[next] === "Rider arrived" ? issue() : undefined,
    };
  }
  if (stage !== "Rider arrived") return g;
  if (event.type === "replace") return { ...g, handoff: issue() };
  const h = g.handoff;
  if (!h || now >= h.expires || h.attempts >= 3) return g;
  if (event.code !== h.code)
    return { ...g, handoff: { ...h, attempts: h.attempts + 1 } };
  return { ...g, stage: g.stage + 1, confirmedAt: now, handoff: undefined };
}

// One current dispatch notice per active shipment. Never include a handoff code.
export function deliveryUpdates(orders: Order[], read: string[]) {
  return orders.flatMap((o) =>
    o.groups.flatMap((g, group) => {
      const rider = assignedRider(g);
      const stage = stages[g.stage];
      if (!rider || stage === "Delivered") return [];
      const id = ["dispatch", o.id, g.seller, g.stage].join("-");
      return [
        {
          id,
          day: "Today",
          time: "Now",
          photo: undefined,
          order: o.id,
          group,
          unread: !read.includes(id),
          message:
            sellers[g.seller]!.name +
            " · " +
            stage +
            ". Track parcel " +
            (group + 1) +
            " of " +
            o.groups.length +
            ".",
        },
      ];
    }),
  );
}
