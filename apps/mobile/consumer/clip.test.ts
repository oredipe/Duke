import { expect, it } from "vitest";
import { blank, publish, shareContent, validate, initialPosts } from "./model";
import { putDraft } from "./activity";
const video = {
  source: "file:///sample.mp4",
  bytes: 50_000_000,
  seconds: 60,
  description: "Milo runs across the garden.",
};
const draft = { ...blank(), video };
it("saves a clip without a caption, publishes once and shares only the description", () => {
  expect(putDraft([], 7, draft)[0]?.content.video).toBe(video);
  const posts = publish([], [], draft, 7, false);
  expect(posts[0]?.video).toBe(video);
  expect(publish(posts, [], draft, 7, false)).toBe(posts);
  expect(shareContent(posts[0]!)).toEqual({
    text: video.description,
    url: undefined,
  });
  expect(
    publish(posts, [], { ...blank(), text: "Updated" }, 7, true)[0]?.video,
  ).toBeUndefined();
});
it("rejects inaccessible, mixed, invalid or oversized clips", () => {
  for (const patch of [
    { seconds: 61 },
    { seconds: NaN },
    { bytes: 0 },
    { bytes: 50_000_001 },
    { description: " " },
    { source: "https://example.com/video.mp4" },
  ]) {
    expect(
      publish([], [], { ...draft, video: { ...video, ...patch } }, 8, false),
    ).toEqual([]);
  }
  expect(
    validate({ ...draft, media: [{ photo: "garden", alt: "Garden" }] }, []),
  ).toBeTruthy();
});
it("cannot attach a clip to someone else's post", () => {
  expect(publish(initialPosts, [], draft, 401, true)).toBe(initialPosts);
});
