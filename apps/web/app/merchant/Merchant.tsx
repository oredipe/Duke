"use client";
import { Sidebar } from "../../ui/Sidebar";
import {
  Truck,
  DispatchBoard,
  DispatchSummary,
  Pickup,
  RiderPicker,
} from "./Dispatch";
import { methods } from "../../../mobile/consumer/marketplace/model";
import { Reviews } from "../review-tools/Reviews";
import { useState, useRef, type FormEvent } from "react";
import Image from "next/image";
import { Button, Icon, theme } from "../../ui/Grove";
import {
  items,
  orders,
  store,
  advance,
  adjust,
  total,
  matches,
  money,
  low,
  paymentStatus,
  nextActions,
  stages,
  status,
  type Item,
  type Role,
} from "./model";
import rope from "../../../mobile/consumer/marketplace/0.jpg";
import lead from "../../../mobile/consumer/marketplace/2.jpg";
import scratcher from "../../../mobile/consumer/marketplace/4.jpg";
import mice from "../../../mobile/consumer/marketplace/5.jpg";
import harness from "../../../mobile/consumer/marketplace/8.jpg";
import "./merchant.css";

const photos: Record<number, typeof rope> = {
  0: rope,
  2: lead,
  4: scratcher,
  5: mice,
  8: harness,
};
const queues = [
  ["To accept", "To accept", "bell"],
  ["Accepted", "To pack", "parcel"],
  ["Packed", "To assign", "store"],
  ["Rider assigned", "Pickup", "person"],
  ["Shipped", "In transit", "check"],
] as const;
function Product({ item, detail }: { item: Item; detail: string }) {
  return (
    <div className="merProduct">
      <Image
        unoptimized
        alt=""
        src={photos[item.photo]!}
        width={48}
        height={48}
      />
      <div>
        <strong>{item.name}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}
function Badge({ label }: { label: string }) {
  return (
    <span className="merBadge" data-status={label}>
      {label}
    </span>
  );
}
type Selection = { id: string; kind: "order" | "stock" };
export default function Merchant({
  initialDeliveries,
  initialReviews,
  nest,
  linked,
}: {
  initialDeliveries: boolean;
  initialReviews: boolean;
  nest: boolean;
  linked: boolean;
}) {
  const [deliveries, showDeliveries] = useState(initialDeliveries);
  const [task, setTask] = useState<"normal" | "assign" | "delay">("normal");
  function changeTask(next: typeof task) {
    setTask(next);
    warn("");
  }
  const [generation, resetReviews] = useState(0);
  const [reviews, setReviews] = useState(initialReviews);
  const [list, setList] = useState(orders),
    [stock, setStock] = useState(items);
  const [inventory, switchView] = useState(false),
    [filter, choose] = useState("All"),
    [query, search] = useState("");
  const [role, setRole] = useState<Role>("Fulfilment"),
    [selected, select] = useState<Selection>();
  const [finance, review] = useState(false),
    [error, warn] = useState(""),
    [notice, announce] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const previousOrders = useRef({ filter: "All", query: "" });
  function backToOrders() {
    switchView(false);
    choose(previousOrders.current.filter);
    search(previousOrders.current.query);
    announce("");
  }
  const readOnly = role === "View only";
  const alerts = stock.filter((i) => i.shop === store && low(i)).length;
  const visible = list.filter((o) => matches(o, query, filter));
  const products = stock.filter(
    (i) =>
      i.shop === store &&
      (filter === "All" || low(i)) &&
      (i.name + " " + i.sku).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const order =
    selected?.kind === "order"
      ? list.find((o) => o.shop === store && o.id === selected.id)
      : undefined;
  const item =
    selected?.kind === "stock"
      ? stock.find((i) => i.shop === store && i.sku === selected.id)
      : undefined;
  const action = order && !order.request ? nextActions[order.stage] : undefined;
  function view(next: boolean, f = "All") {
    showDeliveries(false);
    setReviews(nest);
    if (next && !inventory) previousOrders.current = { filter, query };
    switchView(next);
    choose(f);
    search("");
    announce("");
  }
  function open(selection: Selection) {
    changeTask("normal");
    select(selection);
    review(false);
    warn("");
    announce("");
    dialog.current?.showModal();
  }
  const assigning =
    order && (order.stage === "Packed" || task === "assign") && !order.issue;
  const mode = finance
    ? "finance"
    : task === "delay"
      ? "delay"
      : order?.issue
        ? "resolve"
        : assigning
          ? "assign"
          : "advance";
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget),
      note = String(data.get("note") ?? "");
    if (order) {
      const result = advance(order, role, mode, note, list);
      if ("error" in result) return warn(result.error);
      setList(list.map((o) => (o === order ? result.value : o)));
      announce(
        "#" +
          order.id +
          " · " +
          (finance
            ? "Sent to finance for review. No refund issued."
            : result.value.events[0]),
      );
    } else if (item) {
      const result = adjust(
        item,
        role,
        String(data.get("quantity") ?? ""),
        note,
      );
      if ("error" in result) return warn(result.error);
      setStock(stock.map((i) => (i === item ? result.value : i)));
      announce(item.name + " · Stock updated to " + result.value.stock + ".");
    }
    dialog.current?.close();
  }
  const needsNote =
    finance ||
    item ||
    mode === "delay" ||
    (mode === "advance" && order?.stage === "Shipped");
  const heading = deliveries
    ? "Deliveries"
    : inventory
      ? "Inventory"
      : "Orders";
  return (
    <div className="grove merchant" style={theme}>
      <Sidebar title="Merchant portal">
        <nav aria-label="Merchant">
          {!nest && (
            <>
              <button
                aria-current={
                  !reviews && !inventory && !deliveries ? "page" : undefined
                }
                onClick={() => view(false)}
              >
                <Icon name="parcel" />
                Orders
              </button>
              <button
                aria-current={deliveries ? "page" : undefined}
                onClick={() => {
                  view(false);
                  showDeliveries(true);
                }}
              >
                <Truck />
                Deliveries
              </button>
              <button
                aria-current={!reviews && inventory ? "page" : undefined}
                onClick={() => view(true)}
              >
                <Icon name="store" />
                Inventory
                {alerts > 0 && (
                  <span aria-label={alerts + " stock alerts"}>{alerts}</span>
                )}
              </button>
            </>
          )}
          <button
            aria-current={reviews ? "page" : undefined}
            onClick={() => {
              view(false);
              setReviews(true);
            }}
          >
            <Icon name="chat" />
            Reviews
          </button>
        </nav>
        <div className="merStore">
          <span>{nest ? "NN" : "PP"}</span>
          <div>
            {nest ? "Nest & Nuzzle" : store}
            <small>{nest ? "Yaba" : "Lekki"}, Lagos</small>
          </div>
        </div>
      </Sidebar>
      <div className="merWidth merBody">
        <div className="merTools">
          <small>Merchant preview · Fictional data</small>
          <div>
            <select
              aria-label="Preview role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value as Role);
                announce("");
              }}
            >
              <option>Fulfilment</option>
              <option>View only</option>
            </select>
            <button
              onClick={() => {
                resetReviews((n) => n + 1);
                setList(orders);
                setStock(items);
                view(false);
                showDeliveries(deliveries);
                setRole("Fulfilment");
                announce("Sample data restored.");
              }}
            >
              <Icon name="reset" />
              Reset preview
            </button>
          </div>
        </div>
        <div hidden={!reviews}>
          <Reviews
            key={generation}
            portal={nest ? "merchant:1" : "merchant"}
            linked={linked}
            allowed={!readOnly}
            back={() => setReviews(false)}
          />
        </div>
        {deliveries && (
          <>
            {notice && (
              <div role="status" className="merMessage">
                {notice}
                <button
                  aria-label="Dismiss update"
                  onClick={() => announce("")}
                >
                  <Icon name="close" />
                </button>
              </div>
            )}
            {readOnly && (
              <p className="merMessage">
                <Icon name="lock" />
                View only. You can inspect deliveries.
              </p>
            )}
            <DispatchBoard
              key={generation}
              orders={list}
              readOnly={readOnly}
              open={(id) => open({ kind: "order", id })}
              product={(o) => (
                <Product
                  item={o.product}
                  detail={o.product.size + " · Qty " + o.qty}
                />
              )}
            />
          </>
        )}
        {!reviews && !deliveries && (
          <>
            {inventory && (
              <nav className="merTrail" aria-label="Breadcrumb">
                <button aria-label="Back to orders" onClick={backToOrders}>
                  <Icon name="back" />
                  Back
                </button>
                <span>{store}</span>
                <Icon name="next" />
                <span aria-current="page">Inventory</span>
              </nav>
            )}
            <div className="merTitle">
              <div>
                <h1>{heading}</h1>
                <p>
                  {inventory
                    ? "Review stock counts and changes for each variant."
                    : "Manage fulfilment from payment to delivery."}
                </p>
              </div>
              {alerts > 0 && !inventory && (
                <button
                  className="merAlert"
                  onClick={() => view(true, "Low stock")}
                >
                  <Icon name="alert" />
                  {alerts} stock alerts
                  <Icon name="next" />
                </button>
              )}
            </div>
            {!inventory && (
              <div className="merCounts">
                {queues.map(([key, label, icon]) => (
                  <button
                    key={key}
                    aria-pressed={filter === key}
                    onClick={() => view(false, filter === key ? "All" : key)}
                  >
                    <span>
                      <Icon name={icon} />
                    </span>
                    <span>
                      {label}
                      <strong>
                        {list.filter((o) => matches(o, "", key)).length}
                      </strong>
                    </span>
                  </button>
                ))}
              </div>
            )}
            {readOnly && (
              <p className="merMessage">
                <Icon name="lock" />
                View only. You can inspect orders and stock but cannot make
                changes.
              </p>
            )}
            {notice && (
              <div role="status" className="merMessage">
                {notice}
                <button
                  aria-label="Dismiss update"
                  onClick={() => announce("")}
                >
                  <Icon name="close" />
                </button>
              </div>
            )}
            <section className="merPanel" aria-label={heading}>
              <div className="merFilters">
                <h2>
                  {filter === "All" ? "All " + heading.toLowerCase() : filter}{" "}
                  <small aria-live="polite">
                    {inventory ? products.length : visible.length}
                  </small>
                </h2>
                <div className="merSearch">
                  <Icon name="search" />
                  <input
                    type="search"
                    aria-label={"Search " + heading.toLowerCase()}
                    placeholder={
                      inventory
                        ? "Product or SKU"
                        : "Order, customer or product"
                    }
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </div>
                <select
                  aria-label={
                    inventory ? "Stock level" : "Order or payment filter"
                  }
                  value={filter}
                  onChange={(e) => choose(e.target.value)}
                >
                  <option value="All">
                    {inventory ? "All levels" : "All statuses"}
                  </option>
                  {inventory ? (
                    <option>Low stock</option>
                  ) : (
                    <>
                      <optgroup label="Fulfilment">
                        {[...stages, "Delayed", "Finance review"].map((f) => (
                          <option key={f}>{f}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Payment status">
                        {["Paid", "Pending"].map((f) => (
                          <option key={f}>{f}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Payment method">
                        {methods.map((f) => (
                          <option key={f}>{f}</option>
                        ))}
                      </optgroup>
                    </>
                  )}
                </select>
              </div>
              {(inventory ? products.length : visible.length) === 0 ? (
                <div className="merEmpty">
                  <Icon name="search" />
                  <h2>No matching {heading.toLowerCase()}</h2>
                  <Button variant="secondary" onClick={() => view(inventory)}>
                    Clear filters
                  </Button>
                </div>
              ) : (
                <table className="merTable">
                  <thead>
                    <tr>
                      {(inventory
                        ? [
                            "Product",
                            "SKU",
                            "Available",
                            "Stock level",
                            "Action",
                          ]
                        : [
                            "Order",
                            "Product",
                            "Customer",
                            "Total",
                            "Payment",
                            "Fulfilment",
                            "Action",
                          ]
                      ).map((h) => (
                        <th scope="col" key={h}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {inventory
                      ? products.map((i) => (
                          <tr key={i.sku}>
                            <td>
                              <Product item={i} detail={i.size} />
                            </td>
                            <td>{i.sku}</td>
                            <td>{i.stock} units</td>
                            <td>
                              <Badge
                                label={
                                  !i.stock
                                    ? "Out of stock"
                                    : low(i)
                                      ? "Low stock"
                                      : "In stock"
                                }
                              />
                            </td>
                            <td>
                              <button
                                aria-label={"View stock " + i.sku}
                                onClick={() =>
                                  open({ kind: "stock", id: i.sku })
                                }
                              >
                                {readOnly ? "View" : "Update stock"}
                                <Icon name="next" />
                              </button>
                            </td>
                          </tr>
                        ))
                      : visible.map((o) => (
                          <tr key={o.id}>
                            <td>
                              <strong>#{o.id}</strong>
                              <small>{o.time} WAT</small>
                            </td>
                            <td>
                              <Product
                                item={o.product}
                                detail={o.product.size + " · Qty " + o.qty}
                              />
                            </td>
                            <td>
                              {o.customer}
                              <small>{o.area}</small>
                            </td>
                            <td>
                              <strong>{money(total(o))}</strong>
                            </td>
                            <td>
                              <strong
                                className="merPayment"
                                data-payment={paymentStatus(o)}
                              >
                                {paymentStatus(o)}
                              </strong>
                              <small>{o.method}</small>
                            </td>
                            <td>
                              <Badge label={status(o)} />
                            </td>
                            <td>
                              <button
                                aria-label={"View order " + o.id}
                                onClick={() =>
                                  open({ kind: "order", id: o.id })
                                }
                              >
                                View
                                <Icon name="next" />
                              </button>
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              )}
            </section>
            {inventory && (
              <small>
                Stock alerts appear at two units or fewer. Counts are for this
                preview only.
              </small>
            )}
          </>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="merHeading"
        onClose={() => select(undefined)}
      >
        <div className="merDrawer">
          {selected && (
            <nav className="merTrail" aria-label="Breadcrumb">
              <button
                aria-label={"Back to " + heading.toLowerCase()}
                onClick={() => dialog.current?.close()}
              >
                <Icon name="back" />
                {heading}
              </button>
              <Icon name="next" />
              {finance && order ? (
                <>
                  <button
                    onClick={() => {
                      review(false);
                      warn("");
                    }}
                  >
                    {order.id}
                  </button>
                  <Icon name="next" />
                  <span aria-current="page">Finance review</span>
                </>
              ) : (
                <span aria-current="page">{selected.id}</span>
              )}
            </nav>
          )}
          <div className="merBetween">
            <h2 id="merHeading">
              {order ? "Order #" + order.id : "Stock details"}
            </h2>
            <button
              aria-label="Close details"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          <small>Preview only · Use fictional references and details.</small>
          {order && (
            <>
              <div className="merBetween">
                <Badge label={status(order)} />
                <small>{order.time} WAT</small>
              </div>
              <Product
                item={order.product}
                detail={
                  order.product.size +
                  " · Qty " +
                  order.qty +
                  " · " +
                  order.product.sku
                }
              />
              {order.stage !== "Awaiting payment" &&
                order.stage !== "To accept" && (
                  <DispatchSummary order={order} />
                )}
              <details className="dispatchDetails" open={!deliveries}>
                <summary>Order and payment · {money(total(order))}</summary>
                <div className="merSummary">
                  <div>
                    Items{" "}
                    <strong>{money(order.qty * order.product.price)}</strong>
                  </div>
                  <div>
                    Delivery <strong>₦1,500</strong>
                  </div>
                  <div>
                    <strong>Order total</strong>
                    <strong>{money(total(order))}</strong>
                  </div>
                </div>
                <div className="merPaymentPanel">
                  <div className="merBetween">
                    <h3>Payment</h3>
                    <strong
                      className="merPayment"
                      data-payment={paymentStatus(order)}
                    >
                      {paymentStatus(order)}
                    </strong>
                  </div>
                  <p>{order.method} · Paystack preview</p>
                </div>
                <div>
                  <h3>Delivery</h3>
                  <p>
                    {order.customer} · {order.area}, Lagos
                  </p>

                  {order.proof && <p>Receipt · {order.proof}</p>}
                </div>
              </details>
              {order.request && (
                <p>
                  Finance review requested · {order.request}. Fulfilment is
                  paused.
                </p>
              )}
              {order.stage === "Awaiting payment" && (
                <p>
                  Wait for payment confirmation before accepting this order.
                </p>
              )}
            </>
          )}
          {item && (
            <>
              <Product item={item} detail={item.sku + " · " + item.size} />
              <p>Available · {item.stock} units</p>
            </>
          )}
          {readOnly ? (
            <p className="merMessage">You have view-only access.</p>
          ) : (
            <form
              onChange={() => warn("")}
              onSubmit={submit}
              key={mode + selected?.id}
            >
              {item && (
                <label>
                  New stock count
                  <input
                    name="quantity"
                    inputMode="numeric"
                    maxLength={7}
                    defaultValue={item.stock}
                  />
                </label>
              )}
              {finance && (
                <p>
                  This pauses fulfilment and sends the request to the sample
                  finance queue. No money moves.
                </p>
              )}
              {action &&
                order &&
                mode === "advance" &&
                order.stage === "To accept" && (
                  <label>
                    Preparation time
                    <select
                      aria-label="Preparation time"
                      name="note"
                      defaultValue="15"
                    >
                      {[10, 15, 20, 30, 45, 60].map((n) => (
                        <option key={n} value={n}>
                          {n} minutes
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              {action && mode === "assign" && <RiderPicker list={list} />}
              {action &&
                mode === "advance" &&
                order?.stage === "Rider assigned" && <Pickup order={order} />}
              {needsNote && (item || action || finance) && (
                <label>
                  {finance
                    ? "Reason for cancellation or refund"
                    : item
                      ? "Reason for adjustment"
                      : mode === "delay"
                        ? "Reason for delay"
                        : "Delivery receipt reference"}
                  <input name="note" maxLength={100} />
                </label>
              )}
              {error && <p role="alert">{error}</p>}
              {(item || action || finance) && (
                <Button type="submit">
                  {finance
                    ? "Send to finance"
                    : item
                      ? "Save stock count"
                      : mode === "delay"
                        ? "Save delay"
                        : mode === "resolve"
                          ? "Resolve delay"
                          : mode === "assign" && order?.rider
                            ? "Confirm reassignment"
                            : action}
                </Button>
              )}
              {!finance &&
                action &&
                order &&
                !order.issue &&
                (task !== "normal" ? (
                  <Button
                    variant="secondary"
                    onClick={() => changeTask("normal")}
                  >
                    Cancel
                  </Button>
                ) : (
                  <>
                    {order.stage === "Rider assigned" && (
                      <Button
                        variant="secondary"
                        onClick={() => changeTask("assign")}
                      >
                        Reassign rider
                      </Button>
                    )}
                    {["Packed", "Rider assigned", "Shipped"].includes(
                      order.stage,
                    ) && (
                      <Button
                        variant="quiet"
                        onClick={() => changeTask("delay")}
                      >
                        Report delay
                      </Button>
                    )}
                  </>
                ))}
              {order &&
                task === "normal" &&
                !order.request &&
                order.stage !== "Awaiting payment" && (
                  <Button
                    variant="quiet"
                    onClick={() => {
                      review(!finance);
                      warn("");
                    }}
                  >
                    {finance
                      ? "Back to order"
                      : "Request cancellation or refund"}
                  </Button>
                )}
            </form>
          )}
          {item && item.history.length > 0 && (
            <div>
              <h3>Stock changes</h3>
              {item.history.map((entry, i) => (
                <p key={i}>{entry}</p>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
