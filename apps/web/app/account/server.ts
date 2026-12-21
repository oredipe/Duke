import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { devProject, webOrigin } from "@duke/domain";
export async function server() {
  const key = process.env.PENDOYA_DEV_KEY;
  if (
    process.env.NODE_ENV !== "development" ||
    !key?.startsWith("sb_publishable_")
  )
    throw Error("Development configuration unavailable");
  const jar = await cookies();
  return createServerClient(devProject, key, {
    cookieOptions: {
      name: "pendoya-dev",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (items) => {
        for (const item of items)
          jar.set(item.name, item.value, {
            ...item.options,
            httpOnly: true,
            sameSite: "lax",
            path: "/",
          });
      },
    },
  });
}
export function local(req: Request) {
  return (
    process.env.NODE_ENV === "development" &&
    req.headers.get("host") === new URL(webOrigin).host
  );
}
