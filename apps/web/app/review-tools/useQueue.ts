import { useState, useEffect } from "react";
import {
  applyReview,
  channel,
  mobileOrigin,
  scoped,
  fixtures,
  type Command,
  type Portal,
  type ReviewRow,
} from "../../../mobile/consumer/marketplace/portals";
export function useQueue(portal: Portal, linked: boolean, allowed: boolean) {
  const [rows, set] = useState<ReviewRow[]>(() =>
    linked ? [] : scoped(fixtures(), portal),
  );
  const [status, notify] = useState("");
  const [connected, connect] = useState(false);
  const [pending, wait] = useState<Command>();
  useEffect(() => {
    if (!linked) return;
    const source = window.opener;
    function receive(e: MessageEvent) {
      if (
        !source ||
        e.origin !== mobileOrigin ||
        e.source !== source ||
        e.data?.channel !== channel ||
        e.data.portal !== portal ||
        !Array.isArray(e.data.rows)
      )
        return;
      const next: ReviewRow[] = scoped(e.data.rows, portal);
      connect(true);
      set(next);
      if (pending) {
        const row = next.find((r) => r.uid === pending.uid);
        const success =
          pending.type === "reply"
            ? row?.reply === pending.text
            : row?.decision === pending.type;
        notify(
          success
            ? message(pending)
            : "This review changed. Check its latest status.",
        );
        wait(undefined);
      }
    }
    window.addEventListener("message", receive);
    source?.postMessage({ channel, portal }, mobileOrigin);
    const check = setInterval(() => {
      if (!source || source.closed) connect(false);
    }, 1000);
    return () => {
      window.removeEventListener("message", receive);
      clearInterval(check);
    };
  }, [linked, portal, pending]);
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => {
      wait(undefined);
      connect(false);
      notify(
        "No confirmation received. Reopen this portal from the buyer preview.",
      );
    }, 4500);
    return () => clearTimeout(t);
  }, [pending]);
  function send(cmd: Command) {
    const row = rows.find((r) => r.uid === cmd.uid);
    if (!allowed || !row || pending) return;
    const next = applyReview(row, portal, cmd, new Date().toISOString());
    if (next === row)
      return notify(
        "That action is unavailable. Check the review and try again.",
      );
    if (linked) {
      if (!connected || !window.opener || window.opener.closed)
        return connect(false);
      wait(cmd);
      notify("Saving…");
      window.opener.postMessage(
        { channel, portal, command: cmd },
        mobileOrigin,
      );
    } else {
      set(rows.map((r) => (r.uid === cmd.uid ? next : r)));
      notify(message(cmd));
    }
  }
  return { rows, send, status, pending, connected };
}
function message(cmd: Command) {
  return cmd.type === "reply"
    ? "Reply posted in the preview."
    : cmd.type === "Hide"
      ? "Review hidden. Decision recorded."
      : "Review kept visible. Decision recorded.";
}
