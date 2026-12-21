import { notFound } from "next/navigation";
import Access from "./Access";
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Access />;
}
