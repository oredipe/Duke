"use client";
import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Button, Icon, Logo, theme } from "../../ui/Grove";
import { audiences, validateInterest, type Audience } from "./interest";
import garden from "../brand/assets/garden.webp";
import sofa from "../brand/assets/sofa.webp";
import jump from "../brand/assets/jump.webp";
import rope from "../../../mobile/consumer/marketplace/0.jpg";
import flowers from "../../../mobile/consumer/explore/1.jpg";
import puppy from "../../../mobile/consumer/explore/9.jpg";
import "./website.css";

const features = [
  {
    label: "Community",
    icon: "heart",
    title: "Share their happiest moments.",
    body: "Share a photo, follow favourite pets and join the conversation, even without a pet of your own.",
    photo: jump,
    alt: "A border collie leaping against a blue sky",
  },
  {
    label: "Pet scan",
    icon: "scan",
    title: "Take a closer look.",
    body: "With your consent, AI can flag visible concerns in a dog or cat photo. Screening can’t diagnose your pet.",
    photo: flowers,
    alt: "A tabby cat among flowers",
  },
  {
    label: "Store",
    icon: "store",
    title: "Little finds for everyday play.",
    body: "Shop approved pet stores and compare sizes and delivery costs before you pay.",
    photo: rope,
    alt: "A peach and white knotted tug rope",
  },
  {
    label: "Clinics",
    icon: "clinic",
    title: "Make time for care.",
    body: "Compare fees and book a video or in-person visit. You choose which reports to share.",
    photo: puppy,
    alt: "A corgi jumping outside",
  },
] as const;
const partners = [
  {
    label: "Pet store",
    icon: "store",
    action: "Preview store sign-up",
    text: "List your products, keep track of stock and manage orders from one place. We’ll ask for business registration and delivery details during verification.",
  },
  {
    label: "Veterinary clinic",
    icon: "clinic",
    action: "Preview clinic sign-up",
    text: "Manage appointments, set consultation fees and coordinate your vets’ schedules. Clinics and individual veterinarians will need verification before accepting bookings.",
  },
] as const;
const questions = [
  [
    "When can I use Pendoya?",
    "Pendoya is in development. Lagos is the proposed first city. A launch date and app downloads haven’t been announced.",
  ],
  [
    "Can I join without a pet?",
    "Yes. You’ll be able to follow pets and share posts. You’ll need a pet profile for screening or a veterinary appointment.",
  ],
  [
    "Can Pendoya diagnose my pet?",
    "No. Screening provides informational observations and does not replace a veterinarian. Pendoya is not an emergency service.",
  ],
  [
    "Who can see my pet’s information?",
    "Pet profiles will start private. Making a profile public won’t publish screening reports or clinical records. You’ll choose which reports to share with your vet.",
  ],
  [
    "How can my business join?",
    "Under For partners, open the sign-up preview for your store or clinic. Applications and document verification will open separately.",
  ],
];
function Interest({
  publicSite,
  initial,
  close,
}: {
  publicSite: boolean;
  initial: Audience;
  close: () => void;
}) {
  const [audience, set] = useState(initial),
    [error, warn] = useState(""),
    [done, finish] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    if (publicSite) {
      if (!form.reportValidity()) return;
      setBusy(true);
      try {
        const response = await fetch("/api/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            audience,
            consent: data.has("consent"),
            website: data.get("website"),
          }),
          signal: AbortSignal.timeout(12000),
        });
        if (response.status === 204) finish(true);
        else
          warn(
            response.status === 400
              ? "Check your email and consent, then try again."
              : "We couldn’t save your request. Please try again later.",
          );
      } catch {
        warn(
          "We couldn’t confirm your request. Check your connection and try again.",
        );
      } finally {
        setBusy(false);
      }
      return;
    }
    const message = validateInterest(
      String(data.get("email") ?? ""),
      data.has("consent"),
    );
    warn(message);
    if (!message) {
      e.currentTarget.reset();
      finish(true);
    }
  }
  return (
    <>
      <div className="wsRow">
        <Logo />
        <button
          type="button"
          aria-label={publicSite ? "Close form" : "Close preview"}
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      {done ? (
        <div className="wsStack" role="status">
          <h2 id="wsTitle">
            {publicSite ? "You’re on the list" : "Preview complete"}
          </h2>
          <p>
            {publicSite ? (
              "We’ll send launch updates to your email. You can leave the list at any time."
            ) : (
              <>
                {audience} · This is where your confirmation would appear. No
                email was sent or saved, and you haven’t joined a live list.
              </>
            )}
          </p>
          <Button onClick={close}>Done</Button>
        </div>
      ) : (
        <form
          className="wsStack"
          noValidate
          onInput={() => warn("")}
          onSubmit={submit}
        >
          <h2 id="wsTitle">
            {audience === "Pet lover"
              ? "Join the waitlist"
              : "Partner interest"}
          </h2>
          <p>
            {publicSite
              ? "Get an email when Pendoya is ready for you."
              : "Try the form with a sample address. Sign-ups aren’t open yet."}
          </p>
          <label>
            I’m interested as a
            <select
              aria-label="Interest type"
              disabled={busy}
              value={audience}
              onChange={(e) => set(e.target.value as Audience)}
            >
              {audiences.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label>
            {publicSite ? "Email address" : "Sample email"}
            <input
              autoComplete={publicSite ? "email" : "off"}
              required={publicSite}
              readOnly={busy}
              type="email"
              name="email"
              defaultValue={publicSite ? "" : "milo@example.com"}
              maxLength={publicSite ? 254 : 100}
            />
          </label>
          <label className="wsConsent">
            <input
              type="checkbox"
              required={publicSite}
              disabled={busy}
              name="consent"
            />
            {publicSite
              ? "I’m 18 or older and agree to receive Pendoya launch updates by email."
              : "I’d like to receive Pendoya launch updates by email."}
          </label>
          {error && <p role="alert">{error}</p>}
          {publicSite && (
            <>
              <input
                name="website"
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
                className="wsTrap"
              />
              <small className="wsPolicy">
                You can unsubscribe at any time. Read our{" "}
                <a href="/privacy" target="_blank" rel="noopener">
                  privacy notice
                </a>{" "}
                and{" "}
                <a href="/terms" target="_blank" rel="noopener">
                  terms
                </a>
                .
              </small>
            </>
          )}
          <Button busy={busy} type="submit">
            {publicSite ? "Join the waitlist" : "Preview sign-up"}
          </Button>
          {!publicSite && (
            <small>Demo only. Nothing is submitted or saved.</small>
          )}
        </form>
      )}
    </>
  );
}
export default function Website({
  publicSite = false,
  informational = false,
}: { publicSite?: boolean; informational?: boolean } = {}) {
  const [menu, toggle] = useState(false),
    [audience, set] = useState<Audience>();
  const modal = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  function open(value: Audience = "Pet lover") {
    toggle(false);
    set(value);
    modal.current?.showModal();
  }
  return (
    <div className="grove ws" style={theme} id="top">
      <div className="wsTheme">
        <div
          className="wsWrap wsNav"
          onKeyDown={(e) => {
            if (e.key === "Escape" && menu) {
              toggle(false);
              trigger.current?.focus();
            }
          }}
        >
          <a
            href="#top"
            aria-label="Pendoya home"
            onClick={() => toggle(false)}
          >
            <Logo />
          </a>
          <nav
            aria-label="Main"
            id="wsNav"
            data-open={menu}
            onClick={() => toggle(false)}
          >
            <a href="#features">Features</a>
            <a href="#partners">For partners</a>
            <a href="#about">About</a>
            <a href="#faq">FAQs</a>
          </nav>
          <Button
            onClick={() =>
              informational
                ? document.getElementById("about")?.scrollIntoView()
                : open()
            }
          >
            {informational ? "About Pendoya" : "Join the waitlist"}{" "}
            <Icon name="next" />
          </Button>
          <button
            ref={trigger}
            aria-expanded={menu}
            aria-controls="wsNav"
            aria-label={menu ? "Close menu" : "Open menu"}
            className="wsMenu"
            onClick={() => {
              toggle(!menu);
              if (!menu)
                requestAnimationFrame(() =>
                  document
                    .querySelector<HTMLAnchorElement>("#wsNav a")
                    ?.focus(),
                );
            }}
          >
            <Icon name={menu ? "close" : "more"} />
          </button>
        </div>
        <section className="wsWrap wsHero">
          <div className="wsIntro">
            <span className="wsEyebrow">
              <span />
              {publicSite ? "Coming to Lagos" : "Prelaunch preview"}
            </span>
            <h1>
              More than
              <br />
              pet care.
              <br />
              <em>
                A better life
                <br />
                together.
              </em>
            </h1>
            <p>
              {informational
                ? "We’re building a place to meet fellow pet lovers, find everyday essentials and plan vet visits."
                : "Meet fellow pet lovers, shop everyday essentials and connect with veterinary professionals."}
            </p>
            <div className="wsActions">
              <Button
                onClick={() =>
                  informational
                    ? document.getElementById("features")?.scrollIntoView()
                    : open()
                }
              >
                {informational ? "Explore features" : "Join the waitlist"}{" "}
                <Icon name="next" />
              </Button>
              <a href="#partners">
                {informational ? "For partners" : "Become a partner"}{" "}
                <Icon name="next" />
              </a>
            </div>
          </div>
          <div className="wsArt">
            <div className="wsPortrait">
              <Image
                src={garden}
                alt="A smiling woman cuddling a golden retriever"
                unoptimized
                loading="eager"
              />
            </div>
            <div className="wsCat">
              <Image
                src={sofa}
                alt="A tabby kitten relaxing on a sofa"
                unoptimized
              />
            </div>
            <svg
              aria-hidden="true"
              className="wsDoodle"
              viewBox="0 0 110 92"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="6"
            >
              <path d="M13 70Q-5 19 32 24Q44 26 51 44Q62 1 85 16Q109 35 51 81Q29 72 13 53" />
            </svg>
            <svg
              aria-hidden="true"
              className="wsRays"
              viewBox="0 0 88 78"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="7"
            >
              <path d="M14 38l3-30M37 48l23-31M54 65l26-8" />
            </svg>
          </div>
        </section>

        <section id="features" className="wsFeatures">
          <div className="wsWrap">
            <h2>Life with pets, all in one place.</h2>
            <div className="wsBento">
              {features.map((feature) => (
                <article
                  key={feature.label}
                  className={`wsTile wsTile-${feature.icon}`}
                >
                  <div>
                    <span className="wsTileLabel">
                      <Icon name={feature.icon} />
                      {feature.label}
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.body}</p>
                  </div>
                  <div className="wsTileArt">
                    <Image src={feature.photo} alt={feature.alt} unoptimized />
                  </div>
                </article>
              ))}
            </div>
            <Button
              onClick={() =>
                informational
                  ? document.getElementById("faq")?.scrollIntoView()
                  : open()
              }
            >
              {informational ? "Read FAQs" : "Join the waitlist"}{" "}
              <Icon name="next" />
            </Button>
          </div>
        </section>

        <section className="wsWrap wsPartners" id="partners">
          <div>
            <span className="wsEyebrow">For partners</span>
            <h2>Bring your pet business to Pendoya.</h2>
          </div>
          <div className="wsPartnerList">
            {partners.map((partner) => (
              <article key={partner.label}>
                <span>
                  <Icon name={partner.icon} />
                </span>
                <div>
                  <h3>
                    {partner.label === "Pet store"
                      ? "Pet stores"
                      : "Veterinary clinics"}
                  </h3>
                  <p>{partner.text}</p>
                  {!informational && (
                    <button type="button" onClick={() => open(partner.label)}>
                      {publicSite
                        ? partner.icon === "store"
                          ? "Join as a store"
                          : "Join as a clinic"
                        : partner.action}{" "}
                      <Icon name="next" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="wsAbout">
          <div className="wsWrap">
            <h2>About Pendoya</h2>
            <p>
              Our name is inspired by <em lang="sw">upendo</em>, the Swahili
              word for love. We’re building Pendoya to help people turn their
              love for pets into everyday care. Starting in Lagos, we’re
              bringing pet lovers, neighbourhood shops and veterinary clinics
              together in one app.
            </p>
          </div>
        </section>

        <section className="wsWrap wsFaq" id="faq">
          <h2>Questions, answered.</h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Icon name="plus" />
                </summary>
                <p>
                  {publicSite && q === "How can my business join?"
                    ? informational
                      ? "Store and clinic applications are closed while we build Pendoya. We’ll share details here when they open."
                      : "Join the store or clinic waitlist under For partners. We’ll let you know when applications open."
                    : a}
                </p>
              </details>
            ))}
          </div>
        </section>
        <section
          id="contact"
          className="wsContact"
          aria-labelledby="contactTitle"
        >
          <h2 id="contactTitle">
            What would make life with your pet a little easier?
          </h2>
          <a href="mailto:hello@pendoya.com">Contact us</a>
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="ridge" x2="0" y2="1">
                <stop stopColor="#b7a5ce" stopOpacity=".75" />
                <stop offset="1" stopColor="#ffe5d9" stopOpacity=".2" />
              </linearGradient>
              <linearGradient id="hills" x2="0" y2="1">
                <stop stopColor="#d9cde5" />
                <stop offset="1" stopColor="#fff8f3" />
              </linearGradient>
            </defs>
            <path
              d="M0 48 Q260 165 640 125 T1030 99 C1190 92 1230 25 1440 10 V200 H0Z"
              fill="url(#ridge)"
            />
            <path
              d="M0 140 C320 168 656 42 939 78 S1280 149 1440 98 V200 H0Z"
              fill="url(#hills)"
              stroke="#ffffff52"
            />
            <path
              d="M0 112 Q320 81 650 154 T1440 128 V201 H0Z"
              fill="url(#hills)"
              opacity=".72"
            />
          </svg>
        </section>
        <footer className="wsFooter">
          <div className="wsWrap wsFooterGrid">
            <div className="wsSignature">
              <a href="#top" aria-label="Pendoya home">
                <Logo />
              </a>
              <p>Pendoya is a product of Doova Labs Limited.</p>
              <small>
                © {new Date().getFullYear()} Doova Labs Limited. All rights
                reserved.
              </small>
            </div>
            <nav aria-label="Explore">
              <h3>Explore</h3>
              <a href="#features">Features</a>
              <a href="#partners">For partners</a>
              <a href="#faq">FAQs</a>
            </nav>
            <nav aria-label="Company">
              <h3>Company</h3>
              <a href="#about">About us</a>
              <a href="mailto:hello@pendoya.com">Contact us</a>
              <a href="mailto:support@pendoya.com">Support</a>
            </nav>
            {publicSite && (
              <nav aria-label="Legal">
                <h3>Legal</h3>
                <a href="/privacy">Privacy</a>
                <a href="/terms">Terms</a>
              </nav>
            )}
            <div className="wsSocial">
              <h3>Socials</h3>
              <span>@pendoya</span>
              <p>Coming soon on Instagram, TikTok and X.</p>
            </div>
          </div>
        </footer>
        <dialog
          ref={modal}
          aria-labelledby="wsTitle"
          onClose={() => set(undefined)}
        >
          {audience && (
            <Interest
              publicSite={publicSite}
              initial={audience}
              close={() => modal.current?.close()}
            />
          )}
        </dialog>
      </div>
    </div>
  );
}
