import { useState } from "react";
import { Button } from "../../ui/Grove";
import {
  cases,
  moderate,
  permissions,
  type Action,
  type Case,
} from "./moderation";
import type { Role } from "./verification";
import type { Audit } from "./logistics";
import "./moderation.css";

function Decision({
  item,
  role,
  apply,
}: {
  item: Case;
  role: Role;
  apply: (action: Action, reason: string) => void;
}) {
  const [reason, write] = useState("");
  const [choice, choose] = useState<Action>();
  const options = permissions(item, role);
  if (!options.length)
    return (
      <p>
        {role === "View only"
          ? "View only. Decisions are disabled."
          : item.stage === "Appeal" || item.stage === "Escalated"
            ? "Only a super admin can resolve this case."
            : "This case is closed."}
      </p>
    );
  return (
    <>
      <h2>Review decision</h2>
      <div className="adFlow">
        {options.map((action) => (
          <Button
            key={action}
            variant={choice === action ? "primary" : "secondary"}
            aria-pressed={choice === action}
            onClick={() => choose(action)}
          >
            {action}
          </Button>
        ))}
      </div>
      {choice && (
        <>
          <label>
            Decision reason
            <textarea
              value={reason}
              rows={3}
              maxLength={500}
              placeholder="Describe the rule and evidence. Omit private details."
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <small>10–500 characters · Recorded in the preview audit log</small>
          <Button
            disabled={reason.trim().length < 10}
            onClick={() => apply(choice, reason)}
          >
            Confirm · {choice}
          </Button>
        </>
      )}
    </>
  );
}
export function ModerationDesk({
  role,
  record,
}: {
  role: Role;
  record: (e: Audit) => void;
}) {
  const [list, update] = useState(cases),
    [id, select] = useState(cases[0]!.id),
    [filter, show] = useState("Open"),
    [message, tell] = useState("");
  const visible = list.filter(
    (i) =>
      filter === "All" ||
      (filter === "Open"
        ? ["Pending", "Escalated", "Appeal"].includes(i.stage)
        : i.stage === filter),
  );
  const item = visible.find((i) => i.id === id) ?? visible[0];
  return (
    <section>
      <div className="adTitle">
        <h1>Community moderation</h1>
        <p>
          Review sample reports and appeals. Decisions affect this queue only.
        </p>
      </div>
      {message && (
        <div className="adHint" role="status">
          {message}
        </div>
      )}
      <div className="modGrid">
        <div className="adPanel">
          <div className="adFilters adBetween">
            <h2>Cases · {visible.length}</h2>
            <select
              aria-label="Filter cases"
              value={filter}
              onChange={(e) => {
                show(e.target.value);
                tell("");
              }}
            >
              {["Open", "Pending", "Escalated", "Appeal", "All"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {visible.map((i) => (
            <button
              key={i.id}
              className="modRow"
              aria-pressed={i.id === item?.id}
              onClick={() => {
                select(i.id);
                tell("");
              }}
            >
              <small>
                {i.id} · {i.group}
              </small>
              <strong>{i.reason}</strong>
              <span>
                {i.urgent ? "Urgent · " : ""}
                {i.stage}
              </span>
            </button>
          ))}
          {!item && <p className="adEmpty">No cases match this filter.</p>}
        </div>
        {item && (
          <article className="adPanel modDetail">
            <div className="adBetween">
              <strong>
                {item.id} · {item.kind}
              </strong>
              <span className="adBadge" data-state={item.stage}>
                {item.stage}
              </span>
            </div>
            <h2>{item.reason}</h2>
            <p>{item.excerpt}</p>
            {item.urgent && (
              <div className="adHint">
                Urgent safety review. Escalate uncertain claims. Never offer a
                diagnosis.
              </div>
            )}
            {item.appeal && (
              <div className="adHint">
                <strong>Author’s appeal</strong>
                <p>{item.appeal}</p>
              </div>
            )}
            <Decision
              key={item.id + role + item.stage}
              role={role}
              item={item}
              apply={(action, reason) => {
                const result = moderate(list, role, {
                  id: item.id,
                  before: item.stage,
                  action,
                  reason,
                });
                if ("error" in result) return tell(result.error);
                update(result.list);
                record(result.entry);
                tell(
                  item.id +
                    " · " +
                    result.entry.after +
                    ". Decision saved in the preview audit log.",
                );
              }}
            />
          </article>
        )}
      </div>
    </section>
  );
}
