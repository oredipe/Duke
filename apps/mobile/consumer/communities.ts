import type { Photo, Post } from "./model";

export const directory = [
  {
    name: "Dog training",
    photo: "corgi",
    description: "Swap training tips, from loose leads to calmer greetings.",
    rule: "Share reward-based techniques and leave room for every dog’s pace.",
    examples: [401],
  },
  {
    name: "Cat life",
    photo: "kitten",
    description: "Talk about indoor play, routines and curious cats.",
    rule: "Share what works for your cat and respect different home routines.",
    examples: [2, 11, 14],
  },
  {
    name: "Outdoor adventures",
    photo: "jump",
    description: "Find dog-friendly walks, parks and weekend outings.",
    rule: "Keep home addresses and live locations private.",
    examples: [1, 3, 10, 13],
  },
  {
    name: "Small pets",
    photo: "bunny",
    description:
      "Meet people who care for rabbits, birds and other small companions.",
    rule: "Name the species when sharing care routines.",
    examples: [16, 17, 20],
  },
] as const satisfies readonly {
  name: string;
  photo: Photo;
  description: string;
  rule: string;
  examples: readonly number[];
}[];
export type GroupName = (typeof directory)[number]["name"];
export type Suggestion = { name: string; reason: string };
function normal(text: string) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}
export function searchGroups(query: string, joined: GroupName[]) {
  const q = normal(query);
  return directory
    .filter((g) => normal(g.name + " " + g.description).includes(q))
    .sort(
      (a, b) =>
        Number(joined.includes(b.name)) - Number(joined.includes(a.name)),
    );
}
export function discussions(
  posts: Post[],
  group: (typeof directory)[number],
  blocked: string[],
) {
  const ids: readonly number[] = group.examples;
  return posts.filter(
    (p) =>
      !p.hidden &&
      !blocked.includes(p.author) &&
      (p.group === group.name || ids.includes(p.id)),
  );
}
export function canPost(group: GroupName | undefined, joined: GroupName[]) {
  return (
    group === undefined ||
    (directory.some((g) => g.name === group) && joined.includes(group))
  );
}
export function suggestionError(
  { name, reason }: Suggestion,
  previous: Suggestion[],
) {
  const key = normal(name);
  if (key.length < 3 || key.length > 48)
    return "Use 3 to 48 characters for the name.";
  if (directory.some((g) => normal(g.name) === key))
    return "That community already exists. Find it in Communities.";
  if (previous.some((g) => normal(g.name) === key))
    return "You’ve already suggested that community.";
  if (reason.trim().length < 10 || reason.trim().length > 240)
    return "Describe the idea in 10 to 240 characters.";
}
