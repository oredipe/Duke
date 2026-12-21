import { isStaging } from "../../staging.mjs";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Workspace sign-in · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV === "development" || isStaging()) {
    const { default: Identity } = await import("./Identity");
    return <Identity />;
  }
  notFound();
}
