import Image from "next/image";
import { Icon, Logo, theme } from "../ui/Grove";
import dog from "./brand/assets/jump.webp";
import "./staging.css";

const destinations = [
  ["/merchant", "Store", "Merchant portal", "Orders, inventory and dispatch"],
  ["/clinic", "Clinic", "Clinic portal", "Appointments and scheduling"],
  ["/vet", "Vet", "Veterinarian workspace", "Consultations and availability"],
  ["/admin", "Admin", "Super admin", "Verification, reviews and deliveries"],
  ["/website", "Website", "Public website", "Explore Pendoya’s homepage"],
  [
    "/identity",
    "Account",
    "Workspace sign-in",
    "Try a fictional staff account",
  ],
] as const;
const icons = {
  Store: "store",
  Clinic: "clinic",
  Vet: "records",
  Admin: "lock",
  Website: "link",
  Account: "person",
} as const;
export function StagingHome() {
  return (
    <div className="grove staging" style={theme}>
      <header>
        <Logo />
        <span>Staging</span>
      </header>
      <section>
        <div>
          <h1>Try Pendoya</h1>
          <p>
            Explore the app as Lola, or start with the walkthrough. Use
            fictional details only. Changes reset on reload.
          </p>
          <a className="launch" href="/consumer?preview=home">
            Open mobile app <Icon name="next" />
          </a>
          <div className="shortcuts">
            <a href="/account?preview=pets">My pets</a>
            <a href="/consumer">Walkthrough</a>
          </div>
        </div>
        <Image
          src={dog}
          alt=""
          priority
          sizes="(max-width:600px) 100vw, 420px"
        />
      </section>
      <h2>More previews</h2>
      <nav aria-label="Other previews">
        {destinations.map(([href, key, title, detail]) => (
          <a key={href} href={href}>
            <span>
              <Icon name={icons[key]} />
            </span>
            <div>
              {title}
              <small>{detail}</small>
            </div>
            <Icon name="next" />
          </a>
        ))}
      </nav>
    </div>
  );
}
