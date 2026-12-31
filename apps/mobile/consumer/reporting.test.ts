import { expect, it } from "vitest";
import { addFlag, type Flag } from "./reporting";
import { initialPosts } from "./model";
const flag: Flag = { postId: 401, reason: "Spam" };
it("keeps one report per post or reply", () => {
  const saved = addFlag([], initialPosts, [], flag);
  expect(saved).toHaveLength(1);
  expect(addFlag(saved, initialPosts, [], { ...flag, reason: "Scam" })).toBe(
    saved,
  );
  expect(
    addFlag(saved, initialPosts, [], { ...flag, replyId: 1 }),
  ).toHaveLength(2);
});
it("rejects self reports, missing replies and blocked branches", () => {
  expect(
    addFlag(
      [],
      initialPosts.map((p) => ({ ...p, author: "me" })),
      [],
      flag,
    ),
  ).toEqual([]);
  expect(addFlag([], initialPosts, [], { ...flag, replyId: 99 })).toEqual([]);
  expect(
    addFlag([], initialPosts, ["Ada Cole"], { ...flag, replyId: 3 }),
  ).toEqual([]);
});
