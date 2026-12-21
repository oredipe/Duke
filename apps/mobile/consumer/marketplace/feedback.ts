import {
  deliveredStage,
  addresses,
  catalogue,
  product,
  sellers,
  quote,
  stages,
  key,
  type Order,
  type Line,
  type Species,
} from "./model";
import type { Photo } from "../model";

export const aspects = [
  "Product quality",
  "Customer service",
  "Delivery",
  "Packaging",
] as const;
export type Scores = Partial<Record<(typeof aspects)[number], number>>;
export type Target = { kind: "Product" | "Store"; id: number };
export type Feedback = Target & {
  uid: string;
  seller: number;
  name: string;
  stars: number;
  text: string;
  date: string;
  pet?: Species;
  variant?: string;
  photos: Photo[];
  scores: Scores;
  votes: number;
  voted?: boolean;
  reply?: string;
  report?: string;
  decision?: "Keep" | "Hide";
  own?: boolean;
};
export const sorts = [
  "Most recent",
  "Highest rating",
  "Lowest rating",
] as const;
export type Filters = {
  pet: string;
  stars: number;
  photos: boolean;
  sort: (typeof sorts)[number];
};
export const defaults: Filters = {
  pet: "",
  stars: 0,
  photos: false,
  sort: "Most recent",
};
export function visible(rows: Feedback[], target: Target, filter = defaults) {
  return rows
    .filter(
      (r) =>
        r.kind === target.kind &&
        r.id === target.id &&
        r.decision !== "Hide" &&
        (!filter.stars || filter.stars === r.stars) &&
        (!filter.pet || r.pet === filter.pet) &&
        (!filter.photos || r.photos.length),
    )
    .sort((a, b) =>
      filter.sort === "Most recent"
        ? 0
        : filter.sort === "Highest rating"
          ? b.stars - a.stars
          : a.stars - b.stars,
    );
}
export function average(values: number[]) {
  return values.length
    ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)
    : "—";
}
export const subject = (t: Target) =>
  t.kind === "Product" ? product(t.id).name : sellers[t.id]!.name;
const names = [
  "Teni James",
  "Ada Cole",
  "Kemi Oni",
  "Sam Okon",
  "Nora Obi",
  "Ife Bello",
];
const dates = [
  "2 days ago",
  "5 days ago",
  "1 week ago",
  "2 weeks ago",
  "3 weeks ago",
  "1 month ago",
];
const storeText = [
  "The team answered my questions about sizing before I ordered.",
  "Everything arrived neatly packed. I’d love a narrower delivery window.",
  "They sent an update as soon as my parcel left the shop.",
  "The box arrived late but the team called ahead.",
  "Exactly what I ordered, with a handwritten note.",
  "Easy to order and quick to respond.",
];
const details = [
  [
    "The knots make it easy to grip during tug games.",
    "Sturdy braid, but a little bulky for a puppy.",
  ],
  [
    "It stays put even on our tiled floor.",
    "A bit heavier than expected, but it rinses clean.",
  ],
  [
    "The clip opens easily with one hand.",
    "The loop felt stiff for the first few walks.",
  ],
  [
    "The padding springs back after every nap.",
    "Measure your space first. The rim is quite wide.",
  ],
  [
    "The base stays steady during a good stretch.",
    "Assembly was simple. I wish it came in a taller size.",
  ],
  [
    "All three disappeared under the sofa by lunchtime!",
    "Smaller than I pictured but a hit with both cats.",
  ],
  [
    "The grass weave feels very sturdy.",
    "A snug fit, so check the opening size.",
  ],
  [
    "The handle makes grooming much easier.",
    "Good grip, but I’d prefer a larger brush.",
  ],
  [
    "It fits neatly over the chest without twisting.",
    "Took a few tries to get the fit right.",
  ],
];
export function samples(): Feedback[] {
  const targets: Target[] = [
    ...catalogue.map((p) => ({ kind: "Product" as const, id: p.id })),
    ...sellers.map((_, id) => ({ kind: "Store" as const, id })),
  ];
  return targets.flatMap(({ kind, id }) => {
    const p = kind === "Product" ? product(id) : undefined;
    const seller = p?.seller ?? id;
    return names.map((_, i) => {
      const pet =
        p?.pets[i % p.pets.length] ??
        (["Dogs", "Cats", "Dogs", "Cats", "Dogs", "Cats"] as const)[i]!;
      const stars = (
        p
          ? id % 2
            ? [5, 4, 5, 3, 5, 5]
            : [5, 4, 5, 5, 5, 5]
          : id
            ? [5, 5, 4, 3, 5, 5]
            : [5, 4, 5, 4, 5, 5]
      )[i]!;
      const text = p
        ? [
            details[id]![0],
            details[id]![1],
            p.review,
            "The size guide was useful.",
            "It looks just like the photos.",
            "Would buy again.",
          ][i]!
        : storeText[i]!;
      const photo: Photo =
        pet === "Cats" ? "sofa" : pet === "Dogs" ? "garden" : "bunny";
      return {
        kind,
        id,
        seller,
        uid: kind + id + "-" + i,
        name: names[(i + id) % names.length]!,
        date: dates[i]!,
        stars,
        text,
        pet,
        variant:
          p?.variants[(id === 2 && i === 2 ? 1 : i) % p.variants.length]?.name,
        photos: i === 0 || i === 3 ? [photo] : [],
        votes: [8, 3, 6, 1, 0, 2][i]!,
        scores: p
          ? {}
          : {
              "Product quality": 5,
              "Customer service": i === 1 ? 4 : 5,
              Delivery: i === 3 ? 3 : stars,
              Packaging: i === 2 ? 4 : 5,
            },
        ...(i === 1
          ? {
              reply: p
                ? "Thanks for the feedback. We’ll add more detail to the product page."
                : "Thanks for the suggestion. We’ll share it with our dispatch team.",
            }
          : {}),
      };
    });
  });
}
export function sampleOrder(): Order {
  const q = quote(
    [
      { id: 0, variant: 0, qty: 1 },
      { id: 1, variant: 1, qty: 1 },
    ],
    addresses[0],
  );
  return {
    ...q,
    method: "Card",
    id: 998,
    address: addresses[0],
    changed: false,
    groups: q.groups.map((g) => ({ ...g, stage: deliveredStage })),
  };
}
export type Purchase = { order: number; group: number; line?: Line };
export const purchaseKey = (p: Purchase) =>
  [p.order, p.group, p.line ? key(p.line) : "store"].join("/");
export type Entry = {
  stars: number;
  text: string;
  photos: Photo[];
  scores: Scores;
  pet?: Species;
};
const validStar = (v: number) => Number.isInteger(v) && v >= 1 && v <= 5;
export function submit(
  rows: Feedback[],
  orders: Order[],
  purchase: Purchase,
  input: Entry,
): Feedback[] {
  const g = orders.find((o) => o.id === purchase.order)?.groups[purchase.group];
  const uid = purchaseKey(purchase);
  if (
    !g ||
    stages[g.stage] !== "Delivered" ||
    !g.lines.length ||
    !sellers[g.seller] ||
    rows.some((r) => r.uid === uid) ||
    !validStar(input.stars) ||
    input.text.length > 500 ||
    input.photos.length > 3 ||
    !Object.values(input.scores).every(validStar)
  )
    return rows;
  const line = purchase.line;
  const p = line ? product(line.id) : undefined;
  if (
    line &&
    (!p ||
      p.seller !== g.seller ||
      !g.lines.some((l) => key(l) === key(line)) ||
      !p.variants[line.variant] ||
      (input.pet && !p.pets.includes(input.pet)))
  )
    return rows;
  return [
    {
      uid,
      kind: p ? "Product" : "Store",
      id: p?.id ?? g.seller,
      seller: g.seller,
      name: "You",
      date: "Just now",
      own: true,
      stars: input.stars,
      text: input.text.trim(),
      variant: line ? p?.variants[line.variant]?.name : undefined,
      pet: input.pet,
      photos: input.photos,
      scores: p ? {} : input.scores,
      votes: 0,
    },
    ...rows,
  ];
}
export type Role = "Buyer" | "Admin" | 0 | 1;
export type Action =
  | { type: "helpful" }
  | { type: "report" | "reply"; text: string }
  | { type: "Keep" | "Hide" };
export function changeFeedback(r: Feedback, role: Role, a: Action): Feedback {
  if (r.decision === "Hide") return r;
  switch (a.type) {
    case "helpful":
      return role === "Buyer" && !r.own
        ? { ...r, votes: r.votes + (r.voted ? -1 : 1), voted: !r.voted }
        : r;
    case "report":
      return role === "Buyer" && !r.own && !r.report && a.text.trim()
        ? { ...r, report: a.text.trim() }
        : r;
    case "reply":
      return role === r.seller && !r.reply && a.text.trim()
        ? { ...r, reply: a.text.trim() }
        : r;
    case "Keep":
    case "Hide":
      return role === "Admin" && r.report && !r.decision
        ? { ...r, decision: a.type }
        : r;
  }
}
export function invitations(orders: Order[], read: string[]) {
  return orders.flatMap((o) =>
    o.groups.flatMap((g) => {
      if (stages[g.stage] !== "Delivered") return [];
      const id = "delivery-" + o.id + "-" + g.seller;
      return [
        {
          id,
          day: "Today",
          time: "1m",
          photo: undefined,
          order: o.id,
          unread: !read.includes(id),
          message:
            "Your order from " +
            sellers[g.seller]!.name +
            " arrived. Rate your purchase.",
        },
      ];
    }),
  );
}
