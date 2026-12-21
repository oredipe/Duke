import { useRef, useState } from "react";
import Image from "next/image";
import {
  canCreate,
  accountPaths,
  settings,
  navStyles,
  type Destination,
} from "@duke/design";
import { Button, Icon, Navigation, Logo } from "../../ui/Grove";
import garden from "../brand/assets/garden.webp";
import jump from "../brand/assets/jump.webp";
import cat from "../brand/assets/sofa.webp";
import "./navigation.css";

const scenes = {
  Home: [garden, "Milo", "Your next vet visit is tomorrow."],
  Community: [garden, "Ada & Milo", "A little sunshine between walks."],
  Scan: [cat, "Visual screening", "Review a visible concern with your pet."],
  Store: [
    jump,
    "Everyday essentials",
    "Toys, treats and supplies for your pet.",
  ],
  Clinics: [garden, "Find a vet", "Explore care near you."],
} as const;
type Sheet = "Create post" | "Account" | (typeof accountPaths)[number];
function Sample({ style }: { style: (typeof navStyles)[number] }) {
  const [tab, select] = useState<Destination>("Home"),
    [sheet, setSheet] = useState<Sheet>("Account");
  const dialog = useRef<HTMLDialogElement>(null);
  const [picture, title, caption] = scenes[tab];
  function open(next: Sheet) {
    setSheet(next);
    dialog.current?.showModal();
  }
  const [post, setPost] = useState("");
  const [profile, save] = useState({
    name: "Ada Okafor",
    bio: "Milo’s favourite walking buddy.",
    photo: garden,
  });
  const [photo, setPhoto] = useState(garden);
  return (
    <article className="sampleNav" aria-label={style}>
      <h3>{style}</h3>
      <p>
        {style === "Glide"
          ? "A compact dock expands the current tab."
          : "A floating, frosted bar keeps every label visible."}
      </p>
      <div className="handset">
        <div className="appBar">
          {canCreate(tab) ? (
            <button
              aria-label="Create post"
              onClick={() => open("Create post")}
            >
              <Icon name="plus" />
            </button>
          ) : (
            <span />
          )}
          {tab === "Home" ? <Logo /> : <strong>{tab}</strong>}
          <button aria-label="Open account" onClick={() => open("Account")}>
            <Image unoptimized src={profile.photo} alt="" />
          </button>
        </div>
        <div className="photoStage">
          <Image
            unoptimized
            alt={tab === "Home" ? "Ada with her golden retriever" : ""}
            src={picture}
          />
          <div className="scene" aria-live="polite">
            <b>{tab === "Community" && post ? "You" : title}</b>
            <span>{tab === "Community" && post ? post : caption}</span>
          </div>
          <Navigation active={tab} select={select} style={style} />
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-label={sheet}
        className="accountModal"
        onClose={() => setPhoto(profile.photo)}
      >
        <div className="between">
          <h2>{sheet}</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <p>Preview only · Use sample data</p>
        {sheet === "Create post" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPost(
                String(new FormData(e.currentTarget).get("caption")).trim(),
              );
              dialog.current?.close();
            }}
          >
            <label>
              Share a moment
              <textarea name="caption" maxLength={100} required />
            </label>
            <Button type="submit">Post to preview</Button>
          </form>
        ) : sheet === "Account" ? (
          <>
            <div className="person">
              <Image unoptimized src={profile.photo} alt="" />
              <div>
                <b>{profile.name}</b>
                <div>{profile.bio}</div>
              </div>
            </div>
            {accountPaths.map((path) => (
              <button
                key={path}
                className="path"
                onClick={() => setSheet(path)}
              >
                {path}
                <span aria-hidden>→</span>
              </button>
            ))}
          </>
        ) : sheet === "Edit profile" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              save({
                name: String(data.get("name")).trim(),
                bio: String(data.get("bio")),
                photo,
              });
              setSheet("Account");
            }}
          >
            <div className="person">
              <Image unoptimized src={photo} alt="Profile preview" />
              <Button
                variant="secondary"
                onClick={() => setPhoto(photo === garden ? cat : garden)}
              >
                Switch sample photo
              </Button>
            </div>
            <label>
              Display name
              <input
                name="name"
                required
                pattern=".*\S.*"
                maxLength={30}
                defaultValue={profile.name}
              />
            </label>
            <label>
              Bio
              <textarea name="bio" maxLength={100} defaultValue={profile.bio} />
            </label>
            <Button type="submit">Save preview</Button>
            <Button
              variant="quiet"
              onClick={() => {
                setPhoto(profile.photo);
                setSheet("Account");
              }}
            >
              Cancel
            </Button>
          </form>
        ) : (
          <>
            {settings.map((item, i) => (
              <details key={item}>
                <summary>{item}</summary>
                <p>
                  {
                    [
                      "Post replies and appointment reminders",
                      "Profile visibility and blocked accounts",
                      "Password and signed-in devices",
                      "Text size and reduced motion",
                    ][i]
                  }
                </p>
              </details>
            ))}
            <Button variant="secondary" onClick={() => setSheet("Account")}>
              Back to account
            </Button>
          </>
        )}
      </dialog>
    </article>
  );
}
export default function NavigationReview() {
  return (
    <section id="navigation">
      <h2>Mobile navigation</h2>
      <p>
        Try each tab. Use the plus in Community to post, or tap your photo to
        open Account.
      </p>
      <div className="comparison">
        {navStyles.map((style) => (
          <Sample key={style} style={style} />
        ))}
      </div>
    </section>
  );
}
