import { expect, it } from "vitest";
import {
  canPost,
  directory,
  discussions,
  searchGroups,
  suggestionError,
} from "./communities";
import { initialPosts, blank, publish } from "./model";

it("keeps the directory public and puts joined communities first", () => {
  expect(searchGroups("  BIRDS ", []).map((g) => g.name)).toEqual([
    "Small pets",
  ]);
  expect(searchGroups("", ["Cat life"])[0]?.name).toBe("Cat life");
  expect(searchGroups("Ask a Vet", [])).toEqual([]);
});
it("never publishes a suggestion and rejects empty, duplicate and oversized entries", () => {
  const idea = { name: "Parrot care", reason: "Share tips on enrichment" };
  expect(suggestionError(idea, [])).toBeUndefined();
  expect(searchGroups(idea.name, [])).toEqual([]);
  expect(
    suggestionError({ ...idea, name: "  parrot   CARE " }, [idea]),
  ).toMatch(/already/);
  expect(suggestionError({ ...idea, name: "CAT LIFE" }, [])).toMatch(/exists/);
  expect(suggestionError({ ...idea, reason: " " }, [])).toBeTruthy();
  expect(suggestionError({ ...idea, name: "a".repeat(49) }, [])).toBeTruthy();
});
it("requires current membership for group drafts while allowing ordinary posts", () => {
  expect(canPost(undefined, [])).toBe(true);
  expect(canPost("Cat life", ["Cat life"])).toBe(true);
  expect(canPost("Cat life", ["Small pets"])).toBe(false);
  expect(canPost("Cat life", [])).toBe(false);
});
it("shows public discussions without leaking hidden, blocked or unrelated posts", () => {
  const posts = publish(
    initialPosts,
    [],
    { ...blank(), group: "Dog training", text: "How do you teach recall?" },
    500,
    false,
  );
  expect(discussions(posts, directory[0], []).map((p) => p.id)).toEqual([
    500, 401,
  ]);
  expect(
    discussions(
      posts.map((p) => ({ ...p, hidden: p.id === 500 })),
      directory[0],
      ["David & Max"],
    ),
  ).toEqual([]);
});
