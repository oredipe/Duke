import { useEffect, useState } from "react";
type Row = { record_id: string; pet_name: string; category: string };
export function VetRecords({ clinic }: { clinic: string }) {
  const [rows, list] = useState<Row[]>([]),
    [message, say] = useState("Loading…"),
    [detail, open] = useState(""),
    [reload, refresh] = useState(0);
  const url = "/api/pets/shared/" + clinic;
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok) throw Error();
        const data: Row[] = await res.json();
        if (!controller.signal.aborted) {
          list(data);
          say(
            data.length
              ? "Select a record to view it."
              : "No records shared with this clinic yet.",
          );
        }
      } catch {
        if (!controller.signal.aborted)
          say("Couldn’t load records. Please retry.");
      }
    }
    void load();
    return () => controller.abort();
  }, [url, reload]);
  async function read(id: string) {
    open("");
    say("Checking access…");
    try {
      const res = await fetch(url + "/" + id, { cache: "no-store" });
      if (!res.ok) throw Error();
      open((await res.json()).details);
      say("Shared by the owner");
    } catch {
      say("This record is unavailable. Refresh to check current access.");
    }
  }
  return (
    <div>
      <h2>Shared health records</h2>
      <p role="status">{message}</p>
      {detail ? (
        <>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {detail}
          </p>
          <button
            onClick={() => {
              open("");
              refresh(reload + 1);
            }}
          >
            Close record
          </button>
        </>
      ) : (
        <>
          {rows.map((r) => (
            <p key={r.record_id}>
              <button
                disabled={message === "Checking access…"}
                onClick={() => read(r.record_id)}
              >
                {r.pet_name} · {r.category}
              </button>
            </p>
          ))}
          <button
            onClick={() => {
              list([]);
              say("Loading…");
              refresh(reload + 1);
            }}
          >
            Refresh
          </button>
        </>
      )}
    </div>
  );
}
