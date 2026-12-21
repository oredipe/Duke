import { it, expect } from "vitest";
import { milo } from "../model";
import {
  clinics,
  listed,
  slots,
  dayLabel,
  findClinics,
  defaults,
  checkBooking,
  permitted,
  type Visit,
} from "./model";
const clinic = clinics[0]!;
const v: Visit = {
  clinic,
  id: 1,
  pet: milo.id,
  mode: "Video",
  date: dayLabel(1),
  time: clinic.hours[0]!,
  reason: "Check-up",
  status: "Confirmed",
};
const end = Date.now() + 60000;
it("filters listings and excludes inactive or unapproved clinics", () => {
  expect(
    findClinics("lekki", { ...defaults, mode: "Video", species: "Dog" }),
  ).toEqual([clinic]);
  expect(findClinics("Yaba", { ...defaults, mode: "Video" })).toEqual([]);
  expect(findClinics("Fern", { ...defaults, mode: "In person" })).toEqual([]);
  expect(listed({ ...clinic, active: false })).toBe(false);
  expect(listed({ ...clinic, approved: false })).toBe(false);
});
it("requires consent and an owned pet before booking", () => {
  expect(checkBooking(v, [milo], [], true, end)).toBe("");
  expect(checkBooking(v, [], [], true, end)).toBeTruthy();
  expect(checkBooking(v, [milo], [], false, end)).toBeTruthy();
  expect(
    checkBooking({ ...v, clinic: clinics[1]! }, [milo], [], true, end),
  ).toBeTruthy();
});
it("rejects expired and occupied times and releases cancelled slots", () => {
  expect(checkBooking(v, [milo], [], true, 0)).toMatch(/expired/);
  expect(checkBooking(v, [milo], [v], true, end)).toMatch(/available/);
  expect(
    slots(clinic, v.date, [{ ...v, status: "Pending payment" }]),
  ).not.toContain(v.time);
  expect(slots(clinic, v.date, [{ ...v, status: "Refund pending" }])).toContain(
    v.time,
  );
});
it("limits consultation and feedback actions to eligible participants", () => {
  expect(permitted(v, [milo], "Join")).toBe(true);
  expect(permitted(v, [], "Join")).toBe(false);
  expect(permitted(v, [], "Manage")).toBe(false);
  expect(permitted({ ...v, mode: "In person" }, [milo], "Join")).toBe(false);
  expect(permitted(v, [milo], "Review")).toBe(false);
  const done = { ...v, status: "Completed" as const };
  expect(permitted(done, [milo], "Review")).toBe(true);
  expect(permitted({ ...done, stars: 5 }, [milo], "Review")).toBe(false);
});

it("combines area, fee and rating with search, including exact limits", () => {
  const selected = { ...defaults, area: "Lekki", rating: 4.9, fee: 12000 };
  expect(findClinics("Bello", selected)).toEqual([clinic]);
  expect(findClinics("", { ...selected, fee: 10000 })).toEqual([]);
  expect(findClinics("", { ...selected, area: "Yaba" })).toEqual([]);
  expect(findClinics("", defaults)).toHaveLength(3);
  expect(permitted({ ...v, status: "Completed" }, [], "Review")).toBe(false);
});
