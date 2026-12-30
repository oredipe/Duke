import { Quote } from "./Conversation";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Button, ui } from "../ui/Grove";
import { colors as c } from "@duke/design";
import { Action, Carousel, Copy, Input, Picker, s, Toggle } from "./Kit";
import {
  samples,
  validate,
  publicPet,
  type Draft,
  type Post,
  type Pet,
} from "./model";

export function Composer({
  initial,
  source,
  author,
  count,
  browse,
  pets,
  finish,
  save,
  cancel,
  editing,
}: {
  initial: Draft;
  source?: Post;
  author?: string;
  count: number;
  browse?: (() => void) | undefined;
  pets: Pet[];
  finish: (draft: Draft) => void;
  save: (draft: Draft) => void;
  cancel: () => void;
  editing: boolean;
}) {
  const [d, updateDraft] = useState(initial),
    [step, go] = useState<"Write" | "Review" | "Publishing" | "Retry">("Write"),
    [photos, showPhotos] = useState(initial.media.length > 0),
    [fail, simulate] = useState(false),
    [error, warn] = useState("");
  function set(draft: Draft) {
    warn("");
    updateDraft(draft);
  }
  useEffect(() => {
    if (step !== "Publishing") return;
    const t = setTimeout(() => {
      if (fail) {
        go("Retry");
        simulate(false);
      } else finish(d);
    }, 850);
    return () => clearTimeout(t);
  }, [step, d, fail, finish]);
  const selected = publicPet(pets, d.pet),
    writing = step === "Write",
    busy = step === "Publishing";
  return (
    <View style={s.pad}>
      <View
        style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}
      >
        {!busy && (
          <Action
            label={writing ? "Cancel" : "Back"}
            onPress={writing ? cancel : () => go("Write")}
          />
        )}
        <Text accessibilityRole="header" style={ui.heading}>
          {writing
            ? editing
              ? "Edit post"
              : d.quoteId !== undefined
                ? "Quote post"
                : "New post"
            : step}
        </Text>
        {writing && !editing && (
          <Action
            label="Save draft"
            onPress={() =>
              d.text.trim() || d.media.length
                ? save(d)
                : warn("Write something or choose a photo first.")
            }
          />
        )}
      </View>
      {d.group && (
        <Text style={[ui.label, { color: c.plum }]}>Public · {d.group}</Text>
      )}
      {writing ? (
        <>
          {!editing &&
            d.quoteId === undefined &&
            browse &&
            !d.text &&
            !d.media.length &&
            d.pet === undefined && (
              <Action
                label={"Drafts (" + count + ")"}
                onPress={browse}
                style={[s.pill, { alignSelf: "flex-start" }]}
              />
            )}
          <Copy small>
            Ask a question or share a moment. Photos are optional.
          </Copy>
          <Input
            label={
              d.quoteId !== undefined
                ? "Add your thoughts"
                : "What’s on your mind?"
            }
            value={d.text}
            set={(text) => set({ ...d, text })}
            lines={5}
          />
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <Action
              label={photos ? "Hide photo tools" : "Add photos"}
              icon="photo"
              onPress={() => showPhotos(!photos)}
              style={s.pill}
            >
              <Text style={[ui.label, { color: c.plum }]}>
                {photos ? "Hide photo tools" : "Add photos"}
                {d.media.length ? " (" + d.media.length + ")" : ""}
              </Text>
            </Action>
            <Copy small>{d.text.length}/500</Copy>
          </View>
          {photos && (
            <>
              <Text style={ui.label}>Sample gallery</Text>
              <Picker
                selected={d.media.map((m) => m.photo)}
                choose={(photo) =>
                  set({
                    ...d,
                    media: d.media.some((m) => m.photo === photo)
                      ? d.media.filter((m) => m.photo !== photo)
                      : [...d.media, { photo, alt: samples[photo] }],
                  })
                }
              />
              <View style={ui.row}>
                <Button
                  secondary
                  label="Sample camera"
                  onPress={() =>
                    set({
                      ...d,
                      media: [
                        ...d.media.filter((m) => m.photo !== "garden"),
                        { photo: "garden", alt: samples.garden },
                      ],
                    })
                  }
                />
                <Action
                  label="Try denied access"
                  onPress={() =>
                    warn(
                      "Camera access is off. Choose a sample photo or share text instead.",
                    )
                  }
                />
              </View>
              {d.media.map((m, i) => (
                <View key={m.photo} style={s.stack}>
                  <Input
                    label={"Photo " + (i + 1) + " description"}
                    value={m.alt}
                    set={(alt) =>
                      set({
                        ...d,
                        media: d.media.map((a) =>
                          a === m ? { ...a, alt } : a,
                        ),
                      })
                    }
                  />
                  {i > 0 && (
                    <Action
                      label={"Move photo " + (i + 1) + " earlier"}
                      onPress={() => {
                        const media = d.media.slice();
                        media.splice(i, 1);
                        media.splice(i - 1, 0, m);
                        set({ ...d, media });
                      }}
                    />
                  )}
                </View>
              ))}
            </>
          )}
          {!photos && <Carousel compact media={d.media} />}
          {d.quoteId !== undefined && (
            <View>
              <Quote source={source} author={author} />
              <Action
                label="Remove quote"
                onPress={() => set({ ...d, quoteId: undefined })}
              />
            </View>
          )}
          <Text style={ui.label}>Tag a pet · optional</Text>
          {pets
            .filter((p) => p.visible)
            .map((p) => (
              <Toggle
                key={p.id}
                label={p.name}
                on={p.id === d.pet}
                toggle={() =>
                  set({ ...d, pet: p.id === d.pet ? undefined : p.id })
                }
              />
            ))}
          {!pets.some((p) => p.visible) && (
            <Copy small>
              Only public pets can be tagged. Manage visibility in Account.
            </Copy>
          )}
          {d.pet !== undefined && !selected && (
            <Action
              label="Remove unavailable tag"
              onPress={() => set({ ...d, pet: undefined })}
            />
          )}
          {!!error && (
            <Text
              accessibilityRole="alert"
              style={[ui.label, { color: c.error }]}
            >
              {error}
            </Text>
          )}
          <Button
            label="Review post"
            onPress={() => {
              const problem =
                d.quoteId !== undefined && !source
                  ? "Remove the unavailable quote before posting."
                  : validate(d, pets);
              warn(problem ?? "");
              if (!problem) go("Review");
            }}
          />
        </>
      ) : (
        <>
          <Copy>Public post · Only visible in this demo session.</Copy>
          {!!d.text && <Copy>{d.text}</Copy>}
          <Carousel media={d.media} />
          {d.quoteId !== undefined && <Quote source={source} author={author} />}
          {selected && <Text style={ui.label}>With {selected.name}</Text>}
          {step === "Review" && (
            <Toggle
              label="Simulate a failed publish"
              on={fail}
              toggle={() => simulate(!fail)}
            />
          )}
          {step === "Retry" && (
            <Text
              accessibilityRole="alert"
              style={[ui.label, { color: c.error }]}
            >
              Couldn’t publish. Your draft is safe here.
            </Text>
          )}
          <Button
            label={
              step === "Retry" ? "Retry" : editing ? "Save changes" : "Publish"
            }
            busy={busy}
            onPress={() => go("Publishing")}
          />
        </>
      )}
    </View>
  );
}
