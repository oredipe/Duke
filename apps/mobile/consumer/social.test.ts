import { it, expect } from "vitest";
import { repostsFor, newProfile, profilePosts, pastPosts } from "./social";
it("keeps new profiles free of sample public information", () => {
  expect(newProfile("Tola")).toMatchObject({
    name: "Tola",
    bio: "",
    location: "",
    about: "",
    followers: 0,
  });
});
it("only shows visible posts by the selected author in an album", () => {
  const example = pastPosts[0]!;
  const posts = [
    example,
    { ...example, hidden: true },
    { ...example, author: "visitor" },
    { ...example, topic: "Other" },
  ];
  expect(profilePosts(posts, "me", example.topic!)).toEqual([example]);
  expect(profilePosts(posts, "me", "")).toHaveLength(2);
});

it("keeps reposts separate from originals and excludes hidden posts", () => {
  const post = { ...pastPosts[0]!, author: "Teni James", repostedBy: ["me"] };
  expect(
    repostsFor(
      [
        post,
        { ...post, hidden: true },
        { ...post, author: "me" },
        { ...post, repostedBy: [] },
      ],
      "me",
    ),
  ).toEqual([post]);
  expect(repostsFor([post], "someone else")).toEqual([]);
});
