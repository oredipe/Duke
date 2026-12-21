import { usePortals } from "./usePortals";
import {
  samples,
  sampleOrder,
  changeFeedback,
  submit,
  type Action,
  type Role,
  type Target,
  type Purchase,
  type Entry,
} from "./feedback";
import { useState } from "react";
import {
  stages,
  addresses,
  savedMatch,
  type Address,
  change,
  confirm,
  product,
  quote,
  valid,
  type Method,
  type Outcome,
  type Line,
  type Order,
  type Shipment,
} from "./model";

type Route =
  | { page: "All reviews"; target: Target }
  | { page: "Rate purchase"; purchase: Purchase }
  | { page: "Product"; id: number }
  | { page: "Merchant"; id: number; tab?: string }
  | { page: "Track parcel"; id: number; group: number }
  | { page: "Order details"; id: number }
  | { page: "Request return"; id: number; group: number; line: Line }
  | {
      page:
        | "Store"
        | "Wishlist"
        | "My orders"
        | "Search"
        | "Cart"
        | "Delivery"
        | "Checkout"
        | "Payment"
        | "Confirmation";
    };
export type Page = Route["page"];
const root: Route = { page: "Store" };
function sampleInTransit(): Order {
  const order = confirm(
    [],
    999,
    [
      { id: 2, variant: 0, qty: 1 },
      { id: 1, variant: 0, qty: 1 },
    ],
    addresses[0],
    false,
    "confirmed",
    "Bank transfer",
  )[0]!;
  return {
    ...order,

    groups: order.groups.map((g, i) => ({
      ...g,
      stage: stages.indexOf(i === 0 ? "Out for delivery" : "Rider assigned"),
    })),
  };
}
export function useMarket(
  scrollTop: () => void,
  demo = "",
  showOrders = false,
  tracking = false,
) {
  const [routes, stack] = useState<Route[]>(
    tracking
      ? [
          root,
          { page: "My orders" },
          { page: "Order details", id: 999 },
          { page: "Track parcel", id: 999, group: 0 },
        ]
      : demo === "product-reviews"
        ? [root, { page: "Product", id: 0 }]
        : demo === "pet-store"
          ? [root, { page: "Merchant", id: 0 }]
          : demo === "market-reviews"
            ? [root, { page: "My orders" }, { page: "Order details", id: 998 }]
            : [root],
  );
  const route = routes.at(-1)!;
  const [cart, setCart] = useState<Line[]>([]),
    [wishlist, wish] = useState<number[]>([]),
    [address, setAddress] = useState<Address>(addresses[0]),
    [savedAddresses, setSavedAddresses] =
      useState<readonly Address[]>(addresses),
    [orders, setOrders] = useState<Order[]>(() =>
      showOrders
        ? [sampleInTransit(), sampleOrder()]
        : demo
          ? [sampleOrder()]
          : [],
    );
  const [orderTab, setOrderTab] = useState<"Ongoing" | "Past orders">(
    demo === "market-reviews" ? "Past orders" : "Ongoing",
  );
  const [method, selectMethod] = useState<Method>("Card");
  const [notice, tell] = useState(""),
    [changed, changePrices] = useState(false),
    [status, setStatus] = useState<"ready" | "pending" | "failed">("ready");
  const [species, choose] = useState("All"),
    [query, search] = useState(""),
    [recent, remember] = useState<string[]>([]),
    [category, filter] = useState("All"),
    [sort, sortBy] = useState("Featured"),
    [inStock, stockOnly] = useState(false);
  const [reviews, review] = useState(samples);
  const portals = usePortals(!!demo, reviews, review);
  const [role, assume] = useState<Role>("Buyer");
  function act(uid: string, a: Action) {
    review((rows) =>
      rows.map((r) => (r.uid === uid ? changeFeedback(r, role, a) : r)),
    );
  }
  function publish(p: Purchase, e: Entry) {
    if (role !== "Buyer") return;
    const next = submit(reviews, orders, p, e);
    if (next === reviews) {
      tell(
        "Check your rating and delivery status. This purchase may already have a review.",
      );
      return;
    }
    review(next);
    back();
    tell("Review saved for this preview.");
  }

  function selectAddress(next: Address) {
    const match = savedMatch(savedAddresses, next);
    if (!match) setSavedAddresses([next, ...savedAddresses]);
    setAddress(match ?? next);
    scrollTop();
    return match;
  }
  const summary = quote(cart, address, changed);
  const count = cart.reduce((a, l) => a + l.qty, 0);
  function navigate(next: Route[]) {
    scrollTop();
    tell("");
    stack(next);
  }
  function go(next: Route) {
    if (route.page === "Search" && query.trim())
      remember(
        [query.trim(), ...recent.filter((x) => x !== query.trim())].slice(0, 4),
      );
    navigate([...routes, next]);
  }
  function back() {
    if (route.page === "Payment") setStatus("ready");
    navigate(routes.length === 1 ? [root] : routes.slice(0, -1));
  }
  function home() {
    navigate([root]);
  }
  function toggle(id: number) {
    const saved = wishlist.includes(id);
    wish(saved ? wishlist.filter((x) => x !== id) : [...wishlist, id]);
    tell(saved ? "Removed from wishlist." : "Saved to wishlist.");
  }
  function adjust(l: Line, delta: number) {
    const next = change(cart, l, delta);
    setCart(next);
    tell(
      next === cart
        ? "No more stock for this option."
        : delta > 0 && route.page !== "Cart" && route.page !== "Product"
          ? product(l.id).name + " added to cart."
          : "",
    );
  }
  function reprice() {
    changePrices(true);
    navigate([root, { page: "Cart" }]);
    tell("Sample prices changed by ₦500 per item. Review your new total.");
  }
  function pay(outcome: Outcome) {
    if (route.page !== "Payment" || !valid(cart)) return;
    const starting = outcome === "pending";
    if (status !== (starting ? "ready" : "pending")) return;
    if (outcome === "pending" || outcome === "failed") {
      scrollTop();
      setStatus(outcome);
      return;
    }
    const next = confirm(
      orders,
      1001 + orders.length,
      cart,
      address,
      changed,
      outcome,
      method,
    );
    if (next === orders) return;
    setOrderTab("Ongoing");
    setOrders(next);
    selectMethod("Card");
    setCart([]);
    setStatus("ready");
    navigate([root, { page: "Confirmation" }]);
  }
  function updateGroup(order: Order, i: number, group: Shipment) {
    setOrders((current) =>
      current.map((o) =>
        o.id === order.id && o.groups[i] === order.groups[i]
          ? { ...o, groups: o.groups.map((g, j) => (i === j ? group : g)) }
          : o,
      ),
    );
  }
  return {
    route,
    selectStoreTab: (tab: string) => {
      if (route.page === "Merchant")
        stack([...routes.slice(0, -1), { ...route, tab }]);
    },
    go,
    back,
    home,
    count,
    cart,
    adjust,
    wishlist,
    toggle,
    notice,
    tell,
    address,
    savedAddresses,
    selectAddress,
    summary,
    changed,
    reprice,
    orders,
    openOrder: (id: number, group?: number) => {
      setOrderTab("Ongoing");
      const path: Route[] = [
        root,
        { page: "My orders" },
        { page: "Order details", id },
      ];
      if (group !== undefined) path.push({ page: "Track parcel", id, group });
      navigate(path);
    },
    orderTab,
    setOrderTab,
    updateGroup,
    status,
    setStatus,
    method,
    selectMethod,
    pay,
    species,
    choose,
    query,
    search,
    recent,
    category,
    filter,
    sort,
    sortBy,
    inStock,
    stockOnly,
    reviews,
    act,
    publish,
    portals,
    role,
    assume,
  };
}
export type Market = ReturnType<typeof useMarket>;
