import { threadRows, type Post } from "./model";
export const reasons = [
  "Animal cruelty",
  "Dangerous health advice",
  "Harassment",
  "Scam",
  "Spam",
] as const;
export type Reason = (typeof reasons)[number];
export type Target = { postId: number; replyId?: number };
export type Flag = Target & { reason: Reason };
export function subject(posts: Post[], blocked: string[], target: Target) {
  const post = posts.find(
    (p) => p.id === target.postId && !p.hidden && !blocked.includes(p.author),
  );
  if (!post) return;
  const item =
    target.replyId === undefined
      ? post
      : threadRows(post, blocked).find((r) => r.reply.id === target.replyId)
          ?.reply;
  if (item && item.author !== "me") return item;
}
export function alreadyFlagged(flags: Flag[], target: Target) {
  return flags.some(
    (f) => f.postId === target.postId && f.replyId === target.replyId,
  );
}
export function addFlag(
  flags: Flag[],
  posts: Post[],
  blocked: string[],
  flag: Flag,
) {
  if (
    !reasons.includes(flag.reason) ||
    alreadyFlagged(flags, flag) ||
    !subject(posts, blocked, flag)
  )
    return flags;
  return [flag, ...flags];
}
