import { useState, type ReactNode } from "react";
import { Icon } from "../../ui/Grove";
import { availableRiders, matches, store, type Order } from "./model";

export function Truck() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d="M4 17H2V5h12v12H8m6-9h4l4 5v4h-2m-4 0h-2m0-4h8" />
      <circle cx="6" cy="17.5" r="2.3" />
      <circle cx="18" cy="17.5" r="2.3" />
    </svg>
  );
}
const lanes = [
  ["Packed", "Ready for pickup", "parcel"],
  ["Rider assigned", "Awaiting rider", "person"],
  ["Shipped", "In transit", "truck"],
] as const;
export function DispatchBoard({
  orders,
  open,
  product,
  readOnly,
}: {
  orders: Order[];
  open: (id: string) => void;
  product: (order: Order) => ReactNode;
  readOnly: boolean;
}) {
  const [query, search] = useState("");
  const [filter, choose] = useState("Active");
  const list = orders.filter((o) => matches(o, query, "All") && !o.request);
  const columns =
    filter === "Delivered"
      ? [["Delivered", "Delivered", "check"] as const]
      : lanes;
  return (
    <>
      <div className="merTitle">
        <div>
          <h1>Deliveries</h1>
          <p>Manage pickups and track parcels leaving Paw &amp; Pine.</p>
        </div>
        <div className="dispatchLocation">
          <Icon name="store" />
          <div>
            <small>Pickup point</small>
            <strong>12 Sample Lane, Lekki</strong>
          </div>
        </div>
      </div>
      <div className="dispatchTools">
        <div className="dispatchTabs">
          {["Active", "Delayed", "Delivered"].map((tab) => (
            <button
              key={tab}
              aria-pressed={tab === filter}
              onClick={() => choose(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <label className="merSearch">
          <Icon name="search" />
          <input
            type="search"
            placeholder="Order, rider or tracking ID"
            aria-label="Search deliveries"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="dispatchBoard">
        {columns.map(([stage, label, icon]) => {
          const rows = list.filter(
            (o) => o.stage === stage && (filter !== "Delayed" || o.issue),
          );
          return (
            <section key={stage} className="dispatchLane" aria-label={label}>
              <h2>
                {icon === "truck" ? <Truck /> : <Icon name={icon} />}
                {label}
                <span>{rows.length}</span>
              </h2>
              {rows.length === 0 && (
                <p className="dispatchEmpty">
                  {query
                    ? "No matches"
                    : filter === "Delayed"
                      ? "No delays"
                      : "No deliveries here"}
                </p>
              )}
              {rows.map((o) => (
                <button
                  key={o.id}
                  className="dispatchCard"
                  onClick={() => open(o.id)}
                  aria-label={
                    (readOnly ? "View delivery " : "Manage delivery ") + o.id
                  }
                >
                  <span className="merBetween">
                    <strong>#{o.id}</strong>
                    <small>{o.time} WAT</small>
                  </span>
                  {product(o)}
                  <span className="dispatchRoute">
                    <Icon name="home" />
                    <span>
                      {o.customer} · {o.area}
                    </span>
                  </span>
                  {o.rider && (
                    <span className="dispatchRider">
                      <b>{o.rider.id}</b>
                      <span>
                        {o.rider.name}
                        <small>
                          {o.rider.vehicle} · {o.rider.plate}
                        </small>
                      </span>
                    </span>
                  )}
                  {o.issue ? (
                    <strong className="dispatchDelay">
                      Delayed · {o.issue}
                    </strong>
                  ) : o.tracking ? (
                    <small>Tracking · {o.tracking}</small>
                  ) : o.rider ? (
                    <small>Pickup in about {o.rider.eta} min</small>
                  ) : (
                    <small>Waiting for rider assignment</small>
                  )}
                  <span className="dispatchLink">
                    {readOnly || stage === "Delivered"
                      ? "View delivery"
                      : o.issue
                        ? "Review delay"
                        : o.rider
                          ? stage === "Shipped"
                            ? "Track dispatch"
                            : "Verify pickup"
                          : "Assign rider"}
                    <Icon name="next" />
                  </span>
                </button>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

export function DispatchSummary({ order: o }: { order: Order }) {
  return (
    <div className="dispatchSummary">
      <h3>Dispatch</h3>
      <p>12 Sample Lane, Lekki → {o.area}</p>
      {o.stage === "Accepted" && <p>Preparation · {o.prep} min</p>}
      {o.rider && (
        <div className="dispatchRider">
          <b>{o.rider.id}</b>
          <div>
            <strong>
              {o.rider.name} · {o.rider.provider}
            </strong>
            <small>
              {o.rider.vehicle} · {o.rider.plate}
            </small>
          </div>
        </div>
      )}
      {o.rider && o.stage === "Rider assigned" && (
        <small>Pickup in about {o.rider.eta} min</small>
      )}
      {o.tracking && <strong>Tracking · {o.tracking}</strong>}
      {o.issue && <p className="dispatchDelay">Delayed · {o.issue}</p>}
      {o.events.length > 0 && (
        <details>
          <summary>Dispatch history ({o.events.length})</summary>
          <ol>
            {o.events.map((event, i) => (
              <li key={i}>{event}</li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

export function RiderPicker({ list }: { list: Order[] }) {
  const free = availableRiders(list);
  const partner = free.find((r) => r.provider === "Pendoya");
  const own = free.filter((r) => r.provider === store);
  const [choice, set] = useState(partner ? "Pendoya" : (own[0]?.id ?? ""));
  return (
    <fieldset className="dispatchPicker">
      <legend>Choose a rider</legend>
      <label>
        <input
          type="radio"
          name="note"
          value="Pendoya"
          disabled={!partner}
          checked={choice === "Pendoya"}
          onChange={() => set("Pendoya")}
        />
        <span>
          Pendoya dispatch
          <small>
            {partner
              ? "Next available · " + partner.eta + " min"
              : "No partner riders available"}
          </small>
        </span>
      </label>
      {own.map((r) => (
        <label key={r.id}>
          <input
            type="radio"
            name="note"
            value={r.id}
            checked={choice === r.id}
            onChange={() => set(r.id)}
          />
          <span>
            {r.name} · Store rider
            <small>
              {r.vehicle} · {r.eta} min
            </small>
          </span>
        </label>
      ))}
      {!own.length && <small>All store riders are busy.</small>}
      {!choice && (
        <p role="alert">
          No riders available. Try again after another delivery finishes.
        </p>
      )}
    </fieldset>
  );
}
export function Pickup({ order }: { order: Order }) {
  return (
    <>
      <p>
        Match the rider and vehicle above. Enter the rider’s pickup code before
        releasing the parcel.
      </p>
      <details className="dispatchSample">
        <summary>Show sample rider code</summary>
        <strong>{order.pickup}</strong>
        <small>
          Preview only · Separate from the customer’s delivery code.
        </small>
      </details>
      <label>
        Pickup code
        <input
          name="note"
          autoComplete="off"
          inputMode="numeric"
          maxLength={4}
          placeholder="4 digits"
        />
      </label>
    </>
  );
}
