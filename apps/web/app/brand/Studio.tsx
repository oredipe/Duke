"use client";
import { useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { concepts, type Concept } from "./identity";

function Mark({ c }: { c: Concept }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      width="42"
      height="42"
      fill="currentColor"
    >
      {c.id === "grove" ? (
        <>
          <ellipse
            cx="22"
            cy="13"
            rx="7"
            ry="10"
            transform="rotate(-15 22 13)"
          />
          <ellipse
            cx="42"
            cy="13"
            rx="7"
            ry="10"
            transform="rotate(15 42 13)"
          />
          <ellipse cx="8" cy="28" rx="6" ry="9" transform="rotate(-29 8 28)" />
          <ellipse cx="56" cy="28" rx="6" ry="9" transform="rotate(29 56 28)" />
          <path
            fillRule="evenodd"
            d="M32 25C22 25 21 32 13 40C2 53 14 64 25 59Q32 56 39 59C50 64 62 53 51 40C43 32 42 25 32 25ZM32 51C15 39 28 34 32 40C36 34 49 39 32 51Z"
          />
        </>
      ) : c.id === "play" ? (
        <>
          <path
            fillRule="evenodd"
            d="M15 33Q0 44 1 28Q7 0 22 9Q32 6 42 9Q57 0 63 28Q64 44 49 33L51 42Q53 59 32 59Q11 59 13 42ZM21 25a3 4 0 1 0 6 0a3 4 0 1 0 -6 0M37 25a3 4 0 1 0 6 0a3 4 0 1 0 -6 0M26 35Q32 32 38 35Q39 40 32 43Q25 40 26 35M21 43Q32 54 43 43Q40 60 21 43"
          />
        </>
      ) : (
        <path
          d="M15 59V26C15-1 55 0 55 25C55 50 27 47 27 32C27 20 41 19 41 29"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
function Word({ c }: { c: Concept }) {
  return (
    <div className="word">
      <Mark c={c} />
      {c.id === "play" ? "pendoya" : "Pendoya"}
    </div>
  );
}
function Photo({ c }: { c: Concept }) {
  return (
    <Image
      unoptimized
      src={c.photo}
      alt={c.alt}
      className="portrait"
      priority
    />
  );
}
function Frame({ c, children }: { c: Concept; children: ReactNode }) {
  const [primary, soft, pop, paper, ink] = c.colors;
  return (
    <article
      aria-label={c.name}
      className={"concept " + c.id}
      style={
        {
          "--primary": primary,
          "--soft": soft,
          "--pop": pop,
          "--paper": paper,
          "--ink": ink,
          "--face": '"' + c.font + '",system-ui',
        } as CSSProperties
      }
    >
      {children}
    </article>
  );
}
const screens = ["Identity", "Welcome", "Feed", "Website"] as const;
type Screen = (typeof screens)[number];
function Identity({ c, open }: { c: Concept; open: () => void }) {
  return (
    <>
      <div className="poster">
        <Word c={c} />
        <div className="crop">
          <Photo c={c} />
          <div className="tile" role="img" aria-label={c.name + " app icon"}>
            <Mark c={c} />
          </div>
        </div>
        <h2>{c.line}</h2>
      </div>
      <div className="spec">
        <strong>{c.personality}</strong>
        <p>{c.note}</p>
        <div className="swatches">
          {c.colors.map((hex) => (
            <div key={hex}>
              <div style={{ background: hex }} />
              {hex}
            </div>
          ))}
        </div>
        <div className="pair">
          <span className="sample">Aa</span>
          <span>
            {c.font}
            <small>Inter for body text</small>
          </span>
        </div>
        <button className="cta" onClick={open}>
          Try {c.name}
          <span aria-hidden> ↗</span>
        </button>
      </div>
    </>
  );
}
function Welcome({ c, enter }: { c: Concept; enter: () => void }) {
  return (
    <div className="welcome">
      <Word c={c} />
      <div className="crop">
        <Photo c={c} />
      </div>
      <h2>{c.line}</h2>
      <p>
        Share life with your pet, shop for essentials and find a vet nearby.
      </p>
      <button className="cta" onClick={enter}>
        Explore the feed <span aria-hidden>→</span>
      </button>
    </div>
  );
}
function Heart({ liked }: { liked: boolean }) {
  return (
    <svg
      aria-hidden
      width="23"
      height="23"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      fill={liked ? "currentColor" : "none"}
    >
      <path d="M12 21C9 18 2 14 2 8A5 5 0 0 1 12 6A5 5 0 0 1 22 8C22 14 15 18 12 21Z" />
    </svg>
  );
}
function Feed({ c }: { c: Concept }) {
  const [liked, like] = useState(false),
    [follow, following] = useState(false),
    [draft, write] = useState(""),
    [post, publish] = useState(""),
    [edit, compose] = useState(false);
  return (
    <div className="feed">
      <div className="row">
        <Word c={c} />
        <button
          className="plus"
          aria-label={edit ? "Close composer" : "Create post"}
          aria-expanded={edit}
          onClick={() => compose(!edit)}
        >
          {edit ? "×" : "+"}
        </button>
      </div>
      {edit && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            publish(draft.trim());
            write("");
            compose(false);
          }}
        >
          <label>
            Share a moment
            <textarea
              value={draft}
              placeholder="What’s new?"
              onChange={(e) => write(e.target.value)}
              maxLength={280}
            />
          </label>
          <button className="cta" disabled={!draft.trim()}>
            Post to preview
          </button>
        </form>
      )}
      {post && (
        <div className="post" role="status">
          <b>You · Preview only</b>
          <p>{post}</p>
        </div>
      )}
      <div className="row author">
        <span className="avatar">{c.owner[0]}</span>
        <div>
          <b>
            {c.owner} &amp; {c.pet}
          </b>
          <small>Lagos · 2h</small>
        </div>
        <button aria-pressed={follow} onClick={() => following(!follow)}>
          {follow ? "Following" : "Follow"}
        </button>
      </div>
      <Photo c={c} />
      <button
        className="like"
        aria-pressed={liked}
        onClick={() => like(!liked)}
      >
        <Heart liked={liked} />
        {liked ? "Liked" : "Like"}
      </button>
      <p>
        <strong>{c.owner}</strong> {c.caption}
      </p>
    </div>
  );
}
function Website({ c, enter }: { c: Concept; enter: () => void }) {
  const [section, select] = useState(0);
  const features = [
    [
      "Community",
      "Meet fellow pet lovers and share the small moments that make your day.",
    ],
    [
      "Store",
      "Browse everyday supplies for your pet and compare delivery options.",
    ],
    [
      "Clinics",
      "Find a vet near you and see consultation fees before you book.",
    ],
  ];
  return (
    <div className="site">
      <Word c={c} />
      <div className="links">
        {features.map(([label], i) => (
          <button
            key={label}
            aria-pressed={i === section}
            onClick={() => select(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="hero">
        <div>
          <h2>{c.line}</h2>
          <p aria-live="polite">{features[section]?.[1]}</p>
          <button className="cta" onClick={enter}>
            Preview the app →
          </button>
        </div>
        <div className="crop">
          <Photo c={c} />
        </div>
      </div>
    </div>
  );
}
export default function Studio() {
  const [screen, set] = useState<Screen>("Identity");
  const [focus, choose] = useState<number | null>(null);
  function show(s: Screen, i: number) {
    choose(i);
    set(s);
    window.scrollTo(0, 0);
  }
  return (
    <div className="studio">
      <div className="bar">
        <b>
          Pendoya <span>/ Brand studio</span>
        </b>
        <small>Development preview · Sample data</small>
      </div>
      <div className="workspace">
        <div className="intro">
          <div>
            <h1>Brand directions</h1>
            <p>Compare the look and feel across three Pendoya concepts.</p>
          </div>
          <nav aria-label="Preview screen">
            {screens.map((s) => (
              <button
                key={s}
                aria-pressed={screen === s}
                onClick={() => set(s)}
              >
                {s}
              </button>
            ))}
          </nav>
        </div>
        {focus !== null && (
          <div className="switch">
            <button aria-label="Compare all" onClick={() => choose(null)}>
              ← Compare all
            </button>
            {concepts.map((c, i) => (
              <button
                key={c.id}
                aria-pressed={focus === i}
                onClick={() => choose(i)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
        <div
          className={
            "choices " + (focus !== null ? "solo " : "") + (screen === "Website" ? "website" : "")
          }
        >
          {concepts.map((c, i) =>
            focus !== null && i !== focus ? null : (
              <Frame c={c} key={c.id}>
                <div className="label">
                  <span>0{i + 1}</span>
                  <b>{c.name}</b>
                  {focus === null && (
                    <button
                      aria-label={"Expand " + c.name}
                      onClick={() => show(screen, i)}
                    >
                      Expand ↗
                    </button>
                  )}
                </div>
                {screen === "Identity" ? (
                  <Identity c={c} open={() => show("Welcome", i)} />
                ) : screen === "Welcome" ? (
                  <Welcome c={c} enter={() => show("Feed", i)} />
                ) : screen === "Feed" ? (
                  <Feed c={c} />
                ) : (
                  <Website c={c} enter={() => show("Welcome", i)} />
                )}
              </Frame>
            ),
          )}
        </div>
        <footer>
          Local preview only · Posts reset when you leave the feed. Nothing is
          published.
        </footer>
      </div>
    </div>
  );
}
