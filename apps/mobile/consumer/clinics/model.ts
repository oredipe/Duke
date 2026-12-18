import type { Pet } from "../model";

export type Mode = "In person" | "Video";
export type Clinic = {
  name: string;
  area: string;
  address: string;
  species: string[];
  fee: number;
  rating: string;
  vet: string;
  specialty: string;
  modes: [Mode, ...Mode[]];
  active: boolean;
  approved: boolean;
  hours: string[];
};
export const clinics: Clinic[] = [
  {
    name: "Clover Animal Care",
    area: "Lekki",
    address: "12 Clover Lane",
    species: ["Dog", "Cat"],
    fee: 12000,
    rating: "4.9 (86)",
    vet: "Dr Amara Bello",
    specialty: "General practice",
    modes: ["In person", "Video"],
    active: true,
    approved: true,
    hours: ["09:00", "11:30", "15:00"],
  },
  {
    name: "Pearl Veterinary Centre",
    area: "Yaba",
    address: "6 Pearl Walk",
    species: ["Cat", "Dog", "Rabbit"],
    fee: 8500,
    rating: "4.8 (54)",
    vet: "Dr Tobi Lawson",
    specialty: "Preventive care",
    modes: ["In person"],
    active: true,
    approved: true,
    hours: ["10:30", "14:00"],
  },
  {
    name: "Fern Pet Clinic",
    area: "Ikeja",
    address: "8 Fern Crescent",
    species: ["Cat"],
    fee: 15000,
    rating: "4.9 (32)",
    vet: "Dr Nneka Cole",
    specialty: "Feline medicine",
    modes: ["Video"],
    active: true,
    approved: true,
    hours: ["12:00", "16:30"],
  },
];
export const listed = (x: Clinic) => x.approved && x.active;
export const supports = (x: Clinic, p: Pet) =>
  x.species.some((s) => s.toLowerCase() === p.species.trim().toLowerCase());
export function findClinics(
  query: string,
  mode: string,
  species: string,
  low: boolean,
) {
  return clinics.filter(
    (x) =>
      listed(x) &&
      (!low || x.fee <= 10000) &&
      (!species || x.species.includes(species)) &&
      (mode === "All" || x.modes.some((m) => m === mode)) &&
      [x.name, x.area, x.vet, x.specialty, x.address, "Lagos"]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
}
export function dayLabel(offset: number) {
  const date = new Date(Date.now() + 3600000 + offset * 86400000);
  return date.toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export type Visit = {
  id: number;
  clinic: Clinic;
  pet: number;
  mode: Mode;
  date: string;
  time: string;
  reason: string;
  status:
    | "Confirmed"
    | "Pending payment"
    | "Completed"
    | "Refund pending"
    | "Refunded"
    | "In progress"
    | "No-show";
  stars?: number;
};
export function slots(x: Clinic, date: string, visits: Visit[]) {
  if (!listed(x) || ![dayLabel(1), dayLabel(2), dayLabel(3)].includes(date))
    return [];
  return x.hours.filter(
    (t) =>
      !visits.some(
        (v) =>
          v.clinic.name === x.name &&
          v.date === date &&
          v.time === t &&
          !["Refund pending", "Refunded"].includes(v.status),
      ),
  );
}
export function checkBooking(
  v: Visit,
  pets: Pet[],
  visits: Visit[],
  consent: boolean,
  expires: number,
) {
  const pet = pets.find((p) => p.id === v.pet);
  if (
    !pet ||
    !supports(v.clinic, pet) ||
    !listed(v.clinic) ||
    !clinics.includes(v.clinic) ||
    !v.clinic.modes.includes(v.mode)
  )
    return "Choose an eligible pet and service.";
  if (!v.reason.trim() || !consent)
    return "Add a visit reason and confirm consent.";
  if (Date.now() >= expires) return "Your hold expired. Choose a time again.";
  if (!slots(v.clinic, v.date, visits).includes(v.time))
    return "This slot is no longer available.";
  return "";
}
export function permitted(
  v: Visit,
  pets: Pet[],
  action: "Join" | "Review" | "Manage",
) {
  if (!pets.some((p) => p.id === v.pet)) return false;
  if (action === "Review") return v.status === "Completed" && !v.stars;
  if (action === "Join")
    return (
      v.mode === "Video" && ["Confirmed", "In progress"].includes(v.status)
    );
  return v.status === "Confirmed";
}
