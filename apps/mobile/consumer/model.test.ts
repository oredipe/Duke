import { it, expect } from "vitest";
import {
  blank,
  appendReply,
  threadRows,
  quoteSource,
  shareContent,
  eligible,
  initialPosts,
  milo,
  publicPet,
  postOptions,
  publish,
  validate,
} from "./model";
const draft = { ...blank(), text: "At the park" };
it("allows pet-free posting and ignores duplicate completions", () => {
  const posts = publish([], [], draft, 7, false);
  expect(posts).toHaveLength(1);
  expect(publish(posts, [], draft, 7, false)).toBe(posts);
  expect(
    publish(posts, [], { ...draft, text: "Updated" }, 7, true)[0]?.text,
  ).toBe("Updated");
});
it("prevents editing someone else's post", () =>
  expect(publish(initialPosts, [], draft, 1, true)).toBe(initialPosts));
it("rejects empty posts and incomplete carousels", () => {
  expect(validate(blank(), [])).toBeTruthy();
  expect(
    validate(
      {
        ...draft,
        media: [
          { photo: "jump", alt: "Dog" },
          { photo: "sofa", alt: " " },
        ],
      },
      [],
    ),
  ).toBeTruthy();
});
it("removes private profile access and rejects unavailable tags", () => {
  expect(publicPet([milo], 1)).toBeUndefined();
  expect(publicPet([{ ...milo, visible: true }], 1)?.breed).toBeUndefined();
  for (const pet of [1, 2])
    expect(publish([], [milo], { ...draft, pet }, 4, false)).toHaveLength(0);
});
it("excludes blocked accounts even when followed", () => {
  expect(eligible(initialPosts, ["Ada Cole"], ["Ada Cole"])).toEqual([]);
  expect(eligible(initialPosts, ["Ada Cole"])).toHaveLength(3);
});
it("limits edit and delete to own posts, including saved posts", () => {
  const other = { ...initialPosts[0]!, saved: true };
  expect(postOptions(other, [])).toEqual([
    "Remove from saved",
    "Share",
    "Copy link",
    "Not interested",
    "Report post",
    "Block account",
  ]);
  expect(postOptions({ ...other, author: "me" }, [])).toEqual([
    "Remove from saved",
    "Share",
    "Copy text",
    "Edit post",
    "Delete post",
  ]);
});
it("only offers Unfollow for followed authors", () => {
  const p = initialPosts[0]!;
  expect(postOptions(p, [p.author])).toContain("Unfollow");
  expect(postOptions(p, ["Ada Cole"])).not.toContain("Unfollow");
});
it("preserves a bookmark when editing and excludes blocked bookmarks", () => {
  const saved = { ...initialPosts[0]!, saved: true };
  expect(eligible([saved], [saved.author])).toEqual([]);
  expect(
    publish([{ ...saved, author: "me" }], [], draft, saved.id, true)[0]?.saved,
  ).toBe(true);
});

it("opens with a question and keeps its replies out of a blocked feed", () => {
  const question = initialPosts[0]!;
  expect(question.text).toContain("?");
  expect(question.media).toEqual([]);
  expect(question.comments.length).toBeGreaterThan(0);
  expect(eligible(initialPosts, [question.author])).not.toContain(question);
  expect(initialPosts[1]?.media.length).toBeGreaterThan(0);
});
it("keeps the conversation intact when adding a photo to a text post", () => {
  const own = publish([], [], draft, 55, false);
  const media = [{ photo: "jump" as const, alt: "Ziggy jumping" }];
  const updated = publish(own, [], { ...draft, media }, 55, true);
  expect(updated[0]).toMatchObject({ text: draft.text, media });
  expect(publish(updated, [], blank(), 55, true)).toBe(updated);
});

it("orders nested replies by branch and filters blocked subthreads", () => {
  const question = initialPosts[0]!;
  const next = appendReply(question, [], "  Thanks! ", 3);
  expect(threadRows(next, []).map((r) => [r.reply.id, r.depth])).toEqual([
    [1, 0],
    [3, 1],
    [4, 2],
    [2, 0],
  ]);
  expect(next.comments.at(-1)?.text).toBe("Thanks!");
  expect(threadRows(next, ["Ada Cole"]).map((r) => r.reply.id)).toEqual([2]);
  expect(appendReply(next, ["Ada Cole"], "Hi", 3)).toBe(next);
  expect(appendReply(next, [question.author], "Hi")).toBe(next);
  expect(appendReply(next, [], " ", 2)).toBe(next);
  expect(appendReply(next, [], "Hi", 99)).toBe(next);
});
it("preserves a quoted reference but never copies inaccessible originals", () => {
  const q = initialPosts[0]!;
  const content = { ...draft, quoteId: q.id };
  const next = publish(initialPosts, [], content, 91, false);
  expect(next[0]?.quoteId).toBe(q.id);
  expect(quoteSource(next, q.id, [q.author])).toBeUndefined();
  expect(quoteSource([{ ...q, hidden: true }], q.id, [])).toBeUndefined();
  expect(publish(initialPosts, [], content, 91, false, [q.author])).toBe(
    initialPosts,
  );
  expect(publish([], [], content, 91, false)).toEqual([]);
  expect(publish(next, [], { ...content, quoteId: 91 }, 91, true)).toBe(next);
});
it("shares a reusable sample URL but only text for session posts", () => {
  const q = initialPosts[0]!;
  expect(shareContent(q).url).toBe(
    "https://demo.pendoya.com/consumer?preview=community&post=401",
  );
  expect(shareContent({ ...q, author: "me" })).toEqual({
    text: q.text,
    url: undefined,
  });
});
