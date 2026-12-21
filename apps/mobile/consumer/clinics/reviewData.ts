import { listed, score, type Clinic } from "./model";
const names = [
  "Teni James",
  "Ada Cole",
  "Kemi Oni",
  "Sam Okon",
  "Ife Bello",
  "Nora Obi",
  "Seyi Ajayi",
  "Amaka Eze",
  "Yemi Ojo",
  "Femi Ali",
];
const firstNames = [
  "Tola",
  "Dayo",
  "Nkechi",
  "Tayo",
  "Amara",
  "Emeka",
  "Aisha",
  "Bola",
  "Sola",
];
const openings = [
  "The team gave us time to settle in.",
  "Booking was straightforward.",
  "We got a friendly welcome.",
  "The vet listened carefully.",
  "I knew the cost before we started.",
  "My questions were taken seriously.",
  "The appointment started on time.",
  "The staff were patient with us.",
  "Everyone was easy to talk to.",
  "The reminder helped me plan my day.",
];
const endings = [
  "I appreciated the follow-up.",
  "I’d book here again.",
  "Nothing felt rushed.",
  "The next steps were easy to follow.",
  "I left feeling reassured.",
  "Even the little details were explained.",
  "The team checked in afterwards.",
  "I felt comfortable asking questions.",
  "I got a clear summary afterwards.",
  "Changing the time was easy too.",
];
export type Review = {
  id: string;
  owner: string;
  pet: string;
  stars: number;
  days: number;
  text: string;
  reply?: string;
};
export const sorts = [
  "Most recent",
  "Highest rating",
  "Lowest rating",
] as const;
export type Sort = (typeof sorts)[number];
// Fictional public fixtures only. Never read private visit notes or feedback.
export function publicReviews(x: Clinic): Review[] {
  if (!listed(x)) return [];
  const { count } = score(x);
  const ratings = x.ratings.flatMap((n, i) => Array<number>(n).fill(5 - i));
  // Space lower scores throughout the timeline, including the second review.
  if (x.ratings[1]) [ratings[1], ratings[x.ratings[0]]] = [4, 5];
  for (let i = x.ratings[0] + 1; i < count; i++) {
    const index =
      3 +
      Math.floor(
        ((i - x.ratings[0]) * (x.ratings[0] - 3)) / (count - x.ratings[0]),
      );
    [ratings[i], ratings[index]] = [ratings[index]!, ratings[i]!];
  }
  const video = x.modes.length === 1 && x.modes[0] === "Video";
  const offset = x.area === "Lekki" ? 0 : x.area === "Yaba" ? 3 : 6;
  return ratings.map((stars, i) => {
    const pet = x.species[i % x.species.length]!;
    const owner =
      i < 10
        ? names[(i + offset) % 10]!
        : firstNames[Math.floor(i / 10) - 1] +
          " " +
          names[(i + offset) % 10]!.split(" ")[1];
    const text =
      i === 0
        ? x.vet +
          " gave my " +
          pet.toLowerCase() +
          " time to settle in. I appreciated how clearly everything was explained."
        : i === 1
          ? video
            ? "The video call started late, but the vet gave us plenty of time."
            : "The staff were lovely with my " +
              pet.toLowerCase() +
              ". We did wait a little longer than expected."
          : stars === 3
            ? i % 2
              ? "We waited a long time for an update about a delay."
              : "Rescheduling took two calls. The consultation itself went well."
            : openings[(i + offset) % 10] +
              " " +
              (stars === 4
                ? "I would have liked a reminder the day before."
                : endings[(Math.floor(i / 10) + i) % 10]);
    return {
      id: x.name + "-" + i,
      owner,
      stars,
      pet,
      days: i === 0 ? 2 : 7 + (i - 1) * 3,
      text,
      ...(i === 1
        ? {
            reply:
              "Thank you for letting us know. We’ll keep owners updated when appointments run late.",
          }
        : {}),
    };
  });
}
export function selectReviews(
  reviews: Review[],
  stars: number,
  pet: string,
  sort: Sort,
) {
  return reviews
    .filter((r) => (!stars || r.stars === stars) && (!pet || r.pet === pet))
    .sort(
      (a, b) =>
        (sort === "Most recent"
          ? 0
          : sort === "Highest rating"
            ? b.stars - a.stars
            : a.stars - b.stars) || a.days - b.days,
    );
}
