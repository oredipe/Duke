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
    body: "Post a photo, follow a favourite pet or explore a whole feed of tiny adventures. You can join the conversation even if you don’t have a pet.",
    photo: jump,
    alt: "A border collie leaping against a blue sky",
    caption: "Ziggy’s first trip to the park",
    detail: "Community post",
  },
  {
    label: "Pet scan",
    icon: "scan",
    title: "Take a closer look.",
    body: "With your consent, AI-assisted screening will help describe visible concerns in a photo of your dog or cat. A screening report is informational and cannot diagnose your pet.",
    photo: flowers,
    alt: "A tabby cat among flowers",
    caption: "Private until you choose to share",
    detail: "Screening report",
  },
  {
    label: "Store",
    icon: "store",
    title: "Little finds for everyday play.",
    body: "Browse toys, leads and beds from approved pet stores. Compare sizes, see who’s selling each item and check delivery costs before you pay.",
    photo: rope,
    alt: "A peach and white knotted tug rope",
    caption: "Citrus tug rope · ₦4,500",
    detail: "Paw & Pine",
  },
  {
    label: "Clinics",
    icon: "clinic",
    title: "Make time for care.",
    body: "Compare consultation fees and available times, choose a vet and book an in-person or video visit. You decide which reports to share.",
    photo: puppy,
    alt: "A corgi jumping outside",
    caption: "In person · 30 minutes",
    detail: "Sample appointment",
  },
] as const;
const partners = [
  {
    label: "Pet store",
    title: "Put your shop on the map.",
    text: "List your products, keep track of stock and manage orders from one place. We’ll ask for business registration and delivery details during verification.",
  },
  {
    label: "Veterinary clinic",
    title: "Bring your team’s day into focus.",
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
    "Select your business type under For partners to preview registration interest. Applications and document verification will open separately.",
  ],
];
function Interest({
  initial,
  close,
}: {
  initial: Audience;
  close: () => void;
}) {
  const [audience, set] = useState(initial),
    [error, warn] = useState(""),
    [done, finish] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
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
        <button type="button" aria-label="Close preview" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {done ? (
        <div className="wsStack" role="status">
          <h2 id="wsTitle">Preview complete</h2>
          <p>
            {audience} · This is where your confirmation would appear. No email
            was sent or saved, and you haven’t joined a live list.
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
          <p>Try the form with a sample address. Sign-ups aren’t open yet.</p>
          <label>
            I’m interested as a
            <select
              aria-label="Interest type"
              value={audience}
              onChange={(e) => set(e.target.value as Audience)}
            >
              {audiences.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label>
            Sample email
            <input
              autoComplete="off"
              type="email"
              name="email"
              defaultValue="milo@example.com"
              maxLength={100}
            />
          </label>
          <label className="wsConsent">
            <input type="checkbox" name="consent" />
            I’d like to receive Pendoya launch updates by email.
          </label>
          {error && <p role="alert">{error}</p>}
          <Button type="submit">Preview sign-up</Button>
          <small>Demo only. Nothing is submitted or saved.</small>
        </form>
      )}
    </>
  );
}
export default function Website() {
  const [menu, toggle] = useState(false),
    [active, choose] = useState(0),
    [partner, switchPartner] = useState(0),
    [audience, set] = useState<Audience>();
  const modal = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const feature = features[active]!,
    business = partners[partner]!;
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
          <Button onClick={() => open()}>
            Join the waitlist <Icon name="next" />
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
              Prelaunch preview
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
              Meet fellow pet lovers, shop everyday essentials and connect with
              veterinary professionals.
            </p>
            <div className="wsActions">
              <Button onClick={() => open()}>
                Join the waitlist <Icon name="next" />
              </Button>
              <a href="#partners">
                Become a partner <Icon name="next" />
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
            <div
              className="wsOptions"
              role="group"
              aria-label="Explore features"
            >
              {features.map((f, i) => (
                <button
                  key={f.label}
                  aria-pressed={i === active}
                  onClick={() => choose(i)}
                >
                  <Icon name={f.icon} />
                  {f.label}
                </button>
              ))}
            </div>
            <div className="wsShow" aria-live="polite" key={active}>
              <div className="wsExample">
                <Image src={feature.photo} alt={feature.alt} unoptimized />
                <div>
                  <small>{feature.detail} · Preview</small>
                  <strong>{feature.caption}</strong>
                </div>
              </div>
              <div className="wsStack">
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
                <Button onClick={() => open()}>
                  Join the waitlist <Icon name="next" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="wsWrap wsPartners" id="partners">
          <div>
            <span className="wsEyebrow">For partners</span>
            <h2>Bring your pet business to Pendoya.</h2>
          </div>
          <div className="wsStack">
            <div className="wsOptions" role="group" aria-label="Partner type">
              {partners.map((p, i) => (
                <button
                  key={p.label}
                  aria-pressed={i === partner}
                  onClick={() => switchPartner(i)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="wsStack" aria-live="polite">
              <h3>{business.title}</h3>
              <p>{business.text}</p>
            </div>
            <Button onClick={() => open(business.label)}>
              Preview partner sign-up <Icon name="next" />
            </Button>
          </div>
        </section>

        <section id="about" className="wsAbout">
          <div className="wsWrap">
            <h2>About Pendoya</h2>
            <p>
              We’re building a place for the people who love pets and the people
              who care for them. Our first plans are for Lagos, from
              neighbourhood shops to local clinics.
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
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <footer>
          <div className="wsWrap wsRow">
            <a href="#top">
              <Logo />
            </a>
            <nav aria-label="Footer">
              <a href="#features">Explore Pendoya</a>
              <a href="#partners">For partners</a>
              <a href="#faq">FAQs</a>
            </nav>
            <a href="#top">Back to top ↑</a>
          </div>
          <div className="wsWrap">
            <small>Development preview · No live sign-ups or downloads</small>
          </div>
        </footer>
        <dialog
          ref={modal}
          aria-labelledby="wsTitle"
          onClose={() => set(undefined)}
        >
          {audience && (
            <Interest initial={audience} close={() => modal.current?.close()} />
          )}
        </dialog>
      </div>
    </div>
  );
}
