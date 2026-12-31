import { eligible, samples, type Photo, type Post } from "../model";
export const topics = [
  "All",
  "Dogs",
  "Cats",
  "Adventures",
  "Playtime",
  "Small pets",
  "Cosy days",
] as const;
export type Topic = (typeof topics)[number];
export type Sort = "Recommended" | "Most liked" | "Following";
export const defaults = {
  topic: "All" as Topic,
  sort: "Recommended" as Sort,
  query: "",
};
function moment(
  id: number,
  author: string,
  photo: Photo,
  likes: number,
  text: string,
  tags: Topic[],
  extra?: Photo,
): Post {
  const media = [photo, ...(extra ? [extra] : [])].map((photo) => ({
    photo,
    alt: samples[photo],
  }));
  return {
    id,
    author,
    media,
    likes,
    text,
    topic: tags[1] ?? tags[0],
    tags,
    featured: true,
    comments: [],
  };
}
export const discoveries = [
  moment(
    10,
    "Kemi Oni",
    "ride",
    128,
    "Windows down, ears up. Sunny’s favourite part of a trip.",
    ["Dogs", "Adventures"],
  ),
  moment(11, "Nora Obi", "flowers", 94, "Found my garden supervisor.", [
    "Cats",
    "Playtime",
  ]),
  moment(12, "Ife Bello", "cuddles", 212, "A little sunshine with Coco.", [
    "Dogs",
    "Cosy days",
  ]),
  moment(13, "Sam Okon", "rain", 67, "First walk in the new raincoat!", [
    "Dogs",
    "Adventures",
  ]),
  moment(
    14,
    "Zara Ayo",
    "nap",
    183,
    "The kitten has a full afternoon planned.",
    ["Cats", "Cosy days"],
  ),
  moment(
    15,
    "Femi Cole",
    "waves",
    306,
    "Beach day with Pepper. Swipe for the ride home.",
    ["Dogs", "Adventures", "Playtime"],
    "ride",
  ),
  moment(16, "Maya Eze", "bunny", 82, "Daisy found her namesake.", [
    "Small pets",
    "Adventures",
  ]),
  moment(17, "Sade Ade", "parakeet", 53, "Our little morning singer.", [
    "Small pets",
    "Playtime",
  ]),
  moment(18, "Tobi Ojo", "kitten", 115, "Settling into the new home.", [
    "Cats",
    "Cosy days",
  ]),
  moment(19, "Eni Okeke", "corgi", 243, "Making the jump look easy.", [
    "Dogs",
    "Playtime",
  ]),
  moment(20, "Dayo Obi", "berry", 77, "Strawberry picnic for one.", [
    "Small pets",
    "Cosy days",
  ]),
  moment(21, "Yemi Oke", "sun", 146, "Last patch of sun in the house.", [
    "Cats",
    "Cosy days",
  ]),
];
export function discover(
  posts: Post[],
  blocked: string[],
  following: string[],
  state: typeof defaults,
  myName: string,
) {
  const query = state.query.trim().toLowerCase();
  const matches = eligible(
    posts,
    blocked,
    state.sort === "Following" ? following : undefined,
  ).filter(
    (p) =>
      !p.hidden &&
      (state.topic === "All" || p.tags?.includes(state.topic)) &&
      [
        p.author === "me" ? myName : p.author,
        p.text,
        p.topic,
        p.video?.description,
        ...(p.tags ?? []),
        ...p.media.map((m) => m.alt),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
  );
  if (state.sort === "Most liked")
    matches.sort(
      (a, b) => b.likes + Number(!!b.liked) - a.likes - Number(!!a.liked),
    );
  else if (state.sort === "Recommended")
    matches.sort(
      (a, b) =>
        Number(b.author === "me") - Number(a.author === "me") ||
        Number(!!b.featured) - Number(!!a.featured),
    );
  return matches;
}
