import Notice, { operator } from "../Notice";
export const metadata = {
  title: "Website terms | Pendoya",
  alternates: { canonical: "/terms" },
};
export default function Page() {
  return (
    <Notice title="Website terms">
      <h2>Before launch</h2>
      <p>
        {operator} operates this website. It describes planned features.
        Availability, pricing and launch dates may change. The website does not
        take orders, payments or appointments.
      </p>
      <h2>Pet care</h2>
      <p>
        Screening information cannot diagnose your pet or replace veterinary
        advice. For urgent concerns, contact a veterinarian immediately. This
        website does not provide emergency assistance.
      </p>
      <h2>Respectful use</h2>
      <p>
        Please do not submit anyone else’s personal information, disrupt the
        website or misrepresent your relationship with Pendoya. These terms do
        not limit rights you have under applicable law.
      </p>
    </Notice>
  );
}
