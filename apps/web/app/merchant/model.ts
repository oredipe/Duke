// Synthetic, session-only examples. These checks illustrate the UI, not authorization.
export const store = "Paw & Pine";
export type Role = "Fulfilment" | "View only";
export const stages = [
  "Awaiting payment",
  "Paid",
  "Accepted",
  "Packed",
  "Shipped",
  "Delivered",
] as const;
export type Stage = (typeof stages)[number];
export const nextActions: Partial<Record<Stage, string>> = {
  Paid: "Accept order",
  Accepted: "Mark as packed",
  Packed: "Mark as shipped",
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
export type Order = {
  id: string;
  shop: string;
  customer: string;
  area: string;
  time: string;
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
    qty,
    product: { ...product },
    tracking: stage === "Shipped" || stage === "Delivered" ? "TEST-" + id : "",
    proof: stage === "Delivered" ? "Sample receipt " + id : "",
    request: "",
  };
}
export const orders = [
  order(1048, 0, "Ada Cole", "Lekki", "11:42", "Paid", 2),
  order(1047, 1, "Teni James", "Ikoyi", "11:08", "Accepted"),
  order(1046, 2, "Emeka Obi", "Yaba", "10:54", "Packed"),
  order(1045, 3, "Sade King", "Ikeja", "10:15", "Paid"),
  order(1044, 4, "Nora Eze", "Lekki", "09:45", "Shipped"),
  order(1043, 6, "Ayo Lawal", "Ajah", "09:20", "Accepted"),
  order(1042, 7, "Ife Dada", "Ikoyi", "08:36", "Awaiting payment"),
  order(1041, 0, "Mina Ade", "Lekki", "08:03", "Delivered"),
];
export const total = (o: Order) => o.product.price * o.qty + 1500;
export const money = (value: number) => "₦" + value.toLocaleString("en-NG");
export const low = (i: Item) => i.stock <= 2;
export const status = (o: Order) => (o.request ? "Finance review" : o.stage);
export function matches(o: Order, q: string, filter: string) {
  return (
    o.shop === store &&
    (filter === "All" || status(o) === filter) &&
    [o.id, o.customer, o.area, o.product.name, o.product.sku]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase().replace(/^#/, ""))
  );
}
type Result<T> = { value: T } | { error: string };
const denied = "You don’t have permission to make this change.";
export function advance(
  o: Order,
  role: Role,
  action: "advance" | "finance",
  input: string,
): Result<Order> {
  if (o.shop !== store || o.product.shop !== store || role !== "Fulfilment")
    return { error: denied };
  if (o.request || o.stage === "Awaiting payment")
    return { error: "This order cannot be updated." };
  const note = input.trim();
  if (action === "finance")
    return note
      ? { value: { ...o, request: note } }
      : { error: "Add a reason for finance review." };
  const stage = stages[stages.indexOf(o.stage) + 1];
  if (!stage) return { error: "This order is complete." };
  if (stage === "Shipped" && !note)
    return { error: "Enter a tracking reference." };
  if (stage === "Delivered" && !note)
    return { error: "Add a delivery receipt reference." };
  return {
    value: {
      ...o,
      stage,
      tracking: stage === "Shipped" ? note : o.tracking,
      proof: stage === "Delivered" ? note : o.proof,
    },
  };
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
