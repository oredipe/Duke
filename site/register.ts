type Env = {
  SUPABASE_PUBLISHABLE_KEY?: string;
  WAITLIST_TOKEN?: string;
};
const production = "https://pnlygfojffolgbbdmrpf.supabase.co";
export async function register(
  request: Request,
  env: Env,
  send: typeof fetch = fetch,
) {
  const response = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "POST") return response(405);
  const url = new URL(request.url);
  if (
    url.origin !== "https://pendoya.com" ||
    request.headers.get("Origin") !== url.origin
  )
    return response(403);
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json")
    return response(415);
  if (Number(request.headers.get("Content-Length")) > 2048 || !request.body)
    return response(413);
  const reader = request.body.getReader();
  const bytes = new Uint8Array(2048);
  let size = 0;
  let data;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > bytes.length) {
        void reader.cancel().catch(() => {});
        return response(413);
      }
      bytes.set(value, size);
      size += value.length;
    }
    data = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size)),
    );
  } catch {
    return response(400);
  }
  if (
    !data ||
    typeof data.email !== "string" ||
    data.consent !== true ||
    data.website !== "" ||
    !["Pet lover", "Pet store", "Veterinary clinic"].includes(data.audience)
  )
    return response(400);
  const email = data.email.trim().toLowerCase();
  if (
    email.length > 254 ||
    !/^[a-z0-9_+'-]+(?:\.[a-z0-9_+'-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(
      email,
    )
  )
    return response(400);
  const key = env.SUPABASE_PUBLISHABLE_KEY,
    token = env.WAITLIST_TOKEN;
  if (!key?.startsWith("sb_publishable_") || !token || token.length < 40)
    return response(503);
  try {
    const result = await send(production + "/rest/v1/rpc/pendoya_signup", {
      method: "POST",
      headers: { apikey: key, "content-type": "application/json" },
      body: JSON.stringify({
        address: email,
        interest: data.audience,
        permission: true,
        credential: token,
      }),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    return response(result.ok ? 204 : 503);
  } catch {
    return response(503);
  }
}
