import { it, expect } from "vitest";
import { defaults, discover, discoveries } from "./discover";
const a = discoveries[0]!,
  b = discoveries[1]!;
it("filters by display name, topic and image description", () => {
  for (const query of ["  KEMI ", "retriever", "Sunny"])
    expect(
      discover([a, b], [], [], { ...defaults, query, topic: "Dogs" }, ""),
    ).toEqual([a]);
  expect(
    discover([a, b], [], [], { ...defaults, query: "unmatched" }, ""),
  ).toEqual([]);
});
it("excludes hidden and blocked content even in search and followed results", () => {
  for (const sort of ["Recommended", "Following", "Most liked"] as const)
    expect(
      discover(
        [a, { ...b, hidden: true }],
        [a.author],
        [a.author, b.author],
        { ...defaults, sort },
        "",
      ),
    ).toEqual([]);
});
it("ranks likes without changing the source and includes text posts", () => {
  const posts = [b, a, { ...b, author: "me", media: [] }];
  expect(
    discover(posts, [], [], { ...defaults, sort: "Most liked" }, "Lola")[0],
  ).toBe(a);
  expect(
    discover(posts, [], [], { ...defaults, query: "Lola" }, "Lola")[0]?.author,
  ).toBe("me");
  expect(posts[0]).toBe(b);
});
