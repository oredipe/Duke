import type { Post } from "./model";

function count(n: number, singular: string, plural = singular + "s") {
  return n + " " + (n === 1 ? singular : plural);
}

export function postLabels(post: Post, author: string, replies: number) {
  const source = post.author === "me" ? "your post" : "post by " + author;
  const reposts = post.repostedBy ?? [];
  return {
    options:
      post.author === "me"
        ? "Post options for your post"
        : "Post options, " + author,
    replies:
      "Open replies for " + source + ", " + count(replies, "reply", "replies"),
    likes:
      (post.liked ? "Unlike " : "Like ") +
      source +
      ", " +
      count(post.likes + Number(!!post.liked), "like"),
    repost:
      (reposts.includes("me") ? "Undo repost of " : "Repost ") +
      source +
      ", " +
      count(reposts.length, "repost"),
    share: "Share or quote " + source,
    save: post.saved ? "Remove " + source + " from saved" : "Save " + source,
  };
}

export function photoLabel(alt: string, index: number, total: number) {
  return total > 1 ? `Photo ${index + 1} of ${total}. ${alt}` : alt;
}
