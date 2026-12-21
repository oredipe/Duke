"use client";
import { Sidebar } from "../../ui/Sidebar";
import { useState, useRef, type FormEvent } from "react";
import Image from "next/image";
import { Button, Icon, theme } from "../../ui/Grove";
import {
  visits,
  vets,
  days,
  times,
  clinic,
  blocked,
  available,
  describe,
  change,
  type Visit,
  type Role,
} from "./schedule";
import milo from "../../../mobile/consumer/jump.jpg";
import luna from "../../../mobile/consumer/sofa.jpg";
import ziggy from "../../../mobile/consumer/explore/0.jpg";
import nala from "../../../mobile/consumer/explore/1.jpg";
import biscuit from "../../../mobile/consumer/explore/4.jpg";
import pepper from "../../../mobile/consumer/explore/5.jpg";
import coco from "../../../mobile/consumer/explore/2.jpg";
import simba from "../../../mobile/consumer/explore/8.jpg";
import teddy from "../../../mobile/consumer/explore/9.jpg";
import ruby from "../../../mobile/consumer/explore/6.jpg";
import zuri from "../../../mobile/consumer/explore/11.jpg";
import "./calendar.css";

const photos = [
  milo,
  luna,
  ziggy,
  nala,
  biscuit,
  pepper,
  coco,
  simba,
  teddy,
  ruby,
  zuri,
  ziggy,
  teddy,
  pepper,
  biscuit,
  luna,
];
function Pet({ v }: { v: Visit }) {
  return (
    <span className="ccPet">
      <Image
        unoptimized
        width={40}
        height={40}
        src={photos[v.id - 101]!}
        alt=""
      />
      <span>
        <strong>{v.pet}</strong>
        <small>
          {v.species} · {v.mode}
        </small>
      </span>
    </span>
  );
}
function Vet({ index }: { index: number }) {
  const vet = vets[index]!;
  return (
    <div className="ccVet">
      <span>{vet.initials}</span>
      <div>
        <strong>{vet.name}</strong>
        <small>{vet.video ? "In person & video" : "In person only"}</small>
      </div>
    </div>
  );
}
function Details({
  visit: v,
  role,
  list,
  save,
  close,
}: {
  visit: Visit;
  role: Role;
  list: Visit[];
  save: (v: Visit) => void;
  close: () => void;
}) {
  const [edit, set] = useState<"view" | "cancel" | "move">("view");
  const [day, pickDay] = useState(v.day),
    [vet, pickVet] = useState(v.vet),
    [time, pickTime] = useState("");
  const [error, warn] = useState("");
  const choices = times.filter((t) => available(list, { day, vet, time: t }));
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const reason = String(fields.get("reason") ?? "");
    const result = change(
      list,
      v.id,
      role,
      edit === "cancel"
        ? { kind: "cancel", reason }
        : {
            kind: "move",
            reason,
            slot: { day, vet, time },
            consent: fields.has("consent"),
          },
    );
    if ("error" in result) return warn(result.error);
    save(result.value);
  }
  function navigate(next: typeof edit) {
    set(next);
    warn("");
    pickDay(v.day);
    pickVet(v.vet);
    pickTime("");
  }
  return (
    <>
      <div className="ccBetween">
        <h2 id="ccTitle">
          {edit === "move"
            ? "Reschedule visit"
            : edit === "cancel"
              ? "Cancel appointment?"
              : "Appointment details"}
        </h2>
        <button aria-label="Close details" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="ccDetail">
        <Pet v={v} />
        <p>Owner · {v.owner}</p>
        <p>{describe(v)}</p>
        <small>
          30 minutes · {v.cancelled ? "Cancelled" : "Confirmed"} · CC-{v.id}
        </small>
      </div>
      {edit === "view" ? (
        <>
          {v.cancelled ? (
            <p>
              Cancelled · The original time has been released. Refund review is
              simulated.
            </p>
          ) : role === "View only" ? (
            <p>View-only access. A manager can make scheduling changes.</p>
          ) : (
            <>
              <Button onClick={() => navigate("move")}>Reschedule</Button>
              <Button variant="quiet" onClick={() => navigate("cancel")}>
                Cancel appointment
              </Button>
            </>
          )}
          {v.history.length > 0 && (
            <>
              <h3>Change history</h3>
              {v.history.map((entry, i) => (
                <div key={i} className="ccLog">
                  <p>{entry}</p>
                  <small>Owner notification simulated</small>
                </div>
              ))}
            </>
          )}
        </>
      ) : (
        <form onSubmit={submit}>
          {edit === "move" && (
            <>
              <label>
                Veterinarian
                <select
                  aria-label="Veterinarian"
                  value={vet}
                  onChange={(e) => {
                    pickVet(Number(e.target.value));
                    pickTime("");
                    warn("");
                  }}
                >
                  {vets.map((x, i) => (
                    <option
                      key={i}
                      value={i}
                      disabled={v.mode === "Video" && !x.video}
                    >
                      {x.name}
                      {!x.video ? " · In person only" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                New date
                <select
                  aria-label="New date"
                  value={day}
                  onChange={(e) => {
                    pickDay(Number(e.target.value));
                    pickTime("");
                    warn("");
                  }}
                >
                  {days.map((d, i) => (
                    <option key={i} value={i}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </label>
              {choices.length ? (
                <label>
                  Available time (WAT)
                  <select
                    aria-label="Available time (WAT)"
                    value={time}
                    onChange={(e) => {
                      pickTime(e.target.value);
                      warn("");
                    }}
                  >
                    <option value="">Choose a time</option>
                    {choices.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              ) : (
                <p role="status">
                  No available times. Choose another date or vet.
                </p>
              )}
              {vet !== v.vet && (
                <label className="ccConsent" key={vet}>
                  <input type="checkbox" name="consent" />
                  The owner agreed to this veterinarian change.
                </label>
              )}
            </>
          )}
          <label>
            Reason for change
            <input
              name="reason"
              placeholder="Use a sample reason"
              maxLength={120}
            />
          </label>
          <p>
            {edit === "cancel"
              ? "This releases the slot and flags a full refund for review under the sample policy."
              : "The original appointment stays booked until you save. No fee applies in this preview."}
          </p>
          <small>
            Owner notifications are simulated. No messages or payments will be
            sent.
          </small>
          {error && <p role="alert">{error}</p>}
          <Button
            type="submit"
            variant={edit === "cancel" ? "danger" : "primary"}
            disabled={edit === "move" && !time}
          >
            {edit === "cancel" ? "Confirm cancellation" : "Save changes"}
          </Button>
          <Button variant="quiet" onClick={() => navigate("view")}>
            Keep original appointment
          </Button>
        </form>
      )}
    </>
  );
}

export default function Calendar() {
  const [list, update] = useState(visits),
    [day, pick] = useState(0),
    [vet, filter] = useState(-1),
    [agenda, show] = useState(false);
  const [role, setRole] = useState<Role>("Manager"),
    [notice, tell] = useState(""),
    [selected, select] = useState<Visit>();
  const [include, showCancelled] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const owned = list.filter((v) => v.clinic === clinic);
  const appointments = owned
    .filter((v) => v.day === day && (vet === -1 || v.vet === vet))
    .sort((a, b) => a.time.localeCompare(b.time));
  const active = appointments.filter((v) => !v.cancelled);
  const cancelled = appointments.filter((v) => v.cancelled);
  const indexes = vets.map((_, i) => i).filter((i) => vet === -1 || i === vet);
  function open(v: Visit) {
    select(v);
    tell("");
    modal.current?.showModal();
  }
  function close() {
    modal.current?.close();
  }
  function save(next: Visit) {
    update(list.map((v) => (v === selected ? next : v)));
    pick(next.day);
    if (vet !== -1) filter(next.vet);
    showCancelled(next.cancelled);
    tell(
      next.pet +
        (next.cancelled
          ? " · Appointment cancelled. Refund review simulated."
          : " moved to " + describe(next) + ".") +
        " Owner notification simulated.",
    );
    close();
  }
  function row(v: Visit) {
    return (
      <button key={v.id} className="ccRow" onClick={() => open(v)}>
        <strong>{v.time}</strong>
        <Pet v={v} />
        <span>{vets[v.vet]!.name}</span>
        <span>{v.cancelled ? "Cancelled" : "Confirmed"}</span>
        <Icon name="next" />
      </button>
    );
  }
  return (
    <div className="grove cc" style={theme}>
      <Sidebar title="Clinic management">
        <nav aria-label="Clinic management">
          <button aria-pressed={!agenda} onClick={() => show(false)}>
            <Icon name="calendar" />
            Day
          </button>
          <button aria-pressed={agenda} onClick={() => show(true)}>
            <Icon name="records" />
            Agenda
          </button>
        </nav>
        <div className="ccIdentity">
          <Icon name="clinic" />
          <div>
            {clinic}
            <small>Lekki, Lagos</small>
          </div>
        </div>
      </Sidebar>
      <div className="ccWidth">
        <div className="ccTools ccBetween">
          <small>Clinic preview · Fictional data · 18–24 Dec 2026</small>
          <div>
            <select
              aria-label="Preview role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value as Role);
                tell("");
              }}
            >
              <option>Manager</option>
              <option>View only</option>
            </select>
            <button
              onClick={() => {
                pick(0);
                filter(-1);
                show(false);
                showCancelled(false);
                update(visits);
                setRole("Manager");
                tell("Sample week restored.");
              }}
            >
              <Icon name="reset" />
              Reset preview
            </button>
          </div>
        </div>
        <div className="ccHeading ccBetween">
          <div>
            <h1>Appointment calendar</h1>
            <p>December 2026 · West Africa Time</p>
          </div>
        </div>
        <div className="ccDays" role="group" aria-label="Preview week">
          {days.map((d, i) => {
            const count = owned.filter(
              (v) => v.day === i && !v.cancelled && (vet < 0 || vet === v.vet),
            ).length;
            return (
              <button
                key={i}
                aria-label={
                  d.label +
                  ", " +
                  (i === 2
                    ? "Closed"
                    : count + (count === 1 ? " visit" : " visits"))
                }
                aria-pressed={i === day}
                onClick={() => {
                  pick(i);
                  showCancelled(false);
                  tell("");
                }}
              >
                <span>{d.weekday}</span>
                <strong>{d.number}</strong>
                <small>
                  {i === 2
                    ? "Closed"
                    : count + " " + (count === 1 ? "visit" : "visits")}
                </small>
              </button>
            );
          })}
        </div>
        {notice && (
          <div className="ccNotice ccBetween" role="status">
            {notice}
            <button aria-label="Dismiss update" onClick={() => tell("")}>
              <Icon name="close" />
            </button>
          </div>
        )}
        <div className="ccFilters ccBetween">
          <h2>
            {days[day]!.label} <small>{active.length} confirmed</small>
          </h2>
          <div>
            {cancelled.length > 0 && (
              <button
                aria-expanded={include}
                onClick={() => showCancelled(!include)}
              >
                {include
                  ? "Hide cancelled"
                  : "Cancelled (" + cancelled.length + ")"}
              </button>
            )}
            <select
              aria-label="Filter by veterinarian"
              value={vet}
              onChange={(e) => {
                filter(Number(e.target.value));
                tell("");
              }}
            >
              <option value={-1}>All veterinarians</option>
              {vets.map((v, i) => (
                <option key={i} value={i}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {include && cancelled.length > 0 && (
          <section className="ccPanel" aria-label="Cancelled appointments">
            {cancelled.map(row)}
          </section>
        )}
        {day === 2 || !active.length ? (
          <section className="ccEmpty ccPanel">
            <Icon name="clinic" />
            <h2>
              {day === 2 ? "Closed on Sundays" : "No appointments scheduled"}
            </h2>
            <p>Choose another day or veterinarian to see visits.</p>
            <Button
              variant="secondary"
              onClick={() => {
                pick(0);
                filter(-1);
              }}
            >
              Show Friday’s visits
            </Button>
          </section>
        ) : (
          <>
            {!agenda && (
              <section
                aria-label="Daily schedule"
                className="ccGrid ccPanel"
                style={{
                  gridTemplateColumns:
                    "86px repeat(" + indexes.length + ",minmax(0,1fr))",
                }}
              >
                <strong className="ccTime">WAT</strong>
                {indexes.map((i) => (
                  <Vet key={i} index={i} />
                ))}
                {times
                  .filter((t) => day !== 1 || t < "13:00")
                  .map((time) => (
                    <div className="ccLine" key={time}>
                      <span className="ccTime">{time}</span>
                      {indexes.map((i) => {
                        const visit = active.find(
                          (v) => v.time === time && v.vet === i,
                        );
                        const reason = blocked({ time, day, vet: i });
                        return (
                          <div key={i} className="ccCell">
                            {visit ? (
                              <button
                                className="ccVisit"
                                data-video={visit.mode === "Video"}
                                aria-label={
                                  time +
                                  " " +
                                  visit.pet +
                                  ", " +
                                  visit.mode +
                                  ", " +
                                  vets[i]!.name
                                }
                                onClick={() => open(visit)}
                              >
                                <Pet v={visit} />
                                <Icon name="next" />
                              </button>
                            ) : reason ? (
                              <small className="ccBreak">{reason}</small>
                            ) : (
                              <small>Available</small>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
              </section>
            )}
            <section
              aria-label="Appointment list"
              className={"ccPanel " + (agenda ? "" : "ccCompact")}
            >
              {active.map(row)}
            </section>
          </>
        )}
        <p className="ccFoot">
          Sample week · All visits are 30 minutes. Changes reset on reload.
        </p>
      </div>
      <dialog
        ref={modal}
        aria-labelledby="ccTitle"
        onClose={() => select(undefined)}
      >
        {selected && (
          <Details
            visit={selected}
            role={role}
            list={list}
            save={save}
            close={close}
          />
        )}
      </dialog>
    </div>
  );
}
