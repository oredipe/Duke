import { notFound } from "next/navigation";
export const metadata = {
  title: "Merchant workspace · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV === "development") {
    const { default: Merchant } = await import("./Merchant");
    return <Merchant />;
  }
  notFound();
}
