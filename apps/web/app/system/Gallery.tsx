"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  colors,
  examples,
  feedback,
  fieldError,
  fonts,
  icons,
  space,
  type,
  type Example,
  type IconName,
} from "@duke/design";
import {
  Button,
  Choices,
  Field,
  Icon,
  Logo,
  Notice,
  theme,
} from "../../ui/Grove";
import garden from "../brand/assets/garden.webp";
import cat from "../brand/assets/sofa.webp";
import dog from "../brand/assets/jump.webp";
import "./gallery.css";
import NavigationReview from "./NavigationReview";
const panels = ["Components", "Feedback", "Foundations"] as const;
type Panel = (typeof panels)[number];
function Controls() {
  const initial = { name: "Milo", species: "Dog", visible: false };
  const [saved, save] = useState(initial),
    [draft, edit] = useState(initial);
  const [stage, setStage] = useState<"idle" | "busy" | "done" | "invalid">(
    "idle",
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const name = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const busy = stage === "busy";
  function update(change: Partial<typeof initial>) {
    edit({ ...draft, ...change });
    setStage("idle");
  }
  return (
    <div className="grid">
      <section>
        <h2>Form controls</h2>
        <p>Change the sample profile to see the card update.</p>
        <form
          ref={name}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (busy) return;
            if (fieldError(draft.name)) {
              setStage("invalid");
              name.current?.querySelector("input")?.focus();
              return;
            }
            setStage("busy");
            timer.current = setTimeout(() => {
              save({ ...draft, name: draft.name.trim() });
              setStage("done");
            }, 850);
          }}
        >
          <fieldset disabled={busy}>
            <Field
              id="pet"
              label="Pet name"
              hint="Use a fictional name."
              error={stage === "invalid" ? fieldError(draft.name) : undefined}
              required
              value={draft.name}
              autoComplete="off"
              maxLength={28}
              onChange={(e) => update({ name: e.target.value })}
            />
            <div>
              <b>Species</b>
              <Choices
                values={["Dog", "Cat"]}
                value={draft.species}
                onSelect={(species) => update({ species })}
                label="Species"
              />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draft.visible}
              className="toggle"
              onClick={() => update({ visible: !draft.visible })}
            >
              Public profile
              <span />
            </button>
            <div className="row">
              <Button type="submit" busy={busy}>
                Save changes
              </Button>
              <Button variant="secondary" onClick={() => update(saved)}>
                Cancel
              </Button>
            </div>
          </fieldset>
        </form>
        <div aria-live="polite">
          {stage === "done" && (
            <Notice tone="success" title="Profile saved">
              Only this preview has changed.
            </Notice>
          )}
        </div>
      </section>
      <section>
        <h2>Profile card</h2>
        <p>Sample data · No information leaves this preview.</p>
        <div className="profile">
          <Image
            unoptimized
            src={saved.species === "Cat" ? cat : dog}
            alt={
              saved.species === "Cat"
                ? "Tabby enjoying a chin scratch"
                : "Puppy jumping under a blue sky"
            }
          />
          <div className="between">
            <h3>{saved.name}</h3>
            <span className="badge">
              <Icon name={saved.visible ? "check" : "lock"} />
              {saved.visible ? "Public" : "Private"}
            </span>
          </div>
        </div>
        <Button variant="quiet" onClick={() => dialog.current?.showModal()}>
          <Icon name="reset" />
          Reset example
        </Button>
        <dialog ref={dialog} aria-labelledby="question">
          <h2 id="question">Reset this example?</h2>
          <p>Your preview edits will be cleared.</p>
          <div className="row">
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Keep editing
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearTimeout(timer.current);
                edit(initial);
                save(initial);
                setStage("idle");
                dialog.current?.close();
              }}
            >
              Reset profile
            </Button>
          </div>
        </dialog>
      </section>
      <section className="buttonSamples">
        <h2>Buttons</h2>
        <p>Compare emphasis and interaction states.</p>
        <div className="row">
          <Button onClick={() => name.current?.querySelector("input")?.focus()}>
            Edit pet
          </Button>
          <Button
            variant="secondary"
            onClick={() => dialog.current?.showModal()}
          >
            Reset
          </Button>
          <Button disabled>Disabled</Button>
          <Button busy>Saving</Button>
        </div>
      </section>
      <NavigationReview />
    </div>
  );
}
function States() {
  const [state, set] = useState<Example>("Error");
  const [tone, title, description] = feedback[state];
  return (
    <section>
      <h2>Feedback states</h2>
      <p>Choose a scenario to preview the message and the next step.</p>
      <Choices
        values={examples}
        value={state}
        onSelect={set}
        label="Feedback state"
      />
      <div className="scenario">
        {state === "Loading" && <div className="skeleton" aria-hidden="true" />}
        <Notice key={state} tone={tone} title={title}>
          {description}
        </Notice>
        {state === "Error" && (
          <Button onClick={() => set("Success")}>Try again</Button>
        )}
      </div>
    </section>
  );
}
function Foundations() {
  return (
    <div className="grid">
      <section>
        <h2>Colour palette</h2>
        <p>
          Use peach with charcoal labels for primary actions and selections.
        </p>
        {(
          [
            "peach",
            "plum",
            "lilac",
            "blush",
            "ivory",
            "ink",
            "terracotta",
          ] as const
        ).map((key) => (
          <div
            className="swatch"
            key={key}
            style={{
              background: colors[key],
              color:
                key === "plum" || key === "terracotta" || key === "ink"
                  ? colors.surface
                  : colors.ink,
            }}
          >
            <b>{key}</b>
            <code>{colors[key]}</code>
          </div>
        ))}
      </section>
      <section>
        <h2>Typography</h2>
        <p>
          {fonts.heading} headings and {fonts.body} body text.
        </p>
        {Object.entries(type).map(([key, value]) => (
          <div
            className="typeSample"
            key={key}
            style={{
              fontSize: value,
              fontFamily: value >= 20 ? fonts.heading : fonts.body,
              fontWeight: value >= 20 ? 700 : 400,
            }}
          >
            {key} · {value}px
          </div>
        ))}
      </section>
      <section>
        <h2>Icon family</h2>
        <p>Use a visible label or give icon buttons an accessible name.</p>
        <div className="glyphs">
          {(Object.keys(icons) as IconName[]).map((key) => (
            <div key={key}>
              <Icon name={key} />
              {key}
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2>Spacing</h2>
        <p>Start with four pixels. Use eight for larger steps.</p>
        {Object.entries(space).map(([key, v]) => (
          <div key={key} className="measure">
            <code>{v}px</code>
            <span style={{ width: v }} />
          </div>
        ))}
      </section>
    </div>
  );
}
export default function Gallery() {
  const [panel, setPanel] = useState<Panel>("Components");
  return (
    <div className="grove" style={theme}>
      <div className="wrap">
        <div className="mast">
          <Logo />
          <span>Development preview</span>
        </div>
        <div className="banner">
          <div>
            <span>DESIGN LIBRARY &nbsp; / &nbsp; 01</span>
            <h1>Grove design system</h1>
            <p>Explore Pendoya’s colours, type and interactive components.</p>
          </div>
          <Image
            unoptimized
            priority
            alt="A smiling woman cuddles a golden retriever"
            src={garden}
          />
        </div>
        <div className="tabs">
          <Choices
            values={panels}
            value={panel}
            onSelect={setPanel}
            label="Design system"
          />
        </div>
        <div hidden={panel !== "Components"}>
          <Controls />
        </div>
        {panel === "Feedback" && <States />}
        {panel === "Foundations" && <Foundations />}
      </div>
    </div>
  );
}
