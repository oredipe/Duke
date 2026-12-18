import { notFound } from "next/navigation";
import Gallery from "./Gallery";
export const metadata = {
  title: "Grove · Pendoya design system",
  robots: { index: false, follow: false },
};
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Gallery />;
}
