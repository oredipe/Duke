import { useRef, useState, useLayoutEffect } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors as c } from "@duke/design";
import { Icon, ui, Button } from "../ui/Grove";
import { Action, Copy, Input, pictures, s } from "./Kit";
import { ageLabel, suggestions, upcoming, type Reminder } from "./dashboard";
import { dayLabel, type Visit } from "./clinics/model";
import { Photo, money } from "./marketplace/ShopKit";
import { price } from "./marketplace/model";
import type { Details } from "./identity";
import type { Pet, Post } from "./model";

const styles = StyleSheet.create({
  heading: { ...ui.heading, fontSize: 19, letterSpacing: -0.5 },
  line: { ...s.row, justifyContent: "space-between" },
  title: { ...ui.title, fontSize: 27, letterSpacing: -0.9, color: c.ink },
  hero: {
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: c.plum,
    minHeight: 196,
    justifyContent: "flex-end",
    padding: 18,
  },
  chip: { ...s.center, width: 48, height: 48, borderRadius: 17 },
  panel: { borderRadius: 20, padding: 16, gap: 10, backgroundColor: c.subtle },
});
function Heading({ label }: { label: string }) {
  return (
    <Text accessibilityRole="header" style={styles.heading}>
      {label}
    </Text>
  );
}
function PetCards({
  pets,
  selected,
  setPet,
  info,
  edit,
  reduce,
}: {
  pets: Pet[];
  selected: Pet;
  setPet: (id: number) => void;
  info: Record<number, Details>;
  edit: (p: Pet) => void;
  reduce: boolean;
}) {
  const [width, measure] = useState(0);
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const initialX = useRef(0);
  initialX.current = width * pets.indexOf(selected);
  const key = width + "-" + pets.map((p) => p.id).join("-");
  useLayoutEffect(() => {
    ref.current?.scrollTo({ x: initialX.current, animated: false });
  }, [key]);
  function move(index: number) {
    setPet(pets[index]!.id);
    ref.current?.scrollTo({ x: index * width, animated: !reduce });
  }
  return (
    <View
      style={{ gap: 7 }}
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
    >
      {!!width && (
        <ScrollView
          key={key}
          ref={ref}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={(e) => {
            const x = e.nativeEvent.contentOffset.x;
            const i = Math.round(x / width);
            const pet = pets[i];
            if (pet && pet.id !== selected.id && Math.abs(x - i * width) < 1)
              setPet(pet.id);
          }}
          onMomentumScrollEnd={(e) => {
            const target =
              pets[Math.round(e.nativeEvent.contentOffset.x / width)];
            if (target && target.id !== selected.id) setPet(target.id);
          }}
        >
          {pets.map((p) => {
            const data = info[p.id] ?? {};
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={"Edit " + p.name}
                key={p.id}
                onPress={() => edit(p)}
                style={[styles.hero, { width }]}
              >
                {p.photo ? (
                  <Image
                    source={pictures[p.photo]}
                    style={{
                      position: "absolute",
                      width: "100%",
                      height:
                        p.photo === "jump" || p.photo === "sofa"
                          ? width
                          : "100%",
                      left: 0,
                      top: p.photo === "sofa" ? -width * 0.025 : 0,
                    }}
                  />
                ) : (
                  <View style={{ position: "absolute", top: 30, right: 24 }}>
                    <Icon name="paw" color={c.peach} width={86} />
                  </View>
                )}
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    {
                      backgroundImage:
                        "linear-gradient(180deg, rgba(20,9,26,0.01) 20%, rgba(20,9,26,0.12) 46%, rgba(20,9,26,0.9) 100%)",
                    },
                  ]}
                />
                <View
                  style={[
                    s.center,
                    {
                      position: "absolute",
                      top: 14,
                      right: 14,
                      borderRadius: 20,
                      width: 34,
                      height: 34,
                      backgroundColor: "#FFFFFFEF",
                    },
                  ]}
                >
                  <Icon name="pencil" width={17} />
                </View>
                <Text
                  style={[styles.title, { color: c.surface, fontSize: 30 }]}
                >
                  {p.name}
                </Text>
                <Text style={[ui.label, { color: c.surface, lineHeight: 21 }]}>
                  {[
                    p.breed.trim() || p.species,
                    data.Sex,
                    ageLabel(data.Birthday),
                    data.Weight?.trim() &&
                      data.Weight + " " + (data.unit ?? "kg"),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      {pets.length > 1 && (
        <View style={[s.row, s.center, { gap: 0, marginVertical: -9 }]}>
          {pets.map((p, i) => (
            <Action
              key={p.id}
              label={"Show " + p.name}
              selected={p.id === selected.id}
              onPress={() => move(i)}
            >
              <View
                style={{
                  height: 6,
                  width: p.id === selected.id ? 30 : 12,
                  borderRadius: 4,
                  backgroundColor: p.id === selected.id ? c.terracotta : c.line,
                }}
              />
            </Action>
          ))}
        </View>
      )}
    </View>
  );
}
type Props = {
  orders: React.ReactNode;
  name: string;
  pets: Pet[];
  selected?: Pet;
  setPet: (id: number) => void;
  info: Record<number, Details>;
  edit: (p?: Pet) => void;
  reduce: boolean;
  visits: Visit[];
  visit: (v: Visit) => void;
  appointments: () => void;
  clinics: () => void;
  records: () => void;
  scan: () => void;
  shop: (id?: number) => void;
  changed: boolean;
  community: () => void;
  posts: Post[];
  post: (id: number) => void;
  manage: () => void;
  reminders: Reminder[];
  save: (r: Reminder[]) => void;
};
export function Dashboard({
  orders,
  name,
  pets,
  selected,
  setPet,
  info,
  edit,
  reduce,
  visits,
  visit,
  appointments,
  clinics,
  records,
  scan,
  shop,
  changed,
  community,
  posts,
  post,
  manage,
  reminders,
  save,
}: Props) {
  const [adding, add] = useState(false),
    [note, write] = useState("");
  const now = new Date(Date.now() + 3600000),
    hour = now.getUTCHours();
  const next = selected ? upcoming(visits, selected.id) : undefined;
  const picks = suggestions(selected);
  const highlights = posts
    .filter((p) => p.author !== "me" && !p.hidden && p.media.length)
    .slice(0, 3);
  const tasks = reminders.filter((r) => r.pet === selected?.id);
  const quick = [
    ["scan", "Scan pet", scan, c.blush],
    ["clinic", "Book vet", clinics, c.lilac],
    ["records", "Records", records, "#E3EFF9"],
    ["store", "Supplies", () => shop(), "#FFF0D4"],
  ] as const;
  return (
    <View
      style={{
        paddingHorizontal: 18,
        paddingTop: 6,
        paddingBottom: 32,
        gap: 20,
      }}
    >
      <View style={{ gap: 4 }}>
        <Text style={[s.small, { fontFamily: "InterBold" }]}>
          {now.toLocaleDateString("en-GB", {
            timeZone: "UTC",
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </Text>
        <Text style={styles.title} accessibilityRole="header">
          Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"},{" "}
          {name.trim().split(/\s+/)[0]}
        </Text>
      </View>
      {orders}
      {selected ? (
        <View style={{ gap: 8 }}>
          <PetCards
            pets={pets}
            selected={selected}
            setPet={(id) => {
              setPet(id);
              add(false);
              write("");
            }}
            info={info}
            edit={edit}
            reduce={reduce}
          />
          <View style={[styles.line, { marginTop: -7 }]}>
            <Heading label="Up next" />
            <Action label="All appointments" onPress={appointments} />
          </View>
          {next ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={"View appointment for " + selected.name}
              onPress={() => visit(next)}
              style={({ pressed }) => [
                styles.panel,
                s.row,
                {
                  backgroundColor: pressed ? c.blush : c.ivory,
                  borderWidth: 1,
                  borderColor: "#F3DED1",
                  gap: 12,
                },
              ]}
            >
              <View
                style={[
                  styles.chip,
                  { backgroundColor: c.peach, height: 60, width: 54 },
                ]}
              >
                <Text style={[ui.label, { fontSize: 12 }]}>
                  {next.date.split(" ")[2]?.toUpperCase()}
                </Text>
                <Text style={ui.heading}>{next.date.split(" ")[1]}</Text>
              </View>
              <View style={[s.fill, { gap: 3 }]}>
                <Text style={[ui.label, { fontSize: 16 }]}>
                  {next.clinic.vet}
                </Text>
                <Text style={s.small}>{next.clinic.name}</Text>
                <Text style={[ui.label, { fontSize: 13, color: c.plum }]}>
                  {next.date === dayLabel(1)
                    ? "Tomorrow"
                    : next.date === dayLabel(0)
                      ? "Today"
                      : next.date.split(",")[0]}{" "}
                  · {next.time} WAT · {next.mode}
                </Text>
              </View>
              <Icon name="next" width={18} />
            </Pressable>
          ) : (
            <View style={[styles.panel, s.row]}>
              <View style={s.fill}>
                <Copy>No upcoming visits for {selected.name}.</Copy>
              </View>
              <Action label="Find a vet" onPress={clinics} />
            </View>
          )}
        </View>
      ) : (
        <View style={[styles.panel, { backgroundColor: c.blush, padding: 20 }]}>
          <Icon name="paw" width={34} />
          <Heading label="Every pet lover belongs" />
          <Copy>
            Explore the community or add a pet to see reminders and upcoming
            visits here.
          </Copy>
          <Button label="Add a pet" onPress={() => edit()} />
          <Action label="Explore community" onPress={community} />
        </View>
      )}
      {selected && (
        <>
          <View style={{ gap: 14 }}>
            <Heading label="Quick actions" />
            <View style={styles.line}>
              {quick.map(([icon, label, press, color]) => (
                <Action
                  key={label}
                  label={label}
                  onPress={press}
                  style={[s.fill, { flexDirection: "column", gap: 7 }]}
                >
                  <View style={[styles.chip, { backgroundColor: color }]}>
                    <Icon name={icon} width={24} />
                  </View>
                  <Text
                    style={[ui.label, { fontSize: 13, textAlign: "center" }]}
                  >
                    {label}
                  </Text>
                </Action>
              ))}
            </View>
          </View>
          <View>
            <View style={styles.line}>
              <Heading label="Care reminders" />
              <Action
                label="Add reminder"
                onPress={() => add(true)}
                icon="plus"
              />
            </View>
            {adding && (
              <View style={styles.panel}>
                <Input label="Reminder for today" value={note} set={write} />
                <Button
                  disabled={!note.trim()}
                  label="Save reminder"
                  onPress={() => {
                    save([
                      ...reminders,
                      { pet: selected.id, title: note.trim(), done: false },
                    ]);
                    write("");
                    add(false);
                  }}
                />
                <Action
                  label="Cancel"
                  onPress={() => {
                    write("");
                    add(false);
                  }}
                />
              </View>
            )}
            {!adding && !tasks.length && (
              <Copy small>No reminders for today.</Copy>
            )}
            {tasks.map((t, i) => (
              <Pressable
                key={i}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: t.done }}
                onPress={() =>
                  save(
                    reminders.map((r) =>
                      r === t ? { ...r, done: !r.done } : r,
                    ),
                  )
                }
                style={[
                  s.row,
                  s.line,
                  { minHeight: 52, paddingVertical: 9, gap: 12 },
                ]}
              >
                <View
                  style={[
                    s.center,
                    {
                      width: 23,
                      height: 23,
                      borderRadius: 12,
                      borderWidth: 1.5,
                      borderColor: c.plum,
                      backgroundColor: t.done ? c.plum : c.surface,
                    },
                  ]}
                >
                  {t.done && <Icon name="check" color="white" width={16} />}
                </View>
                <Text
                  style={[
                    ui.body,
                    s.fill,
                    {
                      fontSize: 15,
                      textDecorationLine: t.done ? "line-through" : "none",
                    },
                  ]}
                >
                  {t.title}
                </Text>
              </Pressable>
            ))}
            <View style={styles.line}>
              <Action label="Manage pets" onPress={manage} />
              <Action label="Add a pet" onPress={() => edit()} />
            </View>
          </View>
        </>
      )}
      <View style={[styles.panel, { backgroundColor: c.lilac }]}>
        <Text style={[ui.label, { color: c.plum }]}>Pet care tip</Text>
        <Heading
          label={
            selected ? "Make the next visit easier" : "Getting to know a pet"
          }
        />
        <Copy>
          {selected
            ? "Keep " +
              selected.name +
              "’s records together and jot down questions for the vet before your visit."
            : "Ask the owner about a pet’s routine and favourite activities before you spend time together."}
        </Copy>
        <Action
          label={selected ? "Health records" : "Browse clinics"}
          onPress={selected ? records : clinics}
          style={{ alignSelf: "flex-start" }}
        />
      </View>
      {!!picks.length && (
        <View style={{ gap: 14 }}>
          <Heading
            label={selected ? "Picks for " + selected.name : "Popular supplies"}
          />
          <View style={[s.row, { alignItems: "flex-start", gap: 12 }]}>
            {picks.map((p) => {
              const variant = p.variants.findIndex((v) => v.stock > 0);
              return (
                <Action
                  key={p.id}
                  label={p.name}
                  onPress={() => shop(p.id)}
                  style={[
                    s.fill,
                    { flexDirection: "column", alignItems: "stretch" },
                  ]}
                >
                  <View
                    style={{
                      aspectRatio: 1,
                      borderRadius: 16,
                      overflow: "hidden",
                    }}
                  >
                    <Photo id={p.id} />
                  </View>
                  <Text style={ui.label}>{p.name}</Text>
                  <Text style={s.small}>
                    {money(price({ id: p.id, qty: 1, variant }, changed))}
                  </Text>
                </Action>
              );
            })}
          </View>
        </View>
      )}
      <View>
        <View style={styles.line}>
          <Heading label="Community" />
          <Action label="See more" onPress={community} />
        </View>
        <View style={s.row}>
          {highlights.map((p) => (
            <Action
              key={p.id}
              label={"Post by " + p.author}
              onPress={() => post(p.id)}
              style={[
                s.fill,
                { aspectRatio: 0.82, borderRadius: 15, overflow: "hidden" },
              ]}
            >
              <Image
                source={pictures[p.media[0]!.photo]}
                style={{ width: "100%", height: "100%" }}
              />
            </Action>
          ))}
        </View>
      </View>
    </View>
  );
}
