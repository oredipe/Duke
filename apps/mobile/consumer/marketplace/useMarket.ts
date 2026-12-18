import { useState } from "react";
import {
  change,
  confirm,
  product,
  quote,
  valid,
  type Line,
  type Order,
  type Shipment,
} from "./model";

type Route =
  | { page: "Product"; id: number }
  | { page: "Merchant"; id: number }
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
export function useMarket(scrollTop: () => void) {
  const [routes, stack] = useState<Route[]>([root]);
  const route = routes.at(-1)!;
  const [cart, setCart] = useState<Line[]>([]),
    [wishlist, wish] = useState<number[]>([]),
    [address, selectAddress] = useState(0),
    [orders, setOrders] = useState<Order[]>([]);
  const [notice, tell] = useState(""),
    [changed, changePrices] = useState(false),
    [status, setStatus] = useState<"ready" | "pending" | "failed">("ready");
  const [species, choose] = useState("All"),
    [query, search] = useState(""),
    [recent, remember] = useState<string[]>([]),
    [category, filter] = useState("All"),
    [sort, sortBy] = useState("Featured"),
    [inStock, stockOnly] = useState(false);
  const [reviews, review] = useState<Record<number, string>>({});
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
        : delta > 0 && route.page !== "Cart"
          ? product(l.id).name + " added to cart."
          : "",
    );
  }
  function reprice() {
    changePrices(true);
    navigate([root, { page: "Cart" }]);
    tell("Sample prices changed by ₦500 per item. Review your new total.");
  }
  function pay(outcome: "pending" | "failed" | "confirmed") {
    if (!valid(cart)) return;
    if (outcome !== "confirmed") {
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
    );
    if (next === orders) return;
    setOrders(next);
    setCart([]);
    setStatus("ready");
    navigate([root, { page: "Confirmation" }]);
  }
  function updateGroup(order: Order, i: number, group: Shipment) {
    setOrders(
      orders.map((o) =>
        o.id === order.id
          ? { ...o, groups: o.groups.map((g, j) => (i === j ? group : g)) }
          : o,
      ),
    );
  }
  return {
    route,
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
    selectAddress,
    summary,
    changed,
    reprice,
    orders,
    updateGroup,
    status,
    setStatus,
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
    review,
  };
}
export type Market = ReturnType<typeof useMarket>;
