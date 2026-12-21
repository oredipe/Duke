import { webOrigin } from "@duke/domain";
import { server, local } from "../../account/server";
export async function GET(req: Request) {
  if (!local(req)) return new Response(null, { status: 404 });
  const code = new URL(req.url).searchParams.get("code");
  let state = "invalid";
  try {
    if (code && /^[a-zA-Z0-9_-]{10,512}$/.test(code)) {
      const { data, error } = await (
        await server()
      ).auth.exchangeCodeForSession(code);
      if (!error && data.user?.email_confirmed_at)
        state =
          "redirectType" in data && data.redirectType === "recovery"
            ? "reset"
            : "confirmed";
    }
  } catch {
    state = "invalid";
  }
  return new Response(null, {
    status: 303,
    headers: {
      location: webOrigin + "/account?state=" + state,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
