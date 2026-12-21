import {
  methods,
  type Method,
} from "../../../mobile/consumer/marketplace/model";
// Synthetic, session-only examples. These checks illustrate the UI, not authorization.
export const store = "Paw & Pine";
export type Role = "Fulfilment" | "View only";
export const stages = [
  "Awaiting payment",
  "To accept",
  "Accepted",
  "Packed",
  "Rider assigned",
  "Shipped",
  "Delivered",
] as const;
export type Stage = (typeof stages)[number];
export const nextActions: Partial<Record<Stage, string>> = {
  "To accept": "Accept order",
  Accepted: "Mark as packed",
  Packed: "Assign rider",
  "Rider assigned": "Verify pickup",
  Shipped: "Mark as delivered",
};
export type Item = {
  sku: string;
  name: string;
  size: string;
  price: number;
  photo: number;
  stock: number;
  shop: string;
  history: string[];
};
function item(
  sku: string,
  name: string,
  size: string,
  price: number,
  photo: number,
  stock: number,
): Item {
  return { sku, name, size, price, photo, stock, shop: store, history: [] };
}
export const items = [
  item("CT25", "Citrus tug rope", "25 cm", 4500, 0, 4),
  item("SL12", "Sunbeam lead", "1.2 m", 10500, 2, 3),
  item("TH35", "Trail harness", "35–45 cm", 18500, 8, 2),
  item("FM03", "Felt mice trio", "Set of 3", 5500, 5, 5),
  item("SS50", "Sisal scratcher", "50 cm", 17900, 4, 3),
  item("SL18", "Sunbeam lead", "1.8 m", 13000, 2, 0),
  item("CT40", "Citrus tug rope", "40 cm", 6500, 0, 2),
  item("TH45", "Trail harness", "45–60 cm", 21000, 8, 3),
];
export const riders = [
  {
    id: "TA",
    name: "Tobi Aina",
    vehicle: "Blue motorcycle",
    plate: "DEMO 042",
    eta: 8,
    provider: "Pendoya",
  },
  {
    id: "KB",
    name: "Kemi Bello",
    vehicle: "White van",
    plate: "DEMO 081",
    eta: 14,
    provider: "Pendoya",
  },
  {
    id: "EO",
    name: "Efe Ojo",
    vehicle: "Black motorcycle",
    plate: "DEMO 013",
    eta: 5,
    provider: store,
  },
  {
    id: "AS",
    name: "Ari Smith",
    vehicle: "Grey van",
    plate: "DEMO 117",
    eta: 12,
    provider: store,
  },
] as const;
export type Rider = (typeof riders)[number];
export type Order = {
  id: string;
  shop: string;
  customer: string;
  area: string;
  time: string;
  method: Method;
  rider?: Rider;
  prep?: number;
  assignment: number;
  pickup?: string;
  issue?: string;
  events: string[];

  stage: Stage;
  product: Item;
  qty: number;
  tracking: string;
  proof: string;
  request: string;
};
function order(
  id: number,
  index: number,
  customer: string,
  area: string,
  time: string,
  stage: Stage,
  method: Method,
  qty = 1,
): Order {
  const product = items[index]!;
  return {
    id: "PP-" + id,
    shop: store,
    customer,
    area,
    time,
    stage,
    method,
    prep: stage === "Accepted" ? 20 : undefined,
    rider:
      stage === "Shipped" || stage === "Delivered"
        ? riders[1]
        : stage === "Rider assigned"
          ? riders[2]
          : undefined,
    assignment: ["Shipped", "Rider assigned", "Delivered"].includes(stage)
      ? 1
      : 0,
    pickup: stage === "Rider assigned" ? "5826" : undefined,
    events:
      stage === "Shipped" || stage === "Delivered"
        ? ["Pickup verified · Kemi Bello"]
        : stage === "Rider assigned"
          ? ["Assigned · Efe Ojo"]
          : [],

    qty,
    product: { ...product },
    tracking: stage === "Shipped" || stage === "Delivered" ? "TEST-" + id : "",
    proof: stage === "Delivered" ? "Sample receipt " + id : "",
    request: "",
  };
}
export const orders = [
  order(1048, 0, "Ada Cole", "Lekki", "11:42", "To accept", "Card", 2),
  order(1047, 1, "Teni James", "Ikoyi", "11:08", "Accepted", "Bank transfer"),
  order(1046, 2, "Emeka Obi", "Yaba", "10:54", "Packed", "USSD"),
  order(1045, 3, "Sade King", "Ikeja", "10:15", "To accept", "Bank transfer"),
  order(1044, 4, "Nora Eze", "Lekki", "09:45", "Shipped", "Bank transfer"),
  order(
    1043,
    6,
    "Ayo Lawal",
    "Ajah",
    "09:20",
    "Rider assigned",
    "Bank transfer",
  ),
  order(
    1042,
    7,
    "Ife Dada",
    "Ikoyi",
    "08:36",
    "Awaiting payment",
    "Bank transfer",
  ),
  order(1041, 0, "Mina Ade", "Lekki", "08:03", "Delivered", "Card"),
];
export const total = (o: Order) => o.product.price * o.qty + 1500;
export const money = (value: number) => "₦" + value.toLocaleString("en-NG");
export const low = (i: Item) => i.stock <= 2;
export const status = (o: Order) =>
  o.request ? "Finance review" : o.issue ? "Delayed" : o.stage;
export function paymentStatus(o: Order) {
  return o.stage === "Awaiting payment" ? "Pending" : "Paid";
}
export function matches(o: Order, q: string, filter: string) {
  return (
    o.shop === store &&
    o.product.shop === store &&
    (filter === "All" ||
      status(o) === filter ||
      paymentStatus(o) === filter ||
      o.method === filter) &&
    [
      o.id,
      o.customer,
      o.area,
      o.product.name,
      o.product.sku,
      o.rider?.name,
      o.rider?.plate,
      o.tracking,
      o.method,
      paymentStatus(o),
    ]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase().replace(/^#/, ""))
  );
}
type Result<T> = { value: T } | { error: string };
const denied = "You don’t have permission to make this change.";
export function availableRiders(list: Order[]) {
  return riders.filter(
    (r) =>
      !list.some(
        (o) =>
          o.shop === store && o.rider?.id === r.id && o.stage !== "Delivered",
      ),
  );
}
export function advance(
  o: Order,
  role: Role,
  action: "advance" | "finance" | "assign" | "delay" | "resolve",
  input: string,
  list: Order[] = orders,
): Result<Order> {
  if (o.shop !== store || o.product.shop !== store || role !== "Fulfilment")
    return { error: denied };
  if (
    !methods.includes(o.method) ||
    o.request ||
    o.stage === "Awaiting payment"
  )
    return { error: "This order cannot be updated." };
  const note = input.trim();
  function change(event: string, update: Partial<Order>) {
    return { value: { ...o, ...update, events: [event, ...o.events] } };
  }
  if (action === "finance")
    return note
      ? change("Finance review requested", { request: note })
      : { error: "Add a reason for finance review." };
  if (action === "resolve" && o.issue)
    return change("Delay resolved", { issue: undefined });
  if (o.issue) return { error: "Resolve the delay before continuing." };
  if (
    action === "delay" &&
    ["Packed", "Rider assigned", "Shipped"].includes(o.stage)
  )
    return note
      ? change("Delay · " + note, { issue: note })
      : { error: "Enter the reason for the delay." };
  if (
    action === "assign" &&
    (o.stage === "Packed" || o.stage === "Rider assigned")
  ) {
    const rider = availableRiders(list).find(
      (r) =>
        r.id !== o.rider?.id &&
        (note === "Pendoya"
          ? r.provider === "Pendoya"
          : r.provider === store && r.id === note),
    );
    if (!rider)
      return {
        error:
          "No matching rider is available. Choose another option or try again later.",
      };
    const assignment = o.assignment + 1;
    // Local simulation only. A production pickup challenge must be issued and checked on the server.
    const pickup = String(
      1000 + ((Number(o.id.slice(3)) * 71 + assignment * 139) % 9000),
    );
    return change((o.rider ? "Reassigned" : "Assigned") + " · " + rider.name, {
      stage: "Rider assigned",
      rider,
      assignment,
      pickup,
    });
  }
  if (action !== "advance")
    return { error: "Action unavailable at this stage." };
  switch (o.stage) {
    case "To accept": {
      const prep = Number(note || 15);
      if (![10, 15, 20, 30, 45, 60].includes(prep))
        return { error: "Select a preparation time." };
      return change("Accepted · " + prep + " min preparation", {
        stage: "Accepted",
        prep,
      });
    }
    case "Accepted":
      return change("Packed and ready for pickup", { stage: "Packed" });
    case "Packed":
      return { error: "Assign a rider before pickup." };
    case "Rider assigned":
      if (!o.rider || !o.pickup || note !== o.pickup)
        return {
          error:
            "The pickup code doesn’t match. Check the assigned rider and try again.",
        };
      return change("Pickup verified · " + o.rider.name, {
        stage: "Shipped",
        pickup: undefined,
        tracking: "TEST-" + o.id + "-" + o.assignment,
      });
    case "Shipped":
      if (!o.tracking || !o.rider || !note)
        return { error: "Add a delivery receipt reference." };
      return change("Delivery confirmed · " + note, {
        stage: "Delivered",
        proof: note,
      });
    default:
      return { error: "This order is complete." };
  }
}
export function adjust(
  i: Item,
  role: Role,
  quantity: string,
  reason: string,
): Result<Item> {
  if (i.shop !== store || role !== "Fulfilment") return { error: denied };
  const n = Number(quantity);
  if (!/^\d+$/.test(quantity) || !Number.isSafeInteger(n))
    return { error: "Use a whole number of zero or more." };
  if (n === i.stock) return { error: "Enter a different stock count." };
  if (!reason.trim()) return { error: "Give a reason for the change." };
  return {
    value: {
      ...i,
      stock: n,
      history: [i.stock + " → " + n + " · " + reason.trim(), ...i.history],
    },
  };
}
