import { Reviews } from "./Reviews";
import { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { Action, Copy, Input, SearchField, Toggle, s } from "../Kit";
import { FilterButton } from "./Filters";
import { Choice, money } from "../marketplace/ShopKit";
import { milo, type Pet } from "../model";
import {
  score,
  checkBooking,
  clinics,
  dayLabel,
  findClinics,
  defaults,
  permitted,
  slots,
  supports,
  type Visit,
  type Clinic,
} from "./model";

type Page =
  | "Clinics"
  | "Clinic details"
  | "All reviews"
  | "Veterinarian"
  | "Choose a time"
  | "Visit details"
  | "Review booking"
  | "My appointments"
  | "Appointment"
  | "Reschedule"
  | "Cancel visit"
  | "Video visit"
  | "Rate visit";
const policy =
  "Sample policy · Reschedule at no cost or cancel for a full refund before the visit.";
const styles = StyleSheet.create({
  wrap: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  panel: { borderRadius: 22, padding: 18, gap: 10, backgroundColor: c.ivory },
  heading: { ...ui.heading, fontSize: 18 },
  link: { ...ui.label, color: c.plum },
  badge: { ...s.center, width: 48, height: 48, borderRadius: 16 },
});
function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={styles.heading}>
      {children}
    </Text>
  );
}
function ClinicName({ x }: { x: Clinic }) {
  return (
    <View style={[s.row, { gap: 12 }]}>
      <View
        style={[
          styles.badge,
          {
            backgroundColor:
              x === clinics[0] ? c.blush : x === clinics[1] ? c.lilac : c.plum,
          },
        ]}
      >
        <Icon
          name={
            x === clinics[0] ? "clinic" : x === clinics[1] ? "paw" : "heart"
          }
          color={x === clinics[2] ? c.surface : c.plum}
          width={26}
        />
      </View>
      <View style={[s.fill, { gap: 4 }]}>
        <Text style={[ui.heading, { fontSize: 17 }]}>{x.name}</Text>
        <Text style={s.small}>
          {x.area} · ★ {score(x).average.toFixed(1)} ({score(x).count}) ·
          Verified
        </Text>
      </View>
    </View>
  );
}
const first = clinics[0]!;
const sample: Visit = {
  id: 1,
  clinic: first,
  pet: milo.id,
  mode: "In person",
  date: dayLabel(-7),
  time: "11:30",
  reason: "Annual check-up",
  status: "Completed",
};
export function useClinics(seed: boolean, top: () => void, profile = false) {
  const [page, setPage] = useState<Page>(
    profile ? "Clinic details" : "Clinics",
  );
  const [reports, flag] = useState<string[]>([]);
  const [visits, save] = useState<Visit[]>(
    seed
      ? [
          {
            ...sample,
            id: 2,
            date: dayLabel(1),
            time: "09:00",
            status: "Confirmed",
            reason: "Routine check-up",
          },
          sample,
        ]
      : [],
  );
  const [draft, set] = useState<Visit>({
    ...sample,
    id: visits.length + 1,
    date: dayLabel(1),
    time: "",
    reason: "",
    status: "Confirmed",
  });
  const [query, search] = useState(""),
    [criteria, apply] = useState(defaults),
    [review, write] = useState(""),
    [filters, expand] = useState(false);
  const [consent, agree] = useState(false),
    [expires, hold] = useState(0),
    [error, warn] = useState(""),
    [payment, pay] = useState("Success"),
    [stars, rate] = useState(0);
  function go(next: Page) {
    top();
    warn("");
    setPage(next);
    agree(false);
    pay("Success");
    rate(0);
    write("");
  }
  function back() {
    const parent: Partial<Record<Page, Page>> = {
      "All reviews": "Clinic details",
      Veterinarian: "Clinic details",
      "Choose a time": "Veterinarian",
      "Visit details": "Choose a time",
      "Review booking": "Visit details",
      Appointment: "My appointments",
      "Cancel visit": "Appointment",
      Reschedule: "Appointment",
      "Rate visit": "Appointment",
      "Video visit": "Appointment",
    };
    if (page === "Reschedule")
      set(visits.find((v) => v.id === draft.id) ?? draft);
    go(parent[page] ?? "Clinics");
  }
  return {
    reports,
    flag,
    page,
    go,
    back,
    visits,
    save,
    draft,
    set,
    query,
    search,
    criteria,
    apply,
    review,
    write,
    filters,
    expand,
    consent,
    agree,
    expires,
    hold,
    error,
    warn,
    payment,
    pay,
    stars,
    rate,
  };
}
type Care = ReturnType<typeof useClinics>;
export function CareHeader({ care }: { care: Care }) {
  return (
    <View style={[s.row, s.line, { padding: 6 }]}>
      <Action label="Back" icon="back" onPress={care.back} />
      <Text accessibilityRole="header" style={[ui.heading, s.fill]}>
        {care.page}
      </Text>
      <Action
        label="Close clinics"
        icon="close"
        onPress={() => care.go("Clinics")}
      />
    </View>
  );
}
function Hold({ expires }: { expires: number }) {
  const [now, tick] = useState(Date.now);
  const expired = now >= expires;
  useEffect(() => {
    if (expired) return;
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [expired]);
  const n = Math.max(0, Math.ceil((expires - now) / 1000));
  return (
    <Text style={styles.link}>
      {n
        ? "Time held for " +
          Math.floor(n / 60) +
          ":" +
          String(n % 60).padStart(2, "0")
        : "Hold expired · Choose a new time"}
    </Text>
  );
}
export function Clinics({
  care,
  pets,
  addPet,
  emergency,
}: {
  care: Care;
  pets: Pet[];
  addPet: () => void;
  emergency: () => void;
}) {
  const {
    page,
    go,
    visits,
    save,
    draft: v,
    set,
    query,
    search,
    criteria,
    apply,
    review,
    write,
    expand,
    consent,
    agree,
    expires,
    hold,
    error,
    warn,
    payment,
    pay,
    stars,
    rate,
  } = care;
  const [expired, expire] = useState(false);
  useEffect(() => {
    expire(false);
    if (page !== "Review booking") return;
    const timer = setTimeout(
      () => expire(true),
      Math.max(0, expires - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [expires, page]);
  const x = v.clinic;
  const pet = pets.find((p) => p.id === v.pet);
  const mine = visits.filter((a) => pets.some((p) => p.id === a.pet));
  const days = [1, 2, 3].map(dayLabel);
  const upcoming = mine
    .filter((a) =>
      ["Pending payment", "Confirmed", "In progress"].includes(a.status),
    )
    .sort(
      (a, b) =>
        days.indexOf(a.date) - days.indexOf(b.date) ||
        a.time.localeCompare(b.time),
    )[0];
  const results = findClinics(query, criteria);

  const times = slots(x, v.date, visits);
  const eligible = pets.filter((p) => supports(x, p));
  function change(patch: Partial<Visit>) {
    warn("");
    set({ ...v, ...patch });
  }
  function update(patch: Partial<Visit>) {
    const updated = { ...v, ...patch };
    save([updated, ...visits.filter((a) => a.id !== updated.id)]);
    set(updated);
    go("Appointment");
  }
  function choose(clinic: Clinic) {
    set({
      id: visits.length + 1,
      clinic,
      mode: clinic.modes.find((m) => m === criteria.mode) ?? clinic.modes[0],
      date: days.find((d) => slots(clinic, d, visits).length) ?? days[0]!,
      time: "",
      reason: "",
      pet: pets.find((p) => supports(clinic, p))?.id ?? 0,
      status: "Confirmed",
    });
    go("Clinic details");
  }
  function reset() {
    search("");
    apply(defaults);
    expand(false);
  }
  function checkout() {
    const message = checkBooking(v, pets, visits, consent, expires);
    if (message) return warn(message);
    if (payment === "Declined")
      return warn(
        "Payment declined. No charge was made. Try another sample outcome.",
      );
    update({ status: payment === "Pending" ? "Pending payment" : "Confirmed" });
  }
  const summary = (
    <View style={styles.panel}>
      <ClinicName x={x} />
      <Copy>
        {x.vet} · {v.mode}
      </Copy>
      <Text style={styles.link}>
        {v.date} · {v.time} WAT
      </Text>
      <Copy>
        {pet?.name} · {v.reason}
      </Copy>
      <Text style={ui.label}>Consultation fee · {money(x.fee)}</Text>
    </View>
  );
  const reviews = (
    <Reviews
      key={page + x.name}
      x={x}
      all={page === "All reviews"}
      open={() => go("All reviews")}
      reports={care.reports}
      report={(id) => care.flag((prev) => [...prev, id])}
    />
  );
  function content() {
    switch (page) {
      case "Clinics":
        return (
          <>
            <View style={s.row}>
              <View style={s.fill}>
                <SearchField
                  label="Search clinics or areas"
                  value={query}
                  onChangeText={search}
                />
              </View>
              <FilterButton care={care} />
            </View>
            <Action
              label="My appointments"
              onPress={() => go("My appointments")}
              style={{
                backgroundColor: c.lilac,
                borderRadius: 20,
                padding: 16,
                gap: 12,
              }}
            >
              <Icon name="clinic" width={27} />
              <View style={[s.fill, { gap: 3 }]}>
                <Text style={[styles.link, { fontSize: 17 }]}>
                  My appointments
                </Text>
                <Copy small>
                  {upcoming
                    ? upcoming.date +
                      " · " +
                      upcoming.time +
                      " · " +
                      upcoming.status
                    : "Upcoming visits and past care"}
                </Copy>
              </View>
              <Icon name="next" width={18} />
            </Action>
            <View
              style={[
                s.row,
                { justifyContent: "space-between", flexWrap: "wrap" },
              ]}
            >
              <Heading>Clinics in Lagos</Heading>
              <Copy small>
                {results.length} {results.length === 1 ? "result" : "results"}
              </Copy>
            </View>
            {!results.length && (
              <View style={styles.panel}>
                <Heading>No clinics found</Heading>
                <Copy>Try another area or change your filters.</Copy>
                <Button label="Clear search and filters" onPress={reset} />
              </View>
            )}
            {results.map((clinic) => {
              const next = days.find((d) => slots(clinic, d, visits).length);
              return (
                <View key={clinic.name} style={[ui.card, { gap: 13 }]}>
                  <ClinicName x={clinic} />
                  <View style={{ gap: 3 }}>
                    <Text style={ui.label}>
                      {clinic.vet} · {clinic.specialty}
                    </Text>
                    <Copy small>
                      {clinic.species.join(", ")} · {clinic.modes.join(" or ")}
                    </Copy>
                  </View>
                  <View
                    style={[
                      s.row,
                      {
                        borderTopWidth: 1,
                        borderColor: c.line,
                        paddingTop: 12,
                        flexWrap: "wrap",
                      },
                    ]}
                  >
                    <View style={{ flexGrow: 1, gap: 3 }}>
                      <Text
                        style={[ui.heading, { fontSize: 18, color: c.plum }]}
                      >
                        {money(clinic.fee)}
                      </Text>
                      <Copy small>
                        {next
                          ? (next === days[0]
                              ? "Tomorrow"
                              : next.split(",")[0]) +
                            " · " +
                            slots(clinic, next, visits)[0]
                          : "Fully booked"}
                      </Copy>
                    </View>
                    <Button
                      label="View clinic"
                      onPress={() => choose(clinic)}
                    />
                  </View>
                </View>
              );
            })}
            <Copy small>
              Fictional clinics, credentials, ratings and prices. No clinic is
              contacted.
            </Copy>
          </>
        );
      case "All reviews":
        return reviews;
      case "Clinic details":
      case "Veterinarian":
        return (
          <>
            <View style={styles.panel}>
              <ClinicName x={x} />
              <Copy>
                {x.address}, {x.area}, Lagos
              </Copy>
              <Copy small>
                {x.species.join(", ")} · {x.modes.join(" or ")}
              </Copy>
            </View>
            <Heading>
              {page === "Veterinarian" ? "About your vet" : "Meet the vet"}
            </Heading>
            <View style={ui.card}>
              <Text style={ui.title}>{x.vet}</Text>
              <Text style={styles.link}>DVM · {x.specialty}</Text>
              <Copy small>Veterinarian rating · ★ {x.vetRating}</Copy>
              <Copy small>Registered veterinarian · Sample credentials</Copy>
              {page === "Veterinarian" && (
                <Copy>
                  Visits include time to discuss your pet’s history, concerns
                  and next steps.
                </Copy>
              )}
            </View>
            <Heading>Consultation</Heading>
            <Copy>30 minutes · {money(x.fee)}</Copy>
            {page === "Veterinarian" && (
              <>
                <View style={styles.wrap}>
                  {x.modes.map((m) => (
                    <Choice
                      key={m}
                      label={m}
                      active={v.mode === m}
                      press={() => change({ mode: m })}
                    />
                  ))}
                </View>
                {v.mode === "Video" && (
                  <Copy small>
                    Video visits are for routine care. Your vet may recommend an
                    in-person visit.
                  </Copy>
                )}
              </>
            )}
            {page === "Clinic details" ? (
              reviews
            ) : (
              <Button
                label="View availability"
                onPress={() => go("Choose a time")}
              />
            )}
          </>
        );
      case "Choose a time":
      case "Reschedule":
        return (
          <>
            <Heading>{x.vet}</Heading>
            <Copy>
              {v.mode} · 30 minutes · {money(x.fee)}
            </Copy>
            <Heading>Choose a date</Heading>
            <View style={styles.wrap}>
              {days.map((d) => (
                <Choice
                  key={d}
                  label={d
                    .split(",")
                    .slice(0, 2)
                    .join(",")
                    .replace(/ \d{4}$/, "")}
                  active={d === v.date}
                  press={() => change({ date: d, time: "" })}
                />
              ))}
            </View>
            <Heading>Available times · WAT</Heading>
            <View style={styles.wrap}>
              {times.map((t) => (
                <Choice
                  key={t}
                  label={t}
                  active={v.time === t}
                  press={() => change({ time: t })}
                />
              ))}
            </View>
            {!times.length && (
              <Copy>
                No available appointments. Try another date or veterinarian.
              </Copy>
            )}
            {page === "Reschedule" ? (
              <>
                <Copy small>
                  Your original time stays booked until you confirm the change.
                </Copy>
                <Button
                  label="Confirm new time"
                  disabled={!times.includes(v.time)}
                  onPress={() => {
                    if (
                      permitted(v, pets, "Manage") &&
                      slots(x, v.date, visits).includes(v.time)
                    )
                      update({});
                    else warn("This slot is no longer available.");
                  }}
                />
              </>
            ) : (
              <Button
                label="Continue"
                disabled={!times.includes(v.time)}
                onPress={() => go("Visit details")}
              />
            )}
          </>
        );
      case "Visit details":
        return (
          <>
            <Heading>Who is this visit for?</Heading>
            {eligible.map((p) => (
              <Button
                key={p.id}
                label={p.name + " · " + p.species}
                selected={p.id === v.pet}
                onPress={() => change({ pet: p.id })}
              />
            ))}
            {!eligible.length && (
              <Copy>
                This clinic sees {x.species.join(", ")}. Add a matching sample
                pet or choose another clinic.
              </Copy>
            )}
            <Button secondary label="Add a pet" onPress={addPet} />
            <Input
              label="Reason for visit"
              lines={3}
              value={v.reason}
              set={(reason) => change({ reason })}
            />
            <Copy small>
              Use fictional details only. Scan reports stay private.
            </Copy>
            <Button
              label="Review booking"
              disabled={!pet || !supports(x, pet) || !v.reason.trim()}
              onPress={() => {
                if (!times.includes(v.time))
                  return warn("This slot is no longer available.");
                hold(Date.now() + 300000);
                go("Review booking");
              }}
            />
          </>
        );
      case "Review booking":
        return (
          <>
            {summary}
            <Hold expires={expires} />
            <Copy small>{policy}</Copy>
            <Toggle
              label="Share pet details and visit reason with this vet"
              on={consent}
              toggle={() => agree(!consent)}
            />
            <Heading>Simulated payment</Heading>
            <Copy small>No real payment or appointment will be made.</Copy>
            <View style={styles.wrap}>
              {["Success", "Pending", "Declined"].map((a) => (
                <Choice
                  key={a}
                  label={a}
                  active={payment === a}
                  press={() => {
                    pay(a);
                    warn("");
                  }}
                />
              ))}
            </View>
            {!!error && (
              <Text
                accessibilityRole="alert"
                style={[ui.label, { color: c.error }]}
              >
                {error}
              </Text>
            )}
            <Button
              label={"Confirm and pay " + money(x.fee)}
              disabled={!consent || expired || expires <= Date.now()}
              onPress={checkout}
            />
            <Action
              label="Change time"
              onPress={() => {
                change({ time: "" });
                go("Choose a time");
              }}
            />
            {!expired && (
              <Action label="Simulate expired hold" onPress={() => hold(0)} />
            )}
          </>
        );
      case "My appointments":
        return (
          <>
            {!mine.length && (
              <Copy>
                No visits yet. Choose a clinic to book your first visit.
              </Copy>
            )}
            {mine.map((a) => (
              <View key={a.id} style={ui.card}>
                <Text style={styles.link}>
                  {a.status} · {pets.find((p) => p.id === a.pet)?.name}
                </Text>
                <Heading>{a.clinic.name}</Heading>
                <Copy>
                  {a.date} · {a.time} WAT
                </Copy>
                <Button
                  secondary
                  label="View appointment"
                  onPress={() => {
                    set(a);
                    go("Appointment");
                  }}
                />
              </View>
            ))}
            <Button label="Find a clinic" onPress={() => go("Clinics")} />
          </>
        );
      case "Appointment":
        return (
          <>
            <Text accessibilityRole="header" style={ui.title}>
              {v.status === "Confirmed"
                ? "Your appointment is confirmed."
                : v.status === "Refund pending"
                  ? "Cancelled · Refund pending"
                  : v.status}
            </Text>
            <Copy small>Preview only · No real booking or payment.</Copy>
            {summary}
            {v.mode === "In person" && (
              <Copy>
                {x.address}, {x.area}, Lagos
              </Copy>
            )}
            {v.status === "Pending payment" && (
              <>
                <Copy>Awaiting payment confirmation. Don’t pay again.</Copy>
                <Button
                  label="Simulate payment confirmation"
                  onPress={() => update({ status: "Confirmed" })}
                />
              </>
            )}
            {permitted(v, pets, "Join") && (
              <Button
                label="Join consultation"
                onPress={() => go("Video visit")}
              />
            )}
            {permitted(v, pets, "Manage") && (
              <>
                <Button
                  secondary
                  label="Reschedule"
                  onPress={() => {
                    change({ time: "" });
                    go("Reschedule");
                  }}
                />
                <Action
                  danger
                  label="Cancel appointment"
                  onPress={() => go("Cancel visit")}
                />
              </>
            )}
            {v.status === "Refund pending" && (
              <Button
                label="Simulate refund"
                onPress={() => update({ status: "Refunded" })}
              />
            )}
            {v.status === "Completed" && (
              <View style={styles.panel}>
                <Heading>Visit summary</Heading>
                <Copy>
                  Annual check-up completed. The clinic recorded {pet?.name}’s
                  weight and discussed your questions.
                </Copy>
                <Copy small>Sample summary released by {x.vet}</Copy>
                {v.stars && (
                  <Text style={ui.label}>Your rating · {v.stars}/5</Text>
                )}
                {!!v.review && <Copy>{v.review}</Copy>}
              </View>
            )}
            {permitted(v, pets, "Review") && (
              <Button label="Rate visit" onPress={() => go("Rate visit")} />
            )}
            <Button
              secondary
              label="My appointments"
              onPress={() => go("My appointments")}
            />
          </>
        );
      case "Cancel visit":
        return (
          <>
            <Heading>Cancel this appointment?</Heading>
            {summary}
            <Copy>{policy}</Copy>
            <Button
              label="Keep appointment"
              onPress={() => go("Appointment")}
            />
            <Action
              label="Yes, cancel appointment"
              danger
              onPress={() => {
                if (permitted(v, pets, "Manage"))
                  update({ status: "Refund pending" });
              }}
            />
          </>
        );
      case "Video visit":
        return (
          <>
            <Heading>Video waiting room</Heading>
            <Copy>
              {x.vet} · {pet?.name}
            </Copy>
            <Copy>
              This is a sample waiting room. No call, camera, microphone or
              recording is active.
            </Copy>
            <Button
              secondary
              label="Leave waiting room"
              onPress={() => go("Appointment")}
            />
          </>
        );
      case "Rate visit":
        return (
          <>
            <Heading>How was your visit?</Heading>
            <Copy>
              {x.name} · {x.vet}
            </Copy>
            <View style={styles.wrap}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Choice
                  key={n}
                  label={n + " ★"}
                  active={stars === n}
                  press={() => rate(n)}
                />
              ))}
            </View>
            <Input
              label="Review (optional)"
              lines={3}
              value={review}
              set={write}
            />
            <Copy small>
              Share how the visit went. Leave out personal and medical details.
              Only you can see this preview.
            </Copy>
            <Button
              label="Submit rating"
              disabled={!stars}
              onPress={() => {
                if (permitted(v, pets, "Review"))
                  update({ stars, review: review.trim() });
              }}
            />
          </>
        );
    }
  }
  return (
    <View style={[s.pad, { paddingTop: 6 }]}>
      <Action
        label="Emergency help"
        danger
        onPress={emergency}
        style={{
          backgroundColor: c.errorBg,
          borderRadius: 14,
          paddingHorizontal: 12,
        }}
      >
        <Icon name="alert" color={c.urgent} width={18} />
        <Text style={[s.small, s.fill, { color: c.urgent }]}>
          Pendoya is not an emergency service.
        </Text>
        <Icon name="next" color={c.urgent} width={16} />
      </Action>
      {content()}
      {page !== "Review booking" && !!error && (
        <Text accessibilityRole="alert" style={[ui.label, { color: c.error }]}>
          {error}
        </Text>
      )}
    </View>
  );
}
