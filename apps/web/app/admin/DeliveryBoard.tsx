import { useRef, useState } from "react";
import { Button, Icon } from "../../ui/Grove";
import type { Role } from "./verification";
import {
  available,
  filters,
  fleet,
  job,
  options,
  riderName,
  startBoard,
  update,
  type Audit,
  type Operation,
  type Parcel,
} from "./logistics";

const metrics = [
  "Needs attention",
  "Awaiting rider",
  "In transit",
  "Delivered",
] as const;
function Status({ p }: { p: Parcel }) {
  const issue = p.disputed ? "Disputed" : p.issue;
  return (
    <>
      <span
        className="adBadge"
        data-state={
          p.disputed || p.stage === "Failed"
            ? "Rejected"
            : p.issue
              ? "Changes requested"
              : p.stage === "Delivered"
                ? "Approved"
                : p.stage
        }
      >
        {issue || p.stage}
      </span>
      {issue && (
        <small>
          {p.disputed && p.issue ? "Delayed · " : ""}
          {p.stage}
        </small>
      )}
    </>
  );
}

export function Logistics({
  role,
  events,
  record,
}: {
  role: Role;
  events: Audit[];
  record: (entry: Audit) => void;
}) {
  const [board, set] = useState(startBoard),
    [filter, select] = useState<keyof typeof filters | "">(""),
    [query, search] = useState(""),
    [shop, choose] = useState(""),
    [roster, toggle] = useState(false);
  const [id, open] = useState(""),
    [action, pick] = useState<Operation>(),
    [error, warn] = useState(""),
    [message, tell] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const { parcels } = board;
  const matching = parcels.filter(
    (p) =>
      (!shop || shop === p.shop) &&
      [p.id, p.shop, p.area, riderName(p.rider)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const rows = matching.filter((p) => !filter || filters[filter](p));
  const delivered = matching.filter(filters.Delivered);
  const selected = parcels.find((x) => x.id === id);
  const person = fleet.find((x) => x.id === id);
  const current = person && job(board, id);
  const choices = (p?: Parcel): readonly Operation[] =>
    p
      ? options(p)
      : board.paused.includes(id)
        ? ["Resume rider"]
        : ["Pause rider"];
  function inspect(key: string) {
    open(key);
    pick(undefined);
    warn("");
    tell("");
    dialog.current?.showModal();
  }
  const decision = action ?? choices(selected)[0];
  function clear() {
    search("");
    choose("");
    select("");
  }
  return (
    <div className="logistics">
      <div className="adBetween">
        <div className="adTitle">
          <h1>Delivery operations</h1>
          <p>Monitor parcels across stores and resolve delivery issues.</p>
        </div>
        <Button variant="secondary" onClick={() => toggle(!roster)}>
          <Icon name={roster ? "back" : "person"} />
          {roster ? "Back to deliveries" : "Manage riders"}
        </Button>
      </div>
      {message && (
        <div className="adHint adBetween" role="status">
          {message}
          <button
            aria-label="Dismiss logistics update"
            onClick={() => tell("")}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
      {role !== "Super admin" && (
        <p className="adHint">
          Read only · Only super admins can change deliveries and rider
          availability.
        </p>
      )}
      {roster ? (
        <section className="adPanel">
          <div className="adFilters adBetween">
            <h2>
              Riders <span>{fleet.length}</span>
            </h2>
            <small>Store riders can only collect from their own store.</small>
          </div>
          <table aria-label="Riders">
            <thead>
              <tr>
                <th>Rider</th>
                <th>Provider</th>
                <th>Availability</th>
                <th>Assignment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {fleet.map((r) => {
                const trip = job(board, r.id),
                  paused = board.paused.includes(r.id);
                return (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.name}</strong>
                      <small>
                        {r.vehicle} · {r.plate}
                      </small>
                    </td>
                    <td>{r.provider}</td>
                    <td>
                      <span
                        className="adBadge"
                        data-state={
                          paused ? "Rejected" : trip ? "Pending" : "Approved"
                        }
                      >
                        {paused ? "Paused" : trip ? "Busy" : "Available"}
                      </span>
                    </td>
                    <td>{trip?.id ?? "Unassigned"}</td>
                    <td>
                      <button
                        aria-label={"View " + r.name}
                        onClick={() => inspect(r.id)}
                      >
                        View <Icon name="next" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ) : (
        <>
          <div className="adStats">
            {metrics.map((key, i) => (
              <button
                key={key}
                aria-pressed={filter === key}
                onClick={() => select(filter === key ? "" : key)}
              >
                <span>
                  <Icon
                    name={
                      i === 0
                        ? "alert"
                        : i === 1
                          ? "person"
                          : i === 2
                            ? "parcel"
                            : "check"
                    }
                  />
                </span>
                <span>
                  {key}
                  <strong>{matching.filter(filters[key]).length}</strong>
                </span>
              </button>
            ))}
          </div>
          <section className="adPanel">
            <div className="adFilters adFlow">
              <h2>
                {filter || "All deliveries"} <span>{rows.length}</span>
              </h2>
              <div className="adSearch">
                <Icon name="search" />
                <input
                  aria-label="Search deliveries"
                  placeholder="Parcel, area or rider"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </div>
              <select
                aria-label="Store"
                value={shop}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">All stores</option>
                {Array.from(new Set(parcels.map((x) => x.shop))).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              {(query || shop || filter) && (
                <button onClick={clear}>Clear filters</button>
              )}
            </div>
            <div className="logSummary adBetween">
              <small>Sample snapshot at noon · Lagos time</small>
              <small>
                {delivered.length
                  ? delivered.filter((x) => x.lateBy === 0).length +
                    " of " +
                    delivered.length +
                    " completed deliveries on time"
                  : "No completed deliveries"}{" "}
                · {shop || "All stores"}
                {query.trim() ? " · Search results" : ""}
              </small>
            </div>
            {rows.length ? (
              <table aria-label="Deliveries">
                <thead>
                  <tr>
                    <th>Parcel & store</th>
                    <th>Destination</th>
                    <th>Rider</th>
                    <th>Due by</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="adPartner">
                          <span>
                            <Icon name="parcel" />
                          </span>
                          <div>
                            <strong>{p.id}</strong>
                            <small>{p.shop}</small>
                          </div>
                        </div>
                      </td>
                      <td>{p.area}</td>
                      <td>{riderName(p.rider) || "Unassigned"}</td>
                      <td>
                        {p.due}
                        {p.lateBy !== undefined && (
                          <small>
                            {p.lateBy ? p.lateBy + " min late" : "On time"}
                          </small>
                        )}
                      </td>
                      <td>
                        <Status p={p} />
                      </td>
                      <td>
                        <button
                          onClick={() => inspect(p.id)}
                          aria-label={"View " + p.id}
                        >
                          View <Icon name="next" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="adEmpty">
                <h2>No matching parcels</h2>
                <p>Try a different search or clear your filters.</p>
              </div>
            )}
          </section>
        </>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="delivery-title"
        onClose={() => open("")}
      >
        <div className="adStack">
          <div className="adBetween">
            <h2 id="delivery-title">{selected?.id ?? person?.name}</h2>
            <button
              aria-label="Close details"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          {selected && (
            <>
              <div className="adBetween">
                <strong>
                  {selected.shop} · {selected.area}
                </strong>
                <div>
                  <Status p={selected} />
                </div>
              </div>
              <div className="adFacts">
                <div>
                  <small>Rider</small>
                  {riderName(selected.rider) || "Unassigned"}
                </div>
                <div>
                  <small>Due by</small>
                  {selected.due} WAT
                </div>
              </div>
              <div className="adDoc">
                <strong>Initial report</strong>
                <p>{selected.evidence}</p>
              </div>
            </>
          )}
          {person && (
            <>
              <p>
                {person.provider} · {person.vehicle} · {person.plate}
              </p>
              {current && (
                <p className="adWarning">
                  Assigned to {current.id}. Active riders cannot be paused.
                </p>
              )}
            </>
          )}
          {events
            .filter((e) => e.id === id)
            .map((e, i) => (
              <div className="adDoc" key={i}>
                <strong>{e.decision}</strong>
                <small>
                  {e.reviewer} · {e.at} WAT
                </small>
                <p>{e.reason}</p>
              </div>
            ))}
          {role === "Super admin" && !current && decision && id && (
            <form
              key={id}
              className="adStack"
              onInput={() => warn("")}
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const result = update(
                  board,
                  role,
                  id,
                  decision,
                  String(data.get("reason") ?? ""),
                  String(data.get("rider") ?? ""),
                  String(data.get("due") ?? ""),
                );
                if ("error" in result) return warn(result.error);
                set(result.board);
                record(result.entry);
                tell(
                  (person?.name ?? id) +
                    " · " +
                    result.entry.after +
                    ". Saved to the audit log.",
                );
                dialog.current?.close();
              }}
            >
              {selected && (
                <label>
                  Action
                  <select
                    value={decision}
                    onChange={(e) => pick(e.target.value as Operation)}
                  >
                    {choices(selected).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              )}
              {selected &&
                (decision === "Assign rider" ||
                  decision === "Reassign rider") && (
                  <label>
                    Available rider
                    <select name="rider">
                      <option value="">Choose a rider</option>
                      {available(board, selected).map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} · {r.provider}
                        </option>
                      ))}
                    </select>
                    {!available(board, selected).length && (
                      <small>
                        No eligible riders. Check rider availability.
                      </small>
                    )}
                  </label>
                )}
              {(decision === "Schedule retry" ||
                decision === "Clear delay") && (
                <label>
                  New deadline today (WAT)
                  <input name="due" type="time" />
                </label>
              )}
              <label>
                {decision === "Resolve dispute" ? "Agreed outcome" : "Reason"}
                <textarea
                  key={decision}
                  name="reason"
                  rows={2}
                  placeholder="Add a note for the audit log"
                  maxLength={400}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <Button type="submit">{decision}</Button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
