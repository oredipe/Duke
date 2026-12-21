// Development-only catalogue. Monetary amounts are integer naira in this preview.
export const sellers = [
  {
    name: "Paw & Pine",
    area: "Lekki",
    fee: 1500,
    eta: "1–2 days",
    bio: "Playtime essentials and colourful accessories for everyday walks.",
  },
  {
    name: "Nest & Nuzzle",
    area: "Yaba",
    fee: 2000,
    eta: "2–3 days",
    bio: "Thoughtful pieces for feeding, grooming and quiet afternoons.",
  },
] as const;
export type Address = { street: string; area: string };
export const addresses = [
  { street: "12 Sample Lane", area: "Lekki" },
  { street: "8 Demo Close", area: "Yaba" },
] as const;
const suggestions = [
  { street: "24 Example Road", area: "Ikoyi" },
  { street: "6 Sample Crescent", area: "Ikeja" },
  { street: "9 Demo Avenue", area: "Lekki" },
  { street: "14 Example Street", area: "Yaba" },
];
export const addressLabel = (a: Address) =>
  [a.street, a.area, "Lagos"].join(", ");
const clean = (s: string) => s.trim().replace(/\s+/g, " ");
const searchable = (s: string) => clean(s.replace(/,/g, " ")).toLowerCase();
export function makeAddress(street: string, area: string): Address | undefined {
  const line = clean(street),
    district = clean(area);
  if (
    line.length < 3 ||
    line.length > 80 ||
    !/[a-z]/i.test(line) ||
    district.length < 2 ||
    district.length > 80 ||
    !/[a-z]/i.test(district)
  )
    return;
  return { street: line, area: district };
}
export function savedMatch(saved: readonly Address[], next: Address) {
  return saved.find(
    (a) => searchable(addressLabel(a)) === searchable(addressLabel(next)),
  );
}
export function findAddresses(
  saved: readonly Address[],
  query: string,
  savedOnly = false,
) {
  const term = searchable(query);
  const all = term && !savedOnly ? [...saved, ...suggestions] : saved;
  const labels = all.map((a) => searchable(addressLabel(a)));
  return all.filter(
    (_, i) =>
      labels.indexOf(labels[i]!) === i &&
      term.split(" ").every((word) => labels[i]!.includes(word)),
  );
}
export type Species = "Dogs" | "Cats" | "Other pets";
export type Product = {
  id: number;
  name: string;
  category: string;
  pets: Species[];
  seller: 0 | 1;
  description: string;
  variants: { name: string; price: number; stock: number }[];
  review: string;
};
function item(
  id: number,
  name: string,
  category: string,
  pets: Species[],
  seller: 0 | 1,
  description: string,
  review: string,
  ...variants: [string, number, number][]
): Product {
  return {
    id,
    name,
    category,
    pets,
    seller,
    description,
    review,
    variants: variants.map(([name, price, stock]) => ({ name, price, stock })),
  };
}
export const catalogue = [
  item(
    0,
    "Citrus tug rope",
    "Toys",
    ["Dogs"],
    0,
    "A soft cotton braid with chunky knots for supervised games of tug.",
    "The smaller rope fits our toy basket.",
    ["25 cm", 4500, 4],
    ["40 cm", 6500, 2],
  ),
  item(
    1,
    "Sage ceramic bowl",
    "Feeding",
    ["Dogs", "Cats"],
    1,
    "A ribbed ceramic bowl with a smooth glazed interior. Choose the capacity that fits your pet.",
    "The glaze wipes clean easily.",
    ["350 ml", 8500, 6],
    ["700 ml", 11500, 2],
  ),
  item(
    2,
    "Sunbeam lead",
    "Walks",
    ["Dogs"],
    0,
    "Woven webbing with a loop handle and a brass-tone clip.",
    "The longer option works well on our walks.",
    ["1.2 m", 10500, 3],
    ["1.8 m", 13000, 0],
  ),
  item(
    3,
    "Cinnamon nest",
    "Beds",
    ["Cats", "Dogs"],
    1,
    "A quilted oval bed with a padded rim and soft lining.",
    "Our cat curls up against the rim.",
    ["45 cm", 24000, 2],
    ["60 cm", 32000, 1],
  ),
  item(
    4,
    "Sisal scratcher",
    "Toys",
    ["Cats"],
    0,
    "A rope-wrapped scratching post with a round base and hanging ball.",
    "Easy to fit next to the sofa.",
    ["50 cm", 17900, 3],
  ),
  item(
    5,
    "Felt mice trio",
    "Toys",
    ["Cats"],
    0,
    "Three soft felt mice for supervised indoor play.",
    "The colours are lovely.",
    ["Set of 3", 5500, 5],
  ),
  item(
    6,
    "Meadow tunnel",
    "Toys",
    ["Other pets"],
    1,
    "A woven grass hideaway for small pets. Check the opening size before ordering.",
    "Our rabbit likes to peek out of the opening.",
    ["18 cm opening", 9200, 2],
  ),
  item(
    7,
    "Cloud brush",
    "Grooming",
    ["Dogs", "Cats", "Other pets"],
    1,
    "A compact grooming brush with a smooth, rounded grip.",
    "Comfortable to hold.",
    ["Small", 6000, 0],
  ),
  item(
    8,
    "Trail harness",
    "Walks",
    ["Dogs"],
    0,
    "An adjustable padded harness. Measure the chest before choosing a size.",
    "The straps are easy to adjust.",
    ["35–45 cm", 18500, 2],
    ["45–60 cm", 21000, 3],
  ),
];
export type Line = { id: number; variant: number; qty: number };
export const key = (l: Line) => l.id + "-" + l.variant;
export function product(id: number) {
  return catalogue.find((p) => p.id === id)!;
}
export function productSelection(cart: Line[], p: Product, selected?: number) {
  const variant =
    selected ??
    cart.find((line) => line.id === p.id)?.variant ??
    Math.max(
      0,
      p.variants.findIndex((v) => v.stock > 0),
    );
  const quantity =
    cart.find((line) => line.id === p.id && line.variant === variant)?.qty ?? 0;
  return { variant, quantity };
}
export function price(l: Line, changed: boolean) {
  return product(l.id).variants[l.variant]!.price + (changed ? 500 : 0);
}
export function valid(cart: Line[]) {
  return (
    !!cart.length &&
    new Set(cart.map(key)).size === cart.length &&
    cart.every((l) => {
      const v = product(l.id)?.variants[l.variant];
      return !!v && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= v.stock;
    })
  );
}
export function change(cart: Line[], line: Line, delta: number) {
  const previous = cart.find((l) => key(l) === key(line));
  const qty = (previous?.qty ?? 0) + delta;
  const next =
    qty === 0
      ? cart.filter((l) => key(l) !== key(line))
      : previous
        ? cart.map((l) => (l === previous ? { ...l, qty } : l))
        : [...cart, { ...line, qty }];
  return !next.length || valid(next) ? next : cart;
}
export const stages = [
  "Order received",
  "Order accepted",
  "Preparing order",
  "Rider assigned",
  "Picked up",
  "Out for delivery",
  "Rider arrived",
  "Delivered",
] as const;
export const deliveredStage = stages.indexOf("Delivered");
export type ReturnStatus = "Return requested" | "Refund pending" | "Refunded";
export type Shipment = {
  seller: number;
  lines: Line[];
  fee: number;
  subtotal: number;
  stage: number;
  handoff?: { code: string; expires: number; attempts: number };
  confirmedAt?: number;
  returns: Record<
    string,
    { reason: string; status: ReturnStatus; evidence: boolean }
  >;
};
export function quote(cart: Line[], address: Address, changed = false) {
  const groups: Shipment[] = [];
  sellers.forEach((s, i) => {
    const lines = cart.filter((l) => product(l.id).seller === i);
    if (lines.length)
      groups.push({
        seller: i,
        lines,
        fee:
          s.fee +
          (address.area.toLowerCase() === s.area.toLowerCase() ? 0 : 500),
        subtotal: lines.reduce((a, l) => a + price(l, changed) * l.qty, 0),
        stage: 0,
        returns: {},
      });
  });
  const items = groups.reduce((a, g) => a + g.subtotal, 0),
    delivery = groups.reduce((a, g) => a + g.fee, 0);
  return { groups, items, delivery, total: items + delivery };
}
export const methods = ["Card", "Bank transfer", "USSD"] as const;
export type Method = (typeof methods)[number];
export type Outcome = "failed" | "pending" | "confirmed";
export function ongoing(o: Order) {
  return o.groups.some((g) => stages[g.stage] !== "Delivered");
}
export function deliveryProgress(o: Order) {
  const count = o.groups.length;
  if (count < 2) return null;
  const delivered = o.groups.filter(
    (g) => stages[g.stage] === "Delivered",
  ).length;
  return delivered + " of " + count + " delivered";
}
export type Order = ReturnType<typeof quote> & {
  id: number;
  address: Address;
  method: Method;
  changed: boolean;
};
export function confirm(
  orders: Order[],
  id: number,
  cart: Line[],
  address: Address,
  changed: boolean,
  outcome: Outcome,
  method: Method = "Card",
) {
  if (
    !methods.includes(method) ||
    outcome !== "confirmed" ||
    !valid(cart) ||
    !makeAddress(address.street, address.area) ||
    orders.some((o) => o.id === id)
  )
    return orders;
  return [
    {
      id,
      method,
      address: { ...address },
      changed,
      ...quote(cart, address, changed),
    },
    ...orders,
  ];
}
export function returnLine(
  g: Shipment,
  line: Line,
  reason: string,
  evidence: boolean,
): Shipment {
  if (
    stages[g.stage] !== "Delivered" ||
    !reason.trim() ||
    g.returns[key(line)] ||
    !g.lines.some((l) => key(l) === key(line))
  )
    return g;
  return {
    ...g,
    returns: {
      ...g.returns,
      [key(line)]: { reason, status: "Return requested", evidence },
    },
  };
}
