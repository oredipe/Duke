import { isStaging } from "../../staging.mjs";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Pendoya | A better life together",
  description:
    "Explore Pendoya’s plans for pet communities, everyday supplies and veterinary visits.",
  robots: { index: false, follow: false },
};

export default async function Page() {
  if (process.env.NODE_ENV === "development" || isStaging()) {
    const { default: Website } = await import("./Website");
    return <Website />;
  }
  notFound();
}
