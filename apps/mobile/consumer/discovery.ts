import { directory, discussions, type GroupName } from "./communities";
import { eligible, type Post } from "./model";
import { inSampleAlbum } from "./social";

export function forYou(
  posts: Post[],
  blocked: string[],
  following: string[],
  joined: GroupName[],
) {
  const candidates = eligible(posts, blocked).filter(
    (p) => !p.hidden && !inSampleAlbum(p),
  );
  const interests = new Map<number, GroupName>();
  for (const group of directory) {
    if (joined.includes(group.name)) {
      for (const p of discussions(candidates, group, blocked))
        interests.set(p.id, group.name);
    }
  }
  const reasons = new Map<number, string>();
  const personal: Post[] = [],
    familiar: Post[] = [],
    other: Post[] = [];
  for (const post of candidates) {
    const group = interests.get(post.id);
    const follows = following.includes(post.author);
    if (post.author === "me") personal.push(post);
    else if (group || follows) {
      reasons.set(
        post.id,
        group ? "You joined " + group : "You follow " + post.author,
      );
      familiar.push(post);
    } else if (!post.featured) other.push(post);
  }
  // Keep the incoming order within each pool. Make space for other voices.
  const ranked = [...personal];
  let i = 0;
  for (const post of familiar) {
    ranked.push(post);
    if ((ranked.length - personal.length) % 3 === 2 && i < other.length)
      ranked.push(other[i++]!);
  }
  return { posts: ranked.concat(other.slice(i)), reasons };
}
