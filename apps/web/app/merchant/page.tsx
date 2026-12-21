import { isStaging } from "../../staging.mjs";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Merchant workspace · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; linked?: string; shop?: string }>;
}) {
  if (process.env.NODE_ENV === "development" || isStaging()) {
    const { default: Merchant } = await import("./Merchant");
    const params = await searchParams;
    return (
      <Merchant
        initialDeliveries={params.view === "deliveries"}
        initialReviews={params.view === "reviews"}
        nest={params.view === "reviews" && params.shop === "nest"}
        linked={params.linked === "1"}
      />
    );
  }
  notFound();
}
