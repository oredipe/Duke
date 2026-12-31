import { isStaging } from "../../staging.mjs";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Super admin dashboard · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; linked?: string }>;
}) {
  if (process.env.NODE_ENV === "development" || isStaging()) {
    const { default: Dashboard } = await import("./Dashboard");
    const params = await searchParams;
    return (
      <Dashboard
        initialModeration={params.view === "moderation"}
        initialLogistics={params.view === "logistics"}
        initialReviews={params.view === "reviews"}
        linked={params.linked === "1"}
      />
    );
  }
  notFound();
}
