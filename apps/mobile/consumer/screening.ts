import type { Pet, Photo } from "./model";

export const areas = [
  "Skin & coat",
  "Eyes",
  "Ears",
  "Paws",
  "Mouth",
  "Other",
] as const;
export type Area = (typeof areas)[number];
export type Safety = "yes" | "unsure" | "none";
export type Quality = "clear" | "blurry" | "unsupported";
export type Outcome =
  | "Contact a vet"
  | "Unable to assess"
  | "Monitor with guidance"
  | "Urgent care";
export type Request = {
  petId: number;
  area: Area;
  safety?: Safety;
  consent: boolean;
  quality?: Quality;
  photo: Photo;
};
export type Report = Pick<Request, "petId" | "area" | "photo"> & {
  id: number;
  outcome: Outcome;
  shared: boolean;
  created: number;
};
export function gate(request: Request, pets: Pet[]) {
  if (request.safety === "yes" || request.safety === "unsure") return "urgent";
  if (!pets.some((p) => p.id === request.petId)) return "pet";
  if (request.safety !== "none") return "safety";
  if (request.quality !== "clear") return "photo";
  return request.consent ? "ready" : "consent";
}
export function finishScan(
  request: Request,
  pets: Pet[],
  reports: Report[],
  id: number,
  outcome: Outcome,
) {
  if (gate(request, pets) !== "ready" || reports.some((r) => r.id === id))
    return reports;
  const { petId, area, photo } = request;
  return [
    { petId, area, photo, id, outcome, created: Date.now(), shared: false },
    ...reports,
  ];
}
export function forPet(reports: Report[], pets: Pet[], petId: number) {
  return pets.some((p) => p.id === petId)
    ? reports.filter((r) => r.petId === petId)
    : [];
}
export function setShared(
  reports: Report[],
  pets: Pet[],
  id: number,
  shared: boolean,
  consent = false,
) {
  if (shared && !consent) return reports;
  return reports.map((r) =>
    r.id === id && pets.some((p) => p.id === r.petId) ? { ...r, shared } : r,
  );
}
