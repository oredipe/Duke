import { samples, type Draft, type Post } from "./model";

export type SavedDraft = { id: number; content: Draft };
export const examples: SavedDraft[] = [
  {
    id: 2,
    content: {
      text: "Milo found a new favourite spot on our morning walk.",
      media: [{ photo: "garden", alt: samples.garden }],
    },
  },
  {
    id: 1,
    content: {
      text: "Where do you take your dogs for a quiet weekend walk in Lagos?",
      media: [],
    },
  },
];
export function putDraft(list: SavedDraft[], id: number, content: Draft) {
  if (!content.video && !content.text.trim() && !content.media.length)
    return list;
  return [{ id, content }, ...list.filter((item) => item.id !== id)];
}
export function untag(list: SavedDraft[], pet: number) {
  return list.map((item) =>
    item.content.pet === pet
      ? { ...item, content: { ...item.content, pet: undefined } }
      : item,
  );
}

type Event = {
  order?: number;
  group?: number;
  id: string;
  day: string;
  time: string;
  message: string;
  unread: boolean;
  actor?: string;
  post?: number;
};
export const comment = "Those ears! Did Milo catch it?";
const events: Event[] = [
  {
    id: "comment",
    day: "Today",
    time: "5m",
    actor: "Teni James",
    message: "commented “" + comment + "”",
    post: 502,
    unread: true,
  },
  {
    id: "visit",
    day: "Today",
    time: "28m",
    message: "Your appointment is confirmed for tomorrow at 9:00 am.",
    unread: true,
  },
  {
    id: "like",
    day: "Today",
    time: "2h",
    actor: "Ada Cole",
    message: "liked your beach photo.",
    post: 500,
    unread: true,
  },
  {
    id: "follow",
    day: "Today",
    time: "4h",
    actor: "Kemi Oni",
    message: "started following you.",
    unread: false,
  },
  {
    id: "garden",
    day: "Yesterday",
    time: "1d",
    actor: "Nora Obi",
    message: "liked your garden photo.",
    post: 501,
    unread: false,
  },
  {
    id: "friend",
    day: "Yesterday",
    time: "1d",
    actor: "Ife Bello",
    message: "started following you.",
    unread: false,
  },
  {
    id: "play",
    day: "Earlier",
    time: "3d",
    actor: "Sam Okon",
    message: "liked your post.",
    post: 508,
    unread: false,
  },
];
export function activity(
  posts: Post[],
  blocked: string[],
  appointment: boolean,
  read: string[],
) {
  return events
    .filter((e) =>
      e.actor
        ? !blocked.includes(e.actor) &&
          posts.some((p) => p.author === e.actor) &&
          (!e.post || posts.some((p) => p.id === e.post && p.author === "me"))
        : appointment,
    )
    .map((e) => ({
      ...e,
      unread: e.unread && !read.includes(e.id),
      photo: posts.find((p) => p.id === e.post)?.media[0]?.photo,
    }));
}
