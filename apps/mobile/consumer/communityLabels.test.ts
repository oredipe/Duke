import { expect, it } from "vitest";
import { initialPosts, threadRows } from "./model";
import { postLabels, photoLabel } from "./communityLabels";
const question = initialPosts[0]!;
it("identifies repeated buttons and announces counts after a change", () => {
  const post = {
    ...question,
    liked: true,
    likes: 0,
    saved: true,
    repostedBy: ["me"],
  };
  const labels = postLabels(post, post.author, 3);
  expect(labels.likes).toBe("Unlike post by David & Max, 1 like");
  expect(labels.repost).toMatch(/Undo repost.*1 repost$/);
  expect(labels.save).toContain("from saved");
  expect(postLabels({ ...post, author: "me" }, "Lola", 0).options).toBe(
    "Post options for your post",
  );
});
it("only counts replies visible after a branch is blocked", () => {
  const labels = postLabels(
    question,
    question.author,
    threadRows(question, ["Ada Cole"]).length,
  );
  expect(labels.replies).toMatch(/1 reply$/);
  expect(labels.replies).not.toContain("Ada Cole");
});
it("labels position and preserves the description", () => {
  expect(photoLabel("Milo runs", 0, 1)).toBe("Milo runs");
  expect(photoLabel("Milo runs", 1, 3)).toBe("Photo 2 of 3. Milo runs");
});
