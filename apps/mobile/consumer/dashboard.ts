import { dayLabel, type Visit } from "./clinics/model";
import { catalogue } from "./marketplace/model";
import type { Pet } from "./model";

export function ageLabel(birth?: string, now = new Date()) {
  if (!birth) return "";
  const date = new Date(birth);
  if (!Number.isFinite(date.getTime()) || date > now) return "";
  const months =
    (now.getUTCFullYear() - date.getUTCFullYear()) * 12 +
    now.getUTCMonth() -
    date.getUTCMonth() -
    Number(now.getUTCDate() < date.getUTCDate());
  if (months < 1) return "Under 1 month";
  const years = Math.floor(months / 12);
  return years
    ? years + (years === 1 ? " year" : " years")
    : months + (months === 1 ? " month" : " months");
}
export function upcoming(visits: Visit[], petId: number) {
  const days = [0, 1, 2, 3].map(dayLabel);
  const now = new Date(Date.now() + 3600000).toISOString().slice(11, 16);
  return visits
    .filter(
      (v) =>
        v.pet === petId &&
        v.status === "Confirmed" &&
        days.includes(v.date) &&
        (v.date !== days[0] || v.time >= now),
    )
    .sort(
      (a, b) =>
        days.indexOf(a.date) - days.indexOf(b.date) ||
        a.time.localeCompare(b.time),
    )[0];
}
export function suggestions(pet?: Pet) {
  const kind = pet?.species.trim().toLowerCase();
  const species = kind === "dog" ? "Dogs" : kind === "cat" ? "Cats" : undefined;
  return catalogue
    .filter(
      (p) =>
        (!pet || (!!species && p.pets.includes(species))) &&
        p.variants.some((v) => v.stock > 0),
    )
    .slice(0, 2);
}
export type Reminder = { pet: number; title: string; done: boolean };
export const examples: Reminder[] = [
  { pet: 1, title: "Pack Milo’s vaccination card", done: false },
  { pet: 1, title: "Brush Milo’s coat", done: false },
  { pet: 2, title: "Clean Nala’s water bowl", done: false },
];
