import { expect, it } from "vitest";
import { forYou } from "./discovery";
import { initialPosts } from "./model";
import { discoveries } from "./explore/discover";
import { pastPosts } from "./social";
const pool = [...initialPosts, ...discoveries, ...pastPosts];
it("keeps the original conversations without signals or after leaving", () => {
  expect(forYou(pool, [], [], []).posts).toEqual(initialPosts);
});
it("uses joined discussions, interleaves other voices and explains recommendations", () => {
  const feed = forYou(pool, [], [], ["Cat life"]);
  expect(feed.posts.slice(0, 3).map((p) => p.id)).toEqual([2, 11, 401]);
  expect(feed.reasons.get(11)).toBe("You joined Cat life");
  expect(forYou(pool, [], ["Teni James"], []).reasons.get(1)).toBe(
    "You follow Teni James",
  );
});
it("filters hidden, blocked and private album entries before ranking", () => {
  const feed = forYou(
    pool.map((p) => ({ ...p, hidden: p.id === 2 })),
    ["Nora Obi"],
    ["Nora Obi", "me"],
    ["Cat life"],
  );
  expect(
    feed.posts.some(
      (p) => p.hidden || p.author === "Nora Obi" || p.author === "me",
    ),
  ).toBe(false);
  expect(feed.reasons.has(11)).toBe(false);
  expect(forYou([], [], [], ["Small pets"]).posts).toEqual([]);
});
