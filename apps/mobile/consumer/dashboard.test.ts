import { expect, it } from "vitest";
import { ageLabel, upcoming, suggestions } from "./dashboard";
import { clinics, dayLabel, type Visit } from "./clinics/model";
import { milo } from "./model";
it("shows only the selected pet’s next confirmed appointment", () => {
  const visit: Visit = {
    id: 4,
    pet: 1,
    status: "Confirmed",
    date: dayLabel(1),
    time: "10:30",
    clinic: clinics[0]!,
    mode: "In person",
    reason: "Check-up",
  };
  const others: Visit[] = [
    { ...visit, pet: 2 },
    { ...visit, date: dayLabel(-1) },
    { ...visit, status: "Refund pending" },
    { ...visit, status: "Pending payment" },
  ];
  expect(upcoming(others, 1)).toBeUndefined();
  expect(upcoming([...others, { ...visit, date: dayLabel(2) }, visit], 1)).toBe(
    visit,
  );
});
it("uses birthdays and omits missing ages", () => {
  const date = new Date("2026-06-04");
  expect(ageLabel(undefined, date)).toBe("");
  expect(ageLabel("2025-06-05", date)).toBe("11 months");
  expect(ageLabel("2025-06-04", date)).toBe("1 year");
});
it("filters supplies by species and avoids unsupported pet matches", () => {
  expect(suggestions(milo)[0]?.pets).toContain("Dogs");
  expect(
    suggestions({ ...milo, species: "Cat" }).every((p) =>
      p.pets.includes("Cats"),
    ),
  ).toBe(true);
  expect(suggestions({ ...milo, species: "Turtle" })).toEqual([]);
  expect(suggestions().length).toBeGreaterThan(0);
});
