"use client";
import { Sidebar } from "../../ui/Sidebar";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { Button, Icon, theme } from "../../ui/Grove";
import { clinic, times, vets, blocked } from "../clinic/schedule";
import {
  today,
  update,
  sharedRecord,
  ownerCopy,
  free,
  type Encounter,
  type Action,
} from "./encounter";
import milo from "../../../mobile/consumer/jump.jpg";
import nala from "../../../mobile/consumer/explore/1.jpg";
import simba from "../../../mobile/consumer/explore/8.jpg";
import ruby from "../../../mobile/consumer/explore/6.jpg";
import "./vet.css";

const profiles: Record<
  number,
  { photo: typeof milo; reason: string; age: string }
> = {
  101: { photo: milo, reason: "Annual check-up", age: "3 years" },
  104: { photo: nala, reason: "Routine follow-up", age: "2 years" },
  108: { photo: simba, reason: "Visit review", age: "5 years" },
  110: { photo: ruby, reason: "First visit", age: "9 months" },
};
const prompts = {
  sign: [
    "Sign note",
    "Signing locks the original note. You can append corrections later. Only the owner summary can be released.",
  ],
  release: [
    "Release summary",
    "Only the text below will be visible to the sample owner. You cannot edit it after release.",
  ],
  append: ["Add correction", "The original note will stay unchanged."],
  complete: [
    "Complete visit",
    "Keep the outcome private. You can still release a separate owner summary after completion.",
  ],
  absence: [
    "Mark no-show",
    "This closes the appointment without starting a consultation.",
  ],
  video: [
    "Video waiting room",
    "Simulation only. No call, recording, microphone or camera is active.",
  ],
  revoke: [
    "Revoke access",
    "Simulate the owner withdrawing consent. The shared record will be hidden for this session.",
  ],
} as const;
type Prompt = keyof typeof prompts;
function Photo({ v, size = 48 }: { v: Encounter; size?: number }) {
  return (
    <Image
      alt=""
      unoptimized
      width={size}
      height={size}
      src={profiles[v.id]!.photo}
    />
  );
}
function Availability() {
  const [off, set] = useState<string[]>([]),
    [message, tell] = useState("");
  return (
    <section className="vtCard vtSpace">
      <h2>Friday availability</h2>
      <p>
        Choose a free 30-minute slot to block it or reopen a blocked time.
        Clinic breaks and bookings stay protected.
      </p>
      <div className="vtSlots">
        {times.map((time) => {
          const reason = blocked({ time, vet: 0, day: 0 });
          const held = off.includes(time);
          return (
            <button
              key={time}
              disabled={!!reason}
              aria-pressed={held}
              onClick={() => {
                if (!free(time)) {
                  tell(
                    time +
                      " is booked. A conflict notice to the clinic manager was simulated. The visit stays scheduled.",
                  );
                  return;
                }
                set(held ? off.filter((t) => t !== time) : [...off, time]);
                tell(
                  time + (held ? " reopened." : " blocked for this preview."),
                );
              }}
            >
              <strong>{time}</strong>
              {reason ||
                (!free(time) ? "Booked" : held ? "Blocked" : "Available")}
            </button>
          );
        })}
      </div>
      {message && (
        <p className="vtHint" role="status">
          {message}
        </p>
      )}
    </section>
  );
}

function VisitPanel({
  v,
  save,
}: {
  v: Encounter;
  save: (value: Encounter) => void;
}) {
  const [prompt, ask] = useState<Prompt>("sign"),
    [error, warn] = useState(""),
    [notice, tell] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const profile = profiles[v.id]!,
    record = sharedRecord(v),
    released = ownerCopy(v);
  function open(kind: Prompt) {
    warn("");
    tell("");
    ask(kind);
    dialog.current?.querySelector("form")?.reset();
    dialog.current?.showModal();
  }
  function dispatch(a: Action, message = "") {
    const result = update(v, a);
    if ("error" in result) {
      warn(result.error);
      return;
    }
    save(result.value);
    tell(message);
    warn("");
    dialog.current?.close();
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("entry") ?? "");
    switch (prompt) {
      case "sign":
        dispatch({ kind: "sign" }, "Private note signed and locked.");
        break;
      case "release":
        dispatch(
          { kind: "release" },
          "Owner summary released in this preview.",
        );
        break;
      case "video":
        dispatch({ kind: "start" }, "Simulated video visit started.");
        break;
      case "revoke":
        dispatch({ kind: "revoke" }, "Access withdrawn.");
        break;
      case "append":
        dispatch({ kind: "append", text }, "Correction appended.");
        break;
      case "complete":
        dispatch({ kind: "complete", text }, "Visit completed.");
        break;
      case "absence":
        dispatch({ kind: "absence", text }, "No-show recorded.");
        break;
    }
  }
  return (
    <section className="vtCard vtPanel" aria-label={v.pet + " visit"}>
      <div className="vtHero">
        <Photo v={v} size={90} />
        <div>
          <span className="vtMeta">
            {v.time} WAT · {v.mode} · 30 min
          </span>
          <h2>{v.pet}</h2>
          <p>
            {v.species} · {profile.age}
          </p>
        </div>
        <span className="vtTag">{v.state}</span>
      </div>
      <div className="vtSpace">
        <div className="vtFacts">
          <div>
            <small>Pet owner</small>
            <strong>{v.owner}</strong>
          </div>
          <div>
            <small>Visit reason</small>
            <strong>{profile.reason}</strong>
          </div>
          <div>
            <small>Appointment</small>
            <strong>CC-{v.id}</strong>
          </div>
        </div>
        {notice && (
          <p role="status" className="vtHint">
            {notice}
          </p>
        )}
        {v.state !== "No-show" && (
          <div className="vtRecord">
            <h3>
              <Icon name={record ? "check" : "lock"} />
              {record ? "Shared by owner" : "No shared records"}
            </h3>
            {record ? (
              <>
                <p>{record}</p>
                <Button variant="quiet" onClick={() => open("revoke")}>
                  Simulate consent withdrawal
                </Button>
              </>
            ) : (
              <p>Only records shared for this visit are available.</p>
            )}
          </div>
        )}
        {v.state === "Confirmed" ? (
          <div className="vtActions">
            <Button
              onClick={() =>
                v.mode === "Video"
                  ? open("video")
                  : dispatch({ kind: "start" }, "In-person visit started.")
              }
            >
              {v.mode === "Video" ? "Open video visit" : "Start consultation"}
            </Button>
            <Button variant="quiet" onClick={() => open("absence")}>
              Mark no-show
            </Button>
          </div>
        ) : (
          <>
            {v.outcome && (
              <div>
                <h3>
                  {v.state === "No-show" ? "No-show reason" : "Visit outcome"}
                </h3>
                <p>{v.outcome}</p>
              </div>
            )}
            {v.state !== "No-show" && (
              <>
                <div className="vtSection">
                  <h3>
                    <Icon name="lock" />
                    Private clinical note
                  </h3>
                  {v.signed ? (
                    <>
                      <small>Signed by {vets[0]!.name} · Locked</small>
                      <p>{v.note}</p>
                      {v.corrections.map((note, i) => (
                        <div className="vtHint" key={i}>
                          <strong>Correction {i + 1}</strong>
                          <p>{note}</p>
                        </div>
                      ))}
                      <Button
                        variant="secondary"
                        onClick={() => open("append")}
                      >
                        Add correction
                      </Button>
                    </>
                  ) : (
                    <>
                      <label>
                        Visit notes
                        <textarea
                          rows={4}
                          maxLength={1500}
                          placeholder="Use fictional details only"
                          value={v.note}
                          onChange={(e) =>
                            dispatch({ kind: "note", text: e.target.value })
                          }
                        />
                      </label>
                      <small>
                        Private draft · Kept in this tab until reload.
                      </small>
                      <Button
                        disabled={!v.note.trim()}
                        onClick={() => open("sign")}
                      >
                        Sign note
                      </Button>
                    </>
                  )}
                </div>
                <div className="vtSection">
                  <h3>Owner summary</h3>
                  {released ? (
                    <>
                      <small>Released · Sample owner view</small>
                      <p>{released.summary}</p>
                      {released.followUp && (
                        <p>Follow-up · {released.followUp}</p>
                      )}
                    </>
                  ) : (
                    <>
                      <label>
                        Summary for {v.owner}
                        <textarea
                          rows={3}
                          value={v.summary}
                          placeholder="What should the owner know?"
                          maxLength={800}
                          onChange={(e) =>
                            dispatch({ kind: "summary", text: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Follow-up (optional)
                        <input
                          value={v.followUp}
                          maxLength={150}
                          onChange={(e) =>
                            dispatch({ kind: "followUp", text: e.target.value })
                          }
                        />
                      </label>
                      <small>
                        {v.signed
                          ? "Only the summary and follow-up will be shared."
                          : "Sign your private note before releasing a summary."}
                      </small>
                      <Button
                        variant="secondary"
                        disabled={!v.signed || !v.summary.trim()}
                        onClick={() => open("release")}
                      >
                        Review summary
                      </Button>
                    </>
                  )}
                </div>
                {v.state === "In progress" && (
                  <Button disabled={!v.signed} onClick={() => open("complete")}>
                    Complete visit
                  </Button>
                )}
              </>
            )}
          </>
        )}
      </div>
      <dialog ref={dialog} aria-labelledby="vtPrompt">
        <form key={prompt} onSubmit={submit} onInput={() => warn("")}>
          <h2 id="vtPrompt">{prompts[prompt][0]}</h2>
          <strong>
            {v.pet} · {v.time} WAT
          </strong>
          <p>{prompts[prompt][1]}</p>
          {prompt === "sign" && <p className="vtHint">{v.note}</p>}
          {prompt === "release" && (
            <div className="vtHint">
              <p>{v.summary}</p>
              {v.followUp && <p>Follow-up · {v.followUp}</p>}
            </div>
          )}
          {["complete", "absence", "append"].includes(prompt) && (
            <label>
              {prompt === "complete"
                ? "Visit outcome"
                : prompt === "absence"
                  ? "No-show reason"
                  : "Correction"}
              <textarea rows={3} name="entry" maxLength={500} />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <Button type="submit">
            {
              {
                video: "Start simulated visit",
                sign: "Sign and lock note",
                release: "Release to owner",
                complete: "Confirm completion",
                absence: "Confirm no-show",
                append: "Append correction",
                revoke: "Withdraw access",
              }[prompt]
            }
          </Button>
          <Button variant="quiet" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
        </form>
      </dialog>
    </section>
  );
}

export default function Workspace() {
  const [list, set] = useState(today),
    [id, select] = useState(today[0]!.id),
    [schedule, show] = useState(false),
    [version, reset] = useState(0);
  const current = list.find((v) => v.id === id)!;
  return (
    <div className="grove vt" style={theme}>
      <Sidebar title="Veterinarian">
        <nav aria-label="Veterinarian">
          <button aria-pressed={!schedule} onClick={() => show(false)}>
            <Icon name="calendar" />
            Appointments
          </button>
          <button aria-pressed={schedule} onClick={() => show(true)}>
            <Icon name="check" />
            Availability
          </button>
        </nav>
        <div className="vtIdentity">
          <span>AB</span>
          <div>
            {vets[0]!.name}
            <small>{clinic}</small>
          </div>
        </div>
      </Sidebar>
      <div className="vtWidth">
        <div className="vtTools vtBetween">
          <small>Vet preview · Fictional data only</small>
          <Button
            variant="quiet"
            onClick={() => {
              set(today);
              select(today[0]!.id);
              show(false);
              reset(version + 1);
            }}
          >
            <Icon name="reset" />
            Reset preview
          </Button>
        </div>
        <div className="vtTitle vtBetween">
          <div>
            <h1>{schedule ? "Availability" : "Today’s visits"}</h1>
            <p>Friday, 18 December 2026 · Lagos (WAT)</p>
          </div>
        </div>
        <div key={version}>
          <div hidden={!schedule}>
            <Availability />
          </div>
          <div hidden={schedule}>
            <div className="vtColumns">
              <nav
                aria-label="Assigned appointments"
                className="vtCard vtQueue"
              >
                <div className="vtBetween">
                  <h2>My schedule</h2>
                  <small>{list.length} visits</small>
                </div>
                <div className="vtList">
                  {list.map((v) => (
                    <button
                      key={v.id}
                      aria-current={v === current ? "true" : undefined}
                      onClick={() => select(v.id)}
                    >
                      <Photo v={v} />
                      <span>
                        <strong>{v.pet}</strong>
                        <small>
                          {v.time} · {v.mode}
                        </small>
                      </span>
                      {v.state === "Confirmed" ? (
                        <Icon name="next" />
                      ) : (
                        <span className="vtState">{v.state}</span>
                      )}
                    </button>
                  ))}
                </div>
              </nav>
              <VisitPanel
                key={id}
                v={current}
                save={(value) =>
                  set(list.map((v) => (v.id === value.id ? value : v)))
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
