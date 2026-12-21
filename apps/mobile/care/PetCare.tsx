import { useEffect, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
  type ImageSourcePropType,
} from "react-native";
import { randomUUID } from "expo-crypto";
import { launchImageLibraryAsync } from "expo-image-picker";
import { colors as c } from "@duke/design";
import {
  type PrivatePet,
  type Entry,
  type CareFile,
  CareError,
  kinds,
  petFields,
  petAge,
  photoFormat,
} from "@duke/domain";
import { Action, Copy, pictures, s, Title, Toggle } from "../consumer/Kit";
import { Button, Icon, ui } from "../ui/Grove";
import type { Store } from "./example";

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    padding: 20,
    gap: 16,
    paddingBottom: 50,
  },
  card: {
    backgroundColor: c.surface,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
    gap: 10,
  },
  input: {
    ...ui.body,
    padding: 14,
    minHeight: 50,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 14,
    backgroundColor: c.surface,
  },
  heading: { ...ui.title, fontSize: 20 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  badge: { ...ui.label, color: c.terracotta, letterSpacing: 1, fontSize: 12 },
});
const labels = {
  allergy: "Allergy",
  medication: "Medication",
  vaccination: "Vaccination",
  note: "Note",
};
const blank = {
  name: "",
  species: "",
  breed: "",
  birth_date: "",
  weight: "",
  unit: "kg" as "kg" | "lb",
};
const empty: CareFile = { team: [], records: [], shares: [] };
type Page =
  | "My pets"
  | "Overview"
  | "Health records"
  | "Sharing & privacy"
  | "Edit pet"
  | "Add a pet"
  | "Archive pet"
  | "Review access"
  | "Settings"
  | "Request deletion";
function Photo({
  path,
  store,
  demo,
}: {
  path: string | null;
  store: Store;
  demo: boolean;
}) {
  const [source, set] = useState<ImageSourcePropType>();
  useEffect(() => {
    if (!path) return;
    let active = true;
    if (demo && (path === "jump" || path === "kitten")) {
      set(pictures[path]);
      return;
    }
    void store
      .photo(path)
      .then((blob) => {
        if (!active || !blob) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (active) set({ uri: String(reader.result) });
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [demo, store, path]);
  return (
    <View
      style={[
        s.center,
        {
          width: 76,
          height: 76,
          borderRadius: 20,
          backgroundColor: c.blush,
          overflow: "hidden",
        },
      ]}
    >
      {source ? (
        <Image source={source} style={{ width: 76, height: 76 }} />
      ) : (
        <Icon name="paw" color={c.terracotta} width={32} />
      )}
    </View>
  );
}
function Input({
  title,
  value,
  set,
  secret = false,
}: {
  title: string;
  value: string;
  set: (v: string) => void;
  secret?: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={ui.label}>{title}</Text>
      <TextInput
        accessibilityLabel={title}
        style={styles.input}
        value={value}
        onChangeText={set}
        secureTextEntry={secret}
        autoCapitalize={secret ? "none" : "sentences"}
        maxLength={secret ? 128 : 4000}
      />
    </View>
  );
}
export function PetCare({
  store,
  demo = false,
  exit,
  receipt,
}: {
  store: Store;
  demo?: boolean;
  exit: () => void;
  receipt: (ref: string) => void;
}) {
  const [pets, list] = useState<PrivatePet[]>([]),
    [pet, select] = useState<PrivatePet>(),
    [page, go] = useState<Page>("My pets"),
    [file, load] = useState<CareFile>(empty),
    [busy, wait] = useState(true),
    [error, fail] = useState(""),
    [conflict, markConflict] = useState(false),
    [notice, tell] = useState(""),
    [draft, write] = useState(blank),
    [kind, choose] = useState<Entry["kind"]>("allergy"),
    [details, edit] = useState(""),
    [vet, assign] = useState(""),
    [items, pick] = useState<string[]>([]),
    [days, duration] = useState(0),
    [password, verify] = useState(""),
    [confirm, agree] = useState(false);
  const scroll = useRef<React.ElementRef<typeof ScrollView>>(null),
    key = useRef(""),
    running = useRef(false);
  useEffect(() => {
    let active = true;
    void store
      .list()
      .then((rows) => {
        if (active) list(rows);
      })
      .catch(() => {
        if (active) fail("Couldn’t load your pets. Please retry.");
      })
      .finally(() => {
        if (active) wait(false);
      });
    return () => {
      active = false;
    };
  }, [store]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => tell(""), 4000);
      return () => clearTimeout(t);
    }
  }, [notice]);
  function show(next: Page) {
    fail("");
    markConflict(false);
    tell("");
    go(next);
    verify("");
    agree(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  async function run(task: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    wait(true);
    fail("");
    markConflict(false);
    tell("");
    try {
      await task();
    } catch (e) {
      markConflict(e instanceof CareError && e.status === 409);
      fail(
        e instanceof CareError
          ? e.message
          : "Couldn’t complete that request. Check your connection and retry.",
      );
      scroll.current?.scrollTo({ y: 0, animated: false });
    } finally {
      running.current = false;
      wait(false);
    }
  }
  function home() {
    select(undefined);
    load(empty);
    edit("");
    pick([]);
    assign("");
    duration(0);
    show("My pets");
  }
  function open(p: PrivatePet) {
    select(p);
    show("Overview");
  }
  function update(p: PrivatePet) {
    list((prev) => [p, ...prev.filter((row) => row.id !== p.id)]);
    open(p);
  }
  function form(p?: PrivatePet) {
    key.current = randomUUID();
    write(
      p
        ? {
            name: p.name,
            species: p.species,
            weight: p.weight?.toString() ?? "",
            breed: p.breed ?? "",
            birth_date: p.birth_date ?? "",
            unit: p.unit ?? "kg",
          }
        : blank,
    );
    show(p ? "Edit pet" : "Add a pet");
  }
  async function save() {
    if (draft.weight.trim() && !/^\d+(\.\d{1,3})?$/.test(draft.weight.trim()))
      throw new CareError("Use a weight like 12 or 4.5.");
    const fields = petFields({
      ...draft,
      weight: draft.weight.trim() ? Number(draft.weight) : null,
    });
    update(
      pet
        ? await store.edit(pet.id, pet.revision, fields)
        : await store.create(fields, key.current),
    );
    tell("Pet saved.");
  }
  async function upload(p: PrivatePet) {
    const result = await launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
    });
    if (result.canceled) return;
    const image = result.assets[0]!;
    if ((image.fileSize ?? 0) > 5242880)
      throw new CareError("Choose a photo up to 5 MB.");
    const bytes = await (await fetch(image.uri)).arrayBuffer();
    photoFormat(bytes);
    update(await store.upload(p, bytes, randomUUID()));
    tell("Photo saved.");
  }
  async function view(
    p: PrivatePet,
    next: "Health records" | "Sharing & privacy",
  ) {
    const data = await store.file(p.id);
    load(data);
    show(next);
  }
  function back() {
    if (page === "My pets") {
      exit();
      return;
    }
    if (page === "Request deletion") {
      show("Settings");
      return;
    }
    if (page === "Review access") {
      show("Sharing & privacy");
      return;
    }
    if (!pet || page === "Overview") {
      home();
      return;
    }
    show("Overview");
  }
  function option(label: string, on: boolean, press: () => void) {
    return (
      <Action
        key={label}
        label={label}
        selected={on}
        onPress={press}
        style={{
          paddingHorizontal: 14,
          borderRadius: 24,
          backgroundColor: on ? c.peach : c.surface,
          borderColor: on ? c.terracotta : c.line,
          borderWidth: 1,
        }}
      />
    );
  }
  function card(p: PrivatePet, link = false) {
    return (
      <Pressable
        key={p.id}
        disabled={!link}
        accessible={link}
        accessibilityRole={link ? "button" : undefined}
        accessibilityLabel={link ? "View " + p.name : undefined}
        onPress={() => open(p)}
        style={({ pressed }) => [
          styles.card,
          s.row,
          { opacity: pressed ? 0.7 : 1, gap: 14 },
        ]}
      >
        <Photo
          key={p.photo_path}
          path={p.photo_path}
          store={store}
          demo={demo}
        />
        <View style={[s.fill, { gap: 4 }]}>
          <Text style={styles.heading}>{p.name}</Text>
          <Copy>{p.breed || p.species}</Copy>
          <Copy small>
            {[
              p.breed ? p.species : "",
              p.birth_date ? petAge(p.birth_date) : "",
              p.weight ? p.weight + " " + p.unit : "",
              p.archived_at ? "Archived" : "",
            ]
              .filter(Boolean)
              .join(" · ") || "Private"}
          </Copy>
        </View>
        {link && <Icon name="next" />}
      </Pressable>
    );
  }
  function row(
    label: string,
    icon: "lock" | "records" | "gear" | "pencil" | "photo",
    press: () => void,
  ) {
    return (
      <Action label={label} icon={icon} onPress={press} style={s.line}>
        <Text style={[ui.label, s.fill]}>{label}</Text>
        <Icon name="next" width={18} />
      </Action>
    );
  }
  const assigned = file.team.find((v) => v.id === vet);
  const archived = pets.filter((p) => p.archived_at);
  return (
    <ScrollView
      ref={scroll}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.ivory }}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View
        style={styles.page}
        pointerEvents={busy ? "none" : "auto"}
        accessibilityState={{ busy }}
      >
        <View style={s.row}>
          <Action label="Back" icon="back" onPress={back} />
          <Text style={[styles.badge, s.fill]}>
            {demo ? "FICTIONAL PREVIEW" : "DEVELOPMENT"}
          </Text>
          {page === "My pets" && (
            <Action
              label="Settings"
              icon="gear"
              onPress={() => show("Settings")}
            />
          )}
        </View>
        <Title>{page}</Title>
        {busy && (
          <Text accessibilityLiveRegion="polite" style={ui.body}>
            Please wait…
          </Text>
        )}
        {!!error && (
          <View style={styles.card}>
            <Text
              accessibilityRole="alert"
              style={[ui.body, { color: c.error }]}
            >
              {error}
            </Text>
            {(conflict || page === "My pets") && (
              <Action
                label="Reload pets"
                onPress={() =>
                  run(async () => {
                    list(await store.list());
                    home();
                  })
                }
              />
            )}
          </View>
        )}
        {!!notice && (
          <View
            style={[
              s.row,
              {
                backgroundColor: c.successBg,
                borderRadius: 16,
                paddingLeft: 14,
              },
            ]}
          >
            <Text
              accessibilityLiveRegion="polite"
              style={[ui.label, s.fill, { color: c.success }]}
            >
              {notice}
            </Text>
            <Action label="Dismiss" icon="close" onPress={() => tell("")} />
          </View>
        )}
        {page === "My pets" && (
          <>
            <Copy>
              {demo
                ? "Try Milo’s records and sharing controls. Changes reset when you leave."
                : "Private to your account. Use fictional details and photos only."}
            </Copy>
            {!busy && !error && !pets.some((p) => !p.archived_at) && (
              <View style={styles.card}>
                <Icon name="paw" width={36} />
                <Text style={styles.heading}>No active pets</Text>
                <Copy>Add a pet whenever you’re ready.</Copy>
              </View>
            )}
            {pets.filter((p) => !p.archived_at).map((p) => card(p, true))}
            <Button label="Add a pet" onPress={() => form()} />
            {!!archived.length && (
              <Text style={styles.heading}>Archived pets</Text>
            )}
            {archived.map((p) => card(p, true))}
          </>
        )}
        {(page === "Edit pet" || page === "Add a pet") && (
          <>
            <Copy>
              Only name and species are required. You can add a photo after
              saving.
            </Copy>
            {(
              ["name", "species", "breed", "birth_date", "weight"] as const
            ).map((k, i) => (
              <Input
                key={k}
                title={
                  [
                    "Name",
                    "Species",
                    "Breed",
                    "Birth date (YYYY-MM-DD)",
                    "Weight",
                  ][i]!
                }
                value={draft[k]}
                set={(v) => write({ ...draft, [k]: v })}
              />
            ))}
            <View style={styles.wrap}>
              {(["kg", "lb"] as const).map((u) =>
                option(u, draft.unit === u, () => write({ ...draft, unit: u })),
              )}
            </View>
            <Button
              label="Save pet"
              disabled={busy}
              onPress={() => run(save)}
            />
          </>
        )}
        {pet && page === "Overview" && (
          <>
            {card(pet)}
            {pet.birth_date && <Copy>Born {pet.birth_date}</Copy>}
            <View style={styles.card}>
              {!pet.archived_at && row("Edit pet", "pencil", () => form(pet))}
              {!pet.archived_at &&
                row(
                  pet.photo_path ? "Change photo" : "Add photo",
                  "photo",
                  () => run(() => upload(pet)),
                )}
              {row("Health records", "records", () =>
                run(() => view(pet, "Health records")),
              )}
              {!pet.archived_at &&
                row("Sharing & privacy", "lock", () =>
                  run(() => view(pet, "Sharing & privacy")),
                )}
            </View>
            {pet.archived_at ? (
              <Copy>Archived profiles are read-only.</Copy>
            ) : (
              <Action
                danger
                label="Archive pet"
                onPress={() => show("Archive pet")}
              />
            )}
          </>
        )}
        {pet && page === "Archive pet" && (
          <>
            <Copy>
              Archive {pet.name}? You can still read past records. Active shares
              will end and you won’t be able to make changes.
            </Copy>
            <Button
              label="Confirm archive"
              onPress={() =>
                run(async () => {
                  const saved = await store.archive(pet.id, pet.revision);
                  list(pets.map((p) => (p.id === saved.id ? saved : p)));
                  home();
                  tell("Pet archived.");
                })
              }
            />
            <Action label="Cancel" onPress={back} />
          </>
        )}
        {pet && page === "Health records" && (
          <>
            <Copy>{pet.name} · Private care history</Copy>
            {!file.records.length && <Copy>No entries yet.</Copy>}
            {file.records.map((r) => (
              <View key={r.id} style={styles.card}>
                <Text style={ui.label}>
                  {labels[r.kind]} ·{" "}
                  {new Date(r.created_at).toLocaleDateString()}
                </Text>
                <Copy>{r.details}</Copy>
              </View>
            ))}
            {!pet.archived_at && (
              <>
                <Text style={styles.heading}>Add an entry</Text>
                <View style={styles.wrap}>
                  {kinds.map((k) =>
                    option(labels[k], k === kind, () => choose(k)),
                  )}
                </View>
                <Input title="Details" value={details} set={edit} />
                <Button
                  label="Save record"
                  disabled={!details.trim() || busy}
                  onPress={() =>
                    run(async () => {
                      await store.add(pet.id, kind, details);
                      edit("");
                      await view(pet, "Health records");
                      tell("Record saved.");
                    })
                  }
                />
                <Action
                  label="Sharing & privacy"
                  onPress={() => run(() => view(pet, "Sharing & privacy"))}
                />
              </>
            )}
          </>
        )}
        {pet && page === "Sharing & privacy" && (
          <>
            <Copy>
              Only the records you select will be shared. New entries stay
              private.
            </Copy>
            {file.shares.map((a) => {
              const v = file.team.find((t) => t.id === a.assignment_id);
              return (
                <View key={a.id} style={styles.card}>
                  <Text style={styles.heading}>
                    {v ? v.vet + " · " + v.clinic : "Assignment unavailable"}
                  </Text>
                  <Copy>Until {new Date(a.expires_at).toLocaleString()}</Copy>
                  {a.consent_items.map((i) => (
                    <Copy key={i.record_id}>
                      {file.records.find((r) => r.id === i.record_id)?.details}
                    </Copy>
                  ))}
                  <Action
                    danger
                    label="Revoke access"
                    onPress={() =>
                      run(async () => {
                        await store.revoke(pet.id, a.id);
                        await view(pet, "Sharing & privacy");
                        tell("Access revoked.");
                      })
                    }
                  />
                </View>
              );
            })}
            <Copy small>
              Revoking stops future access. It can’t recall copies already made.
            </Copy>
            {!file.team.length ? (
              <Copy>No vet is currently assigned to {pet.name}.</Copy>
            ) : !file.records.length ? (
              <Copy>Add a health record before sharing.</Copy>
            ) : (
              <>
                <Text style={styles.heading}>Choose a vet</Text>
                {file.team.map((v) =>
                  option(v.vet + " · " + v.clinic, v.id === vet, () =>
                    assign(v.id),
                  ),
                )}
                <View style={styles.card}>
                  {file.records.map((r) => (
                    <Toggle
                      key={r.id}
                      label={labels[r.kind] + " · " + r.details}
                      on={items.includes(r.id)}
                      toggle={() =>
                        pick(
                          items.includes(r.id)
                            ? items.filter((i) => i !== r.id)
                            : [...items, r.id],
                        )
                      }
                    />
                  ))}
                </View>
                <Text style={ui.label}>Allow access for</Text>
                <View style={styles.wrap}>
                  {[1, 7, 30].map((d) =>
                    option(d === 1 ? "1 day" : d + " days", d === days, () =>
                      duration(d),
                    ),
                  )}
                </View>
                <Button
                  label="Review access"
                  disabled={!assigned || !days || !items.length}
                  onPress={() => show("Review access")}
                />
              </>
            )}
          </>
        )}
        {pet && page === "Review access" && assigned && (
          <>
            <View style={styles.card}>
              <Text style={styles.heading}>{assigned.vet}</Text>
              <Copy>
                {assigned.clinic} · {days} {days === 1 ? "day" : "days"}
              </Copy>
              {file.records
                .filter((r) => items.includes(r.id))
                .map((r) => (
                  <Copy key={r.id}>
                    {labels[r.kind]} · {r.details}
                  </Copy>
                ))}
            </View>
            <Button
              label="Share with vet"
              disabled={busy}
              onPress={() =>
                run(async () => {
                  await store.share(pet.id, vet, items, days);
                  assign("");
                  pick([]);
                  duration(0);
                  await view(pet, "Sharing & privacy");
                  tell("Access granted.");
                })
              }
            />
          </>
        )}
        {page === "Settings" &&
          row("Request account deletion", "lock", () =>
            show("Request deletion"),
          )}
        {page === "Request deletion" && (
          <>
            <Copy>
              Access ends on all devices when your request is accepted. Some
              records may need to be retained. Permanent erasure is disabled
              during development.
            </Copy>
            {!demo && (
              <Input
                title="Current password"
                secret
                value={password}
                set={verify}
              />
            )}
            <Toggle
              label={
                demo
                  ? "Simulate a deletion request"
                  : "I understand I’ll lose access immediately."
              }
              on={confirm}
              toggle={() => agree(!confirm)}
            />
            <Button
              label="Confirm request"
              disabled={!confirm || (!demo && !password) || busy}
              onPress={() =>
                run(async () => {
                  const value = password;
                  verify("");
                  const result = await store.depart(value);
                  receipt(
                    result.ref +
                      (result.signOutPending
                        ? " · Access locked. Sign-out still pending."
                        : ""),
                  );
                })
              }
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}
