import Link from "next/link";
import { isStaging } from "../staging.mjs";
import { StagingHome } from "./StagingHome";
export const metadata = isStaging()
  ? { title: "Pendoya · Staging", robots: { index: false, follow: false } }
  : {};

export default function Home() {
  if (isStaging()) return <StagingHome />;
  return (
    <>
      <h1>Welcome to Pendoya</h1>
      {process.env.NODE_ENV === "development" && (
        <>
          <p>Web development preview</p>
          <p>
            <Link href="/identity">Preview workspace sign-in</Link>
          </p>
          <p>
            <Link href="/system">Explore Grove components</Link>
          </p>
          <p>
            <Link href="/brand">Compare brand directions</Link>
          </p>
          <p>
            <Link href="/merchant">Preview merchant orders</Link>
          </p>
          <p>
            <Link href="/clinic">Preview clinic calendar</Link>
          </p>
          <p>
            <Link href="/vet">Preview veterinarian workspace</Link>
          </p>
          <p>
            <Link href="/admin">Preview super admin dashboard</Link>
          </p>
          <p>
            <Link href="/website">Preview public website</Link>
          </p>
          <Link href="/preview">View sample pet</Link>
        </>
      )}
    </>
  );
}
