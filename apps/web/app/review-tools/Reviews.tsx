"use client";
import { useState } from "react";
import Image from "next/image";
import { Button, Icon } from "../../ui/Grove";
import {
  average,
  subject,
} from "../../../mobile/consumer/marketplace/feedback";
import { sellers } from "../../../mobile/consumer/marketplace/model";
import type {
  Portal,
  ReviewRow,
  Command,
} from "../../../mobile/consumer/marketplace/portals";
import garden from "../../../mobile/consumer/garden.jpg";
import jump from "../../../mobile/consumer/jump.jpg";
import sofa from "../../../mobile/consumer/sofa.jpg";
import bunny from "../../../mobile/consumer/explore/3.jpg";
import { useQueue } from "./useQueue";
import "./reviews.css";
const photos: Record<string, typeof garden> = { garden, jump, sofa, bunny };
type Props = {
  portal: Portal;
  linked: boolean;
  allowed: boolean;
  back: () => void;
};
export function Reviews({ portal, linked, allowed, back }: Props) {
  const admin = portal === "admin";
  const { rows, send, status, pending, connected } = useQueue(
    portal,
    linked,
    allowed,
  );
  const [filter, change] = useState(admin ? "Pending" : "All"),
    [kind, choose] = useState("All"),
    [stars, rate] = useState("All"),
    [query, search] = useState(""),
    [id, select] = useState("");
  const filters = admin
    ? ["Pending", "Resolved", "All"]
    : ["All", "Needs reply", "Replied"];
  const shown = rows.filter(
    (r) =>
      (kind === "All" || r.kind === kind) &&
      (stars === "All" || r.stars === Number(stars)) &&
      (filter === "All" ||
        (admin
          ? !!r.decision === (filter === "Resolved")
          : !!r.reply === (filter === "Replied"))) &&
      [subject(r), sellers[r.seller]!.name, r.name, r.text, r.report, r.reply]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const current = shown.find((r) => r.uid === id) ?? shown[0];
  function reset() {
    change("All");
    choose("All");
    rate("All");
    search("");
    select("");
  }
  const stats = admin
    ? [
        ["Pending reports", rows.filter((r) => !r.decision).length],
        ["Kept visible", rows.filter((r) => r.decision === "Keep").length],
        ["Hidden", rows.filter((r) => r.decision === "Hide").length],
      ]
    : [
        [
          "Product rating",
          "★ " +
            average(
              rows.filter((r) => r.kind === "Product").map((r) => r.stars),
            ),
        ],
        [
          "Store rating",
          "★ " +
            average(rows.filter((r) => r.kind === "Store").map((r) => r.stars)),
        ],
        ["Needs reply", rows.filter((r) => !r.reply).length],
      ];
  return (
    <section className="rv">
      {portal !== "merchant:1" && (
        <nav aria-label="Breadcrumb">
          <button onClick={back}>
            <Icon name="back" />
            {admin ? "Verification" : "Orders"}
          </button>
          <Icon name="next" />
          Reviews
        </nav>
      )}
      <h1>{admin ? "Review reports" : "Customer reviews"}</h1>
      <p>
        {admin
          ? "Check flagged product and store reviews before deciding what stays visible."
          : "Read verified feedback for " +
            sellers[portal === "merchant:1" ? 1 : 0].name +
            " and respond to customers."}
      </p>
      <small>
        {linked
          ? connected
            ? "Connected to buyer preview"
            : "Waiting for the buyer preview. If it closed, reopen this portal from the demo."
          : "Standalone sample · Changes last until you reset or reload."}
      </small>
      {!allowed && (
        <p className="rvNote">
          Read only ·{" "}
          {admin
            ? "Only the Super admin can decide reports."
            : "Switch to Fulfilment to reply."}
        </p>
      )}
      <div className="rvStats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="rvFilters">
        <input
          type="search"
          aria-label="Search reviews"
          placeholder="Search reviews"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Review status"
          value={filter}
          onChange={(e) => change(e.target.value)}
        >
          {filters.map((f) => (
            <option key={f} value={f}>
              {f === "All" ? "All statuses" : f}
            </option>
          ))}
        </select>
        <select
          aria-label="Review type"
          value={kind}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="All">All types</option>
          <option>Product</option>
          <option>Store</option>
        </select>
        <select
          aria-label="Star rating"
          value={stars}
          onChange={(e) => rate(e.target.value)}
        >
          <option value="All">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} ★
            </option>
          ))}
        </select>
        <button onClick={reset}>Clear filters</button>
      </div>
      <div role="status">{status}</div>
      {current ? (
        <div className="rvGrid">
          <section className="rvList">
            <h2>
              {shown.length} {shown.length === 1 ? "review" : "reviews"}
            </h2>
            <div>
              {shown.map((r) => (
                <button
                  key={r.uid}
                  aria-current={current === r ? "true" : undefined}
                  onClick={() => select(r.uid)}
                >
                  <span>
                    <b>{subject(r)}</b>
                    <strong>{r.stars} ★</strong>
                  </span>
                  <span>
                    {r.own ? "Lola Ade" : r.name} · {r.date}
                  </span>
                  <span>
                    {admin
                      ? r.decision
                        ? r.decision === "Hide"
                          ? "Hidden"
                          : "Kept visible"
                        : r.report
                      : r.reply
                        ? "Replied"
                        : "Needs reply"}
                  </span>
                </button>
              ))}
            </div>
          </section>
          <Detail
            key={current.uid}
            r={current}
            admin={admin}
            writable={allowed && (!linked || connected)}
            busy={!!pending}
            send={send}
          />
        </div>
      ) : (
        <div className="rvEmpty">
          <h2>
            {!rows.length && admin
              ? "No reports yet"
              : admin &&
                  filter === "Pending" &&
                  !query &&
                  kind === "All" &&
                  stars === "All"
                ? "No pending reports"
                : "No matching reviews"}
          </h2>
          <Button variant="secondary" onClick={reset}>
            Show all
          </Button>
        </div>
      )}
    </section>
  );
}
function Detail({
  r,
  admin,
  writable,
  busy,
  send,
}: {
  r: ReviewRow;
  admin: boolean;
  writable: boolean;
  busy: boolean;
  send: (c: Command) => void;
}) {
  const [text, set] = useState(""),
    [photo, zoom] = useState(""),
    [outcome, decide] = useState<"Keep" | "Hide">();
  return (
    <article className="rvDetail">
      <small>
        {r.kind} review · {sellers[r.seller]!.name}
      </small>
      <h2>{subject(r)}</h2>
      <div className="rvStars" aria-label={r.stars + " out of 5"}>
        {"★".repeat(r.stars) + "☆".repeat(5 - r.stars)}
      </div>
      <b>{r.own ? "Lola Ade" : r.name} · Verified purchase</b>
      <small>{[r.date, r.variant, r.pet].filter(Boolean).join(" · ")}</small>
      <p>{r.text || "Rating only"}</p>
      {r.kind === "Store" && (
        <div className="rvScores">
          {Object.entries(r.scores).map(([k, n]) => (
            <small key={k}>
              {k} · {n}/5
            </small>
          ))}
        </div>
      )}
      {!!r.photos.length && (
        <div className="rvPhotos">
          {r.photos.map(
            (p, i) =>
              photos[p] && (
                <button
                  key={p}
                  aria-label={"Toggle customer photo " + (i + 1)}
                  aria-pressed={p === photo}
                  onClick={() => zoom(photo === p ? "" : p)}
                >
                  <Image src={photos[p]} alt="" width={76} height={76} />
                </button>
              ),
          )}
          {photos[photo] && (
            <Image
              src={photos[photo]}
              alt="Customer attachment"
              width={390}
              height={390}
            />
          )}
        </div>
      )}
      {r.reply && (
        <div className="rvNote">
          <b>Store reply</b>
          <p>{r.reply}</p>
        </div>
      )}
      {admin && (
        <div className="rvNote">
          <b>Report reason</b>
          <p>{r.report}</p>
        </div>
      )}
      {admin && r.decision && (
        <div>
          <b>{r.decision === "Keep" ? "Kept visible" : "Hidden"}</b>
          {r.resolution && (
            <>
              <small>
                Super admin ·{" "}
                {new Date(r.resolution.at).toLocaleString("en-GB", {
                  timeZone: "Africa/Lagos",
                })}{" "}
                WAT
              </small>
              <p>{r.resolution.reason}</p>
            </>
          )}
        </div>
      )}
      {writable && (admin ? !r.decision : !r.reply) && (
        <div className="rvForm">
          <label>
            {admin ? "Internal decision note" : "Public reply"}
            <textarea
              rows={3}
              maxLength={500}
              placeholder={
                admin
                  ? "Explain your decision"
                  : "Write a reply as " + sellers[r.seller]!.name
              }
              value={text}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <small>
            {admin
              ? "This note stays in the moderation queue."
              : "Avoid private customer or order details. You can post one reply."}{" "}
            {text.length}/500
          </small>
          <div>
            {!admin ? (
              <Button
                disabled={!text.trim() || busy}
                onClick={() =>
                  send({ uid: r.uid, type: "reply", text: text.trim() })
                }
              >
                Post reply
              </Button>
            ) : outcome ? (
              <>
                <Button variant="secondary" onClick={() => decide(undefined)}>
                  Cancel
                </Button>
                <Button
                  disabled={!text.trim() || busy}
                  variant={outcome === "Hide" ? "danger" : "primary"}
                  onClick={() =>
                    send({ uid: r.uid, type: outcome, text: text.trim() })
                  }
                >
                  {outcome === "Hide" ? "Confirm hide" : "Confirm keep"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  disabled={!text.trim() || busy}
                  onClick={() => decide("Keep")}
                >
                  Keep visible
                </Button>
                <Button
                  variant="secondary"
                  disabled={!text.trim() || busy}
                  onClick={() => decide("Hide")}
                >
                  Hide review
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
