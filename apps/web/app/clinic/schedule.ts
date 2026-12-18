// Fixed preview week. Day numbers and half-hour slots are local to Lagos.
export const clinic = "Clover Animal Care";
export const days = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"].map(
  (weekday, i) => ({
    weekday,
    number: 18 + i,
    label: weekday + " " + (18 + i) + " Dec",
  }),
);
export const vets = [
  { name: "Dr Amara Bello", initials: "AB", video: true },
  { name: "Dr Femi Adeyemi", initials: "FA", video: false },
  { name: "Dr Zainab Musa", initials: "ZM", video: true },
];
export const times = Array.from(
  { length: 16 },
  (_, i) =>
    String(9 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00"),
);
export type Role = "Manager" | "View only";
export type Slot = { day: number; vet: number; time: string };
export type Visit = Slot & {
  id: number;
  clinic: string;
  pet: string;
  owner: string;
  species: string;
  mode: "Video" | "In person";
  cancelled: boolean;
  history: string[];
};
function sample(
  id: number,
  pet: string,
  species: string,
  owner: string,
  vet: number,
  time: string,
  video = false,
  day = 0,
): Visit {
  return {
    id,
    pet,
    species,
    owner,
    vet,
    day,
    time,
    clinic,
    mode: video ? "Video" : "In person",
    cancelled: false,
    history: [],
  };
}
export const visits = [
  sample(101, "Milo", "Dog", "Ada Okafor", 0, "09:00"),
  sample(102, "Luna", "Cat", "Sade King", 1, "09:00"),
  sample(103, "Ziggy", "Dog", "Teni James", 2, "09:30", true),
  sample(104, "Nala", "Cat", "Chi Eze", 0, "10:00", true),
  sample(105, "Biscuit", "Dog", "Ife Dada", 1, "10:30"),
  sample(106, "Pepper", "Cat", "Ayo Obi", 2, "10:30"),
  sample(107, "Coco", "Dog", "Nora Cole", 1, "11:00"),
  sample(108, "Simba", "Cat", "Ola Ajayi", 0, "11:30"),
  sample(109, "Teddy", "Dog", "Ife Balogun", 2, "12:00", true),
  sample(110, "Ruby", "Dog", "Mina Ade", 0, "15:00"),
  sample(111, "Zuri", "Cat", "Kemi Bello", 1, "14:30"),
  sample(112, "Sunny", "Dog", "Ari James", 2, "16:00"),
  sample(113, "Bolu", "Dog", "Fola Martins", 0, "09:00", false, 1),
  sample(114, "Mimi", "Cat", "Toni David", 2, "10:30", true, 1),
  sample(115, "Benji", "Dog", "Ope Ali", 1, "14:00", false, 3),
  sample(116, "Mocha", "Cat", "Tara Nwosu", 0, "11:30", true, 4),
];
export function blocked({ vet, day, time }: Slot) {
  if (!vets[vet] || !days[day] || day === 2 || !times.includes(time))
    return "Closed";
  if (day === 1 && time >= "13:00") return "Closed";
  if (day === 3 && vet === 2) return "Away";
  if (time === "13:00" || time === "13:30") return "Break";
  return "";
}
export function available(list: Visit[], slot: Slot) {
  return (
    !blocked(slot) &&
    !list.some(
      (v) =>
        v.clinic === clinic &&
        !v.cancelled &&
        v.day === slot.day &&
        v.vet === slot.vet &&
        v.time === slot.time,
    )
  );
}
export function describe(slot: Slot) {
  return (
    days[slot.day]!.label + " · " + slot.time + " WAT · " + vets[slot.vet]!.name
  );
}
export type Change =
  | { kind: "cancel"; reason: string }
  | { kind: "move"; slot: Slot; consent: boolean; reason: string };
export function change(
  list: Visit[],
  id: number,
  role: Role,
  edit: Change,
): { error: string } | { value: Visit } {
  const v = list.find((v) => v.id === id && v.clinic === clinic);
  if (role !== "Manager" || !v)
    return { error: "You don’t have access to change this appointment." };
  if (v.cancelled)
    return { error: "This appointment has already been cancelled." };
  if (!edit.reason.trim()) return { error: "Enter a reason for this change." };
  const entry = "Manager · " + edit.reason.trim();
  if (edit.kind === "cancel")
    return {
      value: {
        ...v,
        cancelled: true,
        history: ["Cancelled · " + describe(v) + " · " + entry, ...v.history],
      },
    };
  const to = edit.slot;
  if (!available(list, to))
    return { error: "This slot is unavailable. Choose another time." };
  if (v.mode === "Video" && !vets[to.vet]?.video)
    return { error: "Choose a vet who offers video visits." };
  if (to.vet !== v.vet && !edit.consent)
    return { error: "Confirm the owner agreed to a different vet." };
  return {
    value: {
      ...v,
      day: to.day,
      time: to.time,
      vet: to.vet,
      history: [
        describe(v) +
          " → " +
          describe(to) +
          (to.vet !== v.vet ? " · Owner consent recorded" : "") +
          " · " +
          entry,
        ...v.history,
      ],
    },
  };
}
