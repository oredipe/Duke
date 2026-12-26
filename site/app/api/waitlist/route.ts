import { register } from "../../../register";

export async function POST(request: Request) {
  if (
    process.env.PENDOYA_WAITLIST !== "1" ||
    process.env.VERCEL_ENV !== "production" ||
    process.env.PENDOYA_PUBLISH !== "1"
  )
    return new Response(null, { status: 503 });
  return register(request, {
    SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
    WAITLIST_TOKEN: process.env.WAITLIST_TOKEN,
  });
}
