import Notice, { operator } from "../Notice";
export const metadata = {
  title: "Website privacy notice | Pendoya",
  alternates: { canonical: "/privacy" },
};
export default function Page() {
  return (
    <Notice title="Website privacy notice">
      <h2>Who handles your information</h2>
      <p>
        {operator} operates this website. You can explore Pendoya without
        creating an account. We are not collecting waitlist entries or
        applications.
      </p>
      <h2>Browsing and email</h2>
      <p>
        Vercel hosts the website and processes technical details such as IP
        addresses and browser information to serve pages and protect the site.
        Cloudflare manages our DNS and forwards email to Google. These providers
        may process information outside Nigeria.
      </p>
      <p>
        If you contact us, we use your email address and message to answer your
        enquiry. Please leave out medical records and information about
        patients. We keep correspondence only as long as needed to respond and
        meet legal obligations.
      </p>
      <h2>Your choices</h2>
      <p>
        Contact us to ask about your data, access it, correct it, request
        deletion or object to processing. You may also contact the{" "}
        <a href="https://ndpc.gov.ng/">Nigeria Data Protection Commission</a>.
      </p>
    </Notice>
  );
}
