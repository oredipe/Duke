import { isStaging } from "../../staging.mjs";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Veterinarian workspace · Pendoya",
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV === "development" || isStaging()) {
    const { default: Workspace } = await import("./Workspace");
    return <Workspace />;
  }
  notFound();
}
