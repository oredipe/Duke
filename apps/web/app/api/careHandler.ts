import { CareError, careStore, profile, webOrigin } from "@duke/domain";
import { local, server } from "../account/server";
const reply = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function careHandler(req: Request, departure = false) {
  if (!local(req)) return new Response(null, { status: 404 });
  const read = req.method === "GET";
  if (
    !read &&
    (req.headers.get("origin") !== webOrigin ||
      req.headers.get("content-type") !== "application/json")
  )
    return reply({ error: "Request denied." }, 403);
  try {
    const db = await server();
    if (!(await profile(db))) return reply({ error: "Sign in again." }, 401);
    const store = careStore(db);
    const body = read ? {} : await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body))
      return reply({ error: "Invalid request." }, 400);
    if (departure) {
      if (req.method !== "POST" || body.confirm !== true)
        return reply({ error: "Confirmation required." }, 422);
      return reply(await store.depart(body.password));
    }
    const [id, part, ref, extra] = new URL(req.url).pathname
      .split("/")
      .slice(3);
    if (extra === undefined) {
      if (read) {
        if (!id) return reply(await store.list());
        if (id === "shared" && part)
          return reply(
            ref ? await store.read(part, ref) : await store.inbox(part),
          );
        if (!part) return reply(await store.get(id));
        if (!ref && part === "shares") return reply(await store.file(id));
      }
      if (req.method === "POST") {
        if (!id) return reply(await store.create(body, body.request_id), 201);
        if (part === "shares" && !ref)
          return reply(
            {
              id: await store.share(id, body.assignment, body.items, body.days),
            },
            201,
          );
        if (part === "records" && !ref) {
          await store.add(id, body.kind, body.details);
          return reply({ saved: true }, 201);
        }
        if (part === "archive" && !ref)
          return reply(await store.archive(id, body.revision));
      }
      if (req.method === "DELETE" && id && part === "shares" && ref) {
        await store.revoke(id, ref);
        return reply({ revoked: true });
      }
      if (req.method === "PATCH" && id && !part)
        return reply(await store.edit(id, body.revision, body));
    }
    return reply({ error: "Unavailable." }, 404);
  } catch (e) {
    return e instanceof CareError
      ? reply({ error: e.message }, e.status)
      : reply({ error: "Service unavailable. Retry shortly." }, 503);
  }
}
