import { it, expect } from "vitest";
import { putDraft, untag, activity, examples } from "./activity";
import { blank, initialPosts } from "./model";
import { pastPosts } from "./social";
it("rejects blank drafts and replaces only the resumed draft", () => {
  expect(putDraft(examples, 1, blank())).toBe(examples);
  const saved = putDraft(examples, 1, { ...blank(), text: "Updated", pet: 1 });
  expect(saved.map((d) => d.id)).toEqual([1, 2]);
  expect(untag(saved, 1)[0]?.content.pet).toBeUndefined();
  expect(saved[1]).toEqual(examples[0]);
});
it("excludes blocked actors, missing posts and unavailable visits", () => {
  expect(activity(initialPosts, ["Teni James"], false, [])).toEqual([]);
  const items = activity([...initialPosts, ...pastPosts], ["Ada Cole"], true, [
    "comment",
  ]);
  expect(items.filter((i) => i.unread).map((i) => i.id)).toEqual(["visit"]);
  expect(items.some((i) => i.actor === "Ada Cole")).toBe(false);
});
