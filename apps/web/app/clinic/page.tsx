import { isStaging } from "../../staging.mjs";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Clinic calendar · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV === "development" || isStaging()) {
    const { default: Calendar } = await import("./Calendar");
    return <Calendar />;
  }
  notFound();
}
