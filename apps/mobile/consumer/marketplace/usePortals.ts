import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  applyReview,
  channel,
  mobileOrigin,
  portalOrigin,
  scoped,
  type Portal,
  type ReviewRow,
} from "./portals";
export function usePortals(
  enabled: boolean,
  rows: ReviewRow[],
  update: Dispatch<SetStateAction<ReviewRow[]>>,
) {
  const windows = useRef<Partial<Record<Portal, Window>>>({});
  const [blocked, warn] = useState(false);
  useEffect(() => {
    if (
      !enabled ||
      typeof window === "undefined" ||
      window.location?.origin !== mobileOrigin
    )
      return;
    function send(portal: Portal) {
      const child = windows.current[portal];
      if (child && !child.closed)
        child.postMessage(
          { channel, portal, rows: scoped(rows, portal) },
          portalOrigin,
        );
    }
    function receive(e: MessageEvent) {
      const portal: Portal = e.data?.portal;
      if (
        e.origin !== portalOrigin ||
        e.data?.channel !== channel ||
        (portal !== "merchant" &&
          portal !== "merchant:1" &&
          portal !== "admin") ||
        !e.source ||
        e.source !== windows.current[portal]
      )
        return;
      const cmd = e.data.command;
      if (!cmd) return send(portal);
      const at = new Date().toISOString();
      update((prev) => prev.map((r) => applyReview(r, portal, cmd, at)));
    }
    window.addEventListener("message", receive);
    send("merchant");
    send("merchant:1");
    send("admin");
    return () => window.removeEventListener("message", receive);
  }, [enabled, rows, update]);
  function launch(portal: Portal) {
    const previous = windows.current[portal];
    if (previous && !previous.closed) {
      previous.focus();
      return;
    }
    const child = window.open(
      portalOrigin +
        "/" +
        (portal === "merchant:1" ? "merchant" : portal) +
        "?view=reviews&linked=1" +
        (portal === "merchant:1" ? "&shop=nest" : ""),
      "_blank",
    );
    warn(!child);
    if (child) windows.current[portal] = child;
  }
  return {
    launch,
    blocked,
    available:
      enabled &&
      typeof window !== "undefined" &&
      window.location?.origin === mobileOrigin,
  };
}
