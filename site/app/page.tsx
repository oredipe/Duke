import Website from "../../apps/web/app/website/Website";
export const metadata = { alternates: { canonical: "/" } };
export default function Page() {
  return <Website publicSite informational />;
}
