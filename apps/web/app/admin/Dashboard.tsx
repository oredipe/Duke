"use client";
import { ModerationDesk } from "./ModerationDesk";
import { Sidebar } from "../../ui/Sidebar";
import { Reviews } from "../review-tools/Reviews";
import { useState, useRef, type FormEvent } from "react";
import { Icon, Button, theme } from "../../ui/Grove";
import {
  actions,
  decide,
  documents,
  initial,
  kinds,
  matches,
  outcomes,
  reviewers,
  roles,
  states,
  type Role,
  type Application,
  type Decision,
  type Review,
} from "./verification";
import { Logistics } from "./DeliveryBoard";
import { type Audit } from "./logistics";
import "./admin.css";

const counters = [
  ["Pending", "Awaiting review", "parcel"],
  ["Renewal due", "Reverification", "reset"],
  ["Changes requested", "Changes requested", "pencil"],
  ["Approved", "Approved", "check"],
] as const;
const effects: Record<Decision, string> = {
  Approve: "Marks this partner as approved in the preview.",
  Reject: "Closes this application. A new submission would be required.",
  "Request changes":
    "Returns the application for corrections. Include what the applicant needs to provide.",
  Suspend:
    "Pauses new activity. Existing orders and appointments still need a resolution plan.",
  "Start recheck":
    "Returns the partner to the verification queue for another evidence check.",
};
function Badge({ status }: { status: string }) {
  return (
    <span className="adBadge" data-state={status}>
      {status}
    </span>
  );
}
function Partner({ a }: { a: Application }) {
  return (
    <div className="adPartner">
      <span data-kind={a.kind}>
        {a.kind === "Veterinarian" ? (
          a.name
            .split(" ")
            .slice(1)
            .map((word) => word[0])
            .join("")
        ) : (
          <Icon name={a.kind === "Merchant" ? "store" : "clinic"} />
        )}
      </span>
      <div>
        <strong>{a.name}</strong>
        <small>
          {a.id} · {a.area}
        </small>
      </div>
    </div>
  );
}
function History({ events }: { events: Audit[] }) {
  return (
    <div className="adHistory">
      {events.map((e, i) => (
        <article key={i}>
          <div className="adBetween">
            <strong>
              {e.id} · {e.decision}
            </strong>
            <small>{e.at} WAT</small>
          </div>
          <div className="adFlow">
            <Badge status={e.before} />
            <Icon name="next" />
            <Badge status={e.after} />
          </div>
          <p>{e.reason}</p>
          {e.impact && <p>Impact plan · {e.impact}</p>}
          <small>
            {e.reviewer} · {e.role}
          </small>
        </article>
      ))}
    </div>
  );
}
function Detail({
  a,
  role,
  events,
  submit,
}: {
  a: Application;
  role: Role;
  events: Audit[];
  submit: (r: Review) => string;
}) {
  const allowed = actions(a, role);
  const [decision, pick] = useState<Decision>(
    a.issue ? "Request changes" : (allowed[0] ?? "Approve"),
  );
  const [checked, check] = useState(false),
    [reason, explain] = useState(""),
    [impact, plan] = useState(""),
    [error, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const r = { id: a.id, before: a.status, decision, checked, reason, impact };
  function preview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = decide([a], role, r);
    if ("error" in result) return warn(result.error);
    warn("");
    dialog.current?.showModal();
  }
  return (
    <div className="adDetail">
      <div className="adStack">
        <section className="adPanel adPad">
          <div className="adBetween">
            <Partner a={a} />
            <Badge status={a.status} />
          </div>
          <div className="adFacts">
            <div>
              <small>Partner type</small>
              {a.kind}
            </div>
            <div>
              <small>Submitted</small>
              {a.submitted} 2026
            </div>
            <div>
              <small>Location</small>
              {a.area}, Lagos
            </div>
          </div>
          <h2>Verification evidence</h2>
          <small>Fictional extracts · References masked</small>
          {a.issue && (
            <p className="adWarning">
              {a.issue} Approval is unavailable until this is resolved.
            </p>
          )}
          {documents(a).map((d) => (
            <div className="adDoc" key={d.label}>
              <div className="adBetween">
                <strong>{d.label}</strong>
                <small>{d.ref}</small>
              </div>
              <p>{d.detail}</p>
            </div>
          ))}
        </section>
        {events.length > 0 && (
          <section className="adPanel adPad">
            <h2>Decision history</h2>
            <History events={events} />
          </section>
        )}
      </div>
      <section className="adPanel adPad">
        <h2>Review decision</h2>
        <small>
          {reviewers[role]} · {role}
        </small>
        {allowed.length ? (
          <form className="adStack" onSubmit={preview} onInput={() => warn("")}>
            <label>
              Decision
              <select
                aria-label="Decision"
                value={decision}
                onChange={(e) => {
                  pick(e.target.value as Decision);
                  warn("");
                }}
              >
                {allowed.map((d) => (
                  <option key={d} disabled={d === "Approve" && !!a.issue}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <p>{effects[decision]}</p>
            <label>
              Reason
              <textarea
                value={reason}
                onChange={(e) => explain(e.target.value)}
                placeholder="Use fictional details only"
                rows={3}
                maxLength={400}
              />
            </label>
            {decision === "Suspend" && (
              <label>
                Impact plan
                <textarea
                  value={impact}
                  onChange={(e) => plan(e.target.value)}
                  rows={3}
                  maxLength={400}
                  placeholder="How will open orders or visits be handled?"
                />
              </label>
            )}
            <label className="adCheck">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => check(e.target.checked)}
              />
              I reviewed the evidence for this application.
            </label>
            {error && <p role="alert">{error}</p>}
            <Button type="submit">Review decision</Button>
          </form>
        ) : (
          <p className="adHint">
            {role === "View only"
              ? "View-only access. You cannot make decisions."
              : a.status === "Changes requested"
                ? "Waiting for the applicant to submit corrections."
                : a.status === "Suspended"
                  ? "Only a super admin can start a recheck."
                  : "This application is closed."}
          </p>
        )}
      </section>
      <dialog ref={dialog} aria-labelledby="adConfirm">
        <div className="adStack">
          <h2 id="adConfirm">Confirm decision</h2>
          <Partner a={a} />
          <div className="adFlow">
            <Badge status={a.status} />
            <Icon name="next" />
            <Badge status={outcomes[decision]} />
          </div>
          <p>{reason}</p>
          {decision === "Suspend" && <p>Impact plan · {impact}</p>}
          <small>
            Preview only. No account will change and no message will be sent.
          </small>
          <Button
            variant={
              decision === "Suspend" || decision === "Reject"
                ? "danger"
                : "primary"
            }
            onClick={() => {
              dialog.current?.close();
              warn(submit(r));
            }}
          >
            {
              {
                Approve: "Confirm approval",
                Reject: "Confirm rejection",
                "Request changes": "Confirm change request",
                Suspend: "Confirm suspension",
                "Start recheck": "Confirm recheck",
              }[decision]
            }
          </Button>
          <Button variant="quiet" onClick={() => dialog.current?.close()}>
            Back to review
          </Button>
        </div>
      </dialog>
    </div>
  );
}
export default function Dashboard({
  initialModeration,
  initialLogistics,
  initialReviews,
  linked,
}: {
  initialModeration: boolean;
  initialLogistics: boolean;
  initialReviews: boolean;
  linked: boolean;
}) {
  const [moderation, showModeration] = useState(initialModeration);
  const [logistics, showLogistics] = useState(initialLogistics);
  const [generation, resetReviews] = useState(0);
  const [reviews, setReviews] = useState(initialReviews);
  const [list, set] = useState(initial),
    [events, record] = useState<Audit[]>([]);
  const [role, assume] = useState<Role>("Super admin"),
    [audit, log] = useState(false),
    [id, open] = useState("");
  const [query, search] = useState(""),
    [kind, filter] = useState("All"),
    [status, choose] = useState("All"),
    [message, tell] = useState("");
  const current = list.find((a) => a.id === id);
  const shown = list.filter((a) => matches(a, query, kind, status));
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef({ y: 0, id: "" });
  function top() {
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      heading.current?.focus({ preventScroll: true }),
    );
  }
  function navigate(toLog: boolean) {
    showModeration(false);
    showLogistics(false);
    setReviews(false);
    log(toLog);
    open("");
    tell("");
    top();
  }
  function clear() {
    choose("All");
    filter("All");
    search("");
  }
  function back() {
    open("");
    log(false);
    tell("");
    requestAnimationFrame(() => {
      const trigger = document.getElementById(previous.current.id);
      if (trigger) {
        window.scrollTo(0, previous.current.y);
        trigger.focus({ preventScroll: true });
      } else top();
    });
  }
  function commit(r: Review) {
    const result = decide(list, role, r);
    if ("error" in result) return result.error;
    set(result.list);
    record([result.entry, ...events]);
    open("");
    tell(
      r.id +
        " · " +
        result.entry.after +
        ". Decision recorded in the preview audit log.",
    );
    top();
    return "";
  }
  return (
    <div className="grove ad" style={theme}>
      <Sidebar title="Super admin">
        <nav aria-label="Admin">
          <button
            aria-current={
              !moderation && !logistics && !reviews && !audit
                ? "page"
                : undefined
            }
            onClick={() => navigate(false)}
          >
            <Icon name="check" />
            Verification
          </button>
          <button
            aria-current={
              !moderation && !logistics && !reviews && audit
                ? "page"
                : undefined
            }
            onClick={() => {
              if (!current) previous.current = { id: "", y: 0 };
              navigate(true);
            }}
          >
            <Icon name="reset" />
            Audit log
          </button>
          <button
            aria-current={reviews ? "page" : undefined}
            onClick={() => {
              navigate(false);
              setReviews(true);
            }}
          >
            <Icon name="chat" />
            Reviews
          </button>
          <button
            aria-current={logistics ? "page" : undefined}
            onClick={() => {
              navigate(false);
              showLogistics(true);
            }}
          >
            <Icon name="parcel" />
            Logistics
          </button>
          <button
            aria-current={moderation ? "page" : undefined}
            onClick={() => {
              navigate(false);
              showModeration(true);
            }}
          >
            <Icon name="flag" />
            Moderation
          </button>
        </nav>
        <div className="adIdentity">
          <span>
            {reviewers[role]
              .split(" ")
              .map((w) => w[0])
              .join("")}
          </span>
          <div>
            {reviewers[role]}
            <small>{role}</small>
          </div>
        </div>
      </Sidebar>
      <div className="adWrap">
        <div className="adTools adBetween">
          <small>Admin preview · Fictional data · 18 Dec 2026</small>
          <div className="adFlow">
            <select
              aria-label="Preview role"
              value={role}
              onChange={(e) => {
                assume(e.target.value as Role);
                tell("");
              }}
            >
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <button
              onClick={() => {
                clear();
                resetReviews((n) => n + 1);
                set(initial);
                record([]);
                assume("Super admin");
                navigate(false);
                tell("Sample applications restored.");
              }}
            >
              <Icon name="reset" />
              Reset preview
            </button>
          </div>
        </div>
        <div hidden={!moderation}>
          <ModerationDesk
            key={generation}
            role={role}
            record={(entry) => record((prev) => [entry, ...prev])}
          />
        </div>
        <div hidden={!reviews}>
          <Reviews
            key={generation}
            portal="admin"
            linked={linked}
            allowed={role === "Super admin"}
            back={() => setReviews(false)}
          />
        </div>
        <div hidden={!logistics}>
          <Logistics
            key={generation}
            role={role}
            events={events}
            record={(entry) => record((previous) => [entry, ...previous])}
          />
        </div>
        {!moderation && !logistics && !reviews && (
          <>
            {(current || audit) && (
              <nav aria-label="Breadcrumb" className="adFlow adCrumb">
                <button onClick={back}>
                  <Icon name="back" />
                  Back
                </button>
                <button onClick={() => navigate(false)}>Verification</button>
                <Icon name="next" />
                <span aria-current="page">{current?.id ?? "Audit log"}</span>
              </nav>
            )}
            <div className="adTitle">
              <h1 ref={heading} tabIndex={-1}>
                {current
                  ? "Application review"
                  : audit
                    ? "Audit log"
                    : "Partner verification"}
              </h1>
              <p>
                {current
                  ? "Check the submitted evidence before recording a decision."
                  : audit
                    ? "Decisions made in this preview session, newest first."
                    : "Review merchants, clinics and veterinarians before they join Pendoya."}
              </p>
            </div>
            {message && (
              <div className="adHint adBetween" role="status">
                {message}
                <button aria-label="Dismiss update" onClick={() => tell("")}>
                  <Icon name="close" />
                </button>
              </div>
            )}
            {current ? (
              <Detail
                key={current.id + role}
                a={current}
                role={role}
                events={events.filter((e) => e.id === id)}
                submit={commit}
              />
            ) : audit ? (
              <section className="adPanel adPad">
                {events.length ? (
                  <History events={events} />
                ) : (
                  <div className="adEmpty">
                    <Icon name="lock" />
                    <h2>No decisions yet</h2>
                    <p>
                      Confirmed decisions will appear here until you reset or
                      reload.
                    </p>
                    <Button onClick={() => navigate(false)}>
                      View applications
                    </Button>
                  </div>
                )}
              </section>
            ) : (
              <>
                <div className="adStats">
                  {counters.map(([state, label, icon]) => (
                    <button
                      key={state}
                      aria-pressed={status === state}
                      onClick={() => {
                        clear();
                        choose(status === state ? "All" : state);
                        tell("");
                      }}
                    >
                      <span>
                        <Icon name={icon} />
                      </span>
                      <span>
                        {label}
                        <strong>
                          {list.filter((a) => a.status === state).length}
                        </strong>
                      </span>
                    </button>
                  ))}
                </div>
                <section className="adPanel" aria-label="Partner applications">
                  <div className="adFilters adBetween">
                    <h2>
                      Applications{" "}
                      <span aria-live="polite">{shown.length}</span>
                    </h2>
                    <div className="adSearch">
                      <Icon name="search" />
                      <input
                        type="search"
                        aria-label="Search applications"
                        value={query}
                        placeholder="Name, area or ID"
                        onChange={(e) => search(e.target.value)}
                      />
                    </div>
                    <select
                      aria-label="Partner type"
                      value={kind}
                      onChange={(e) => filter(e.target.value)}
                    >
                      <option value="All">All types</option>
                      {kinds.map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Application status"
                      value={status}
                      onChange={(e) => choose(e.target.value)}
                    >
                      <option value="All">All statuses</option>
                      {states.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  {shown.length ? (
                    <table>
                      <thead>
                        <tr>
                          {[
                            "Applicant",
                            "Type",
                            "Submitted",
                            "Status",
                            "Action",
                          ].map((t) => (
                            <th key={t} scope="col">
                              {t}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map((a) => (
                          <tr key={a.id}>
                            <td>
                              <Partner a={a} />
                            </td>
                            <td>{a.kind}</td>
                            <td>{a.submitted}</td>
                            <td>
                              <Badge status={a.status} />
                            </td>
                            <td>
                              <button
                                id={a.id}
                                aria-label={"View " + a.name}
                                onClick={() => {
                                  previous.current = {
                                    y: window.scrollY,
                                    id: a.id,
                                  };
                                  open(a.id);
                                  tell("");
                                  top();
                                }}
                              >
                                {actions(a, role).length ? "Review" : "View"}
                                <Icon name="next" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="adEmpty">
                      <Icon name="search" />
                      <h2>No matching applications</h2>
                      <Button variant="secondary" onClick={clear}>
                        Clear filters
                      </Button>
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
