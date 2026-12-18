import { notFound } from "next/navigation";
export const metadata = {
  title: "Super admin dashboard · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV === "development") {
    const { default: Dashboard } = await import("./Dashboard");
    return <Dashboard />;
  }
  notFound();
}
