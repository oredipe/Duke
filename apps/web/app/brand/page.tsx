import { notFound } from "next/navigation";
import Studio from "./Studio";
import "./studio.css";

export const metadata = {
  title: "Pendoya · Brand directions",
  robots: { index: false, follow: false },
};

export default function BrandPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Studio />;
}
