import { expect, it } from "vitest";
import { clinics, score } from "./model";
import { publicReviews, selectReviews } from "./reviewData";
it("matches listing totals, breakdowns and species for every clinic", () => {
  expect(clinics.map(score)).toEqual([
    { average: 4.9, count: 86 },
    { average: 4.8, count: 54 },
    { average: 4.9, count: 32 },
  ]);
  for (const x of clinics) {
    const reviews = publicReviews(x);
    expect(new Set(reviews.map((r) => r.id)).size).toBe(score(x).count);
    expect(
      [5, 4, 3, 2, 1].map((n) => reviews.filter((r) => r.stars === n).length),
    ).toEqual(x.ratings);
    expect(reviews.every((r) => x.species.includes(r.pet))).toBe(true);
    expect(reviews[1]?.reply).toBeTruthy();
  }
});
it("excludes suspended and unapproved profiles", () => {
  for (const patch of [{ active: false }, { approved: false }])
    expect(publicReviews({ ...clinics[0]!, ...patch })).toEqual([]);
});
it("filters, sorts and handles no matches without reordering recent reviews", () => {
  const rows = publicReviews(clinics[0]!);
  expect(selectReviews(rows, 4, "Cat", "Most recent")[0]).toEqual(rows[1]);
  expect(selectReviews(rows, 1, "Dog", "Most recent")).toEqual([]);
  expect(selectReviews(rows, 0, "", "Lowest rating")[0]?.stars).toBe(3);
  expect(selectReviews(rows, 0, "", "Highest rating")[0]?.stars).toBe(5);
  expect(rows[0]?.days).toBe(2);
});
