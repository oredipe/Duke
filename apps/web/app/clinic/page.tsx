import { notFound } from "next/navigation";
export const metadata = {
  title: "Clinic calendar · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV === "development") {
    const { default: Calendar } = await import("./Calendar");
    return <Calendar />;
  }
  notFound();
}
