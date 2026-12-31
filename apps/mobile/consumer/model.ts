import { clipError, type Clip } from "./clip";
export const samples = {
  ride: "Golden retriever with ears blowing in the breeze",
  flowers: "Tabby cat peeking through flowers",
  cuddles: "Woman cuddling a little white dog",
  bunny: "Rabbit among daisies",
  rain: "Dachshund in a yellow raincoat",
  nap: "Ginger kitten asleep on a blanket",
  waves: "Labrador splashing in the waves",
  parakeet: "Green parakeet on a branch",
  kitten: "Cream kitten cradled at home",
  corgi: "Corgi jumping over a bar",
  berry: "Guinea pig eating a strawberry",
  sun: "Black cat in warm sunlight",
  garden: "A golden retriever with a friend in the garden",
  jump: "A black and white puppy jumping against a blue sky",
  sofa: "A tabby kitten resting on a sofa",
};
export type Photo = keyof typeof samples;
export type Attachment = { photo: Photo; alt: string };
export type Pet = {
  id: number;
  name: string;
  species: string;
  breed: string;
  photo?: Photo;
  visible: boolean;
  showBreed: boolean;
};
export type Reply = {
  id: number;
  parent?: number;
  author: string;
  text: string;
  liked?: boolean;
};
export type Draft = {
  video?: Clip;
  group?: import("./communities").GroupName;
  quoteId?: number;
  text: string;
  media: Attachment[];
  pet?: number;
};
export type Post = Draft & {
  id: number;
  author: string;
  repostedBy?: string[];
  liked?: boolean;
  saved?: boolean;
  hidden?: boolean;
  likes: number;
  comments: Reply[];
  topic?: string;
  postedAgo?: string;
  tags?: string[];
  featured?: boolean;
};
export const blank = (): Draft => ({ text: "", media: [] });
export const emptyPet = (): Pet => ({
  id: 0,
  name: "",
  species: "",
  breed: "",
  visible: false,
  showBreed: false,
});
export const milo: Pet = {
  ...emptyPet(),
  id: 1,
  name: "Milo",
  species: "Dog",
  breed: "Border collie",
  photo: "jump",
};
export const initialPosts: Post[] = [
  {
    id: 401,
    author: "David & Max",
    topic: "Dog training",
    postedAgo: "2h",
    tags: ["Dogs"],
    text: "How did you teach your dog to stay calm when visitors arrive? Max starts barking as soon as the doorbell rings.",
    media: [],
    likes: 12,
    comments: [
      {
        id: 1,
        author: "Ada Cole",
        text: "We practised with a friend at the door. Short sessions helped.",
      },
      {
        id: 3,
        parent: 1,
        author: "David & Max",
        text: "Did you start with the bell or a knock?",
      },
      {
        id: 2,
        author: "Teni James",
        text: "Ziggy goes to his mat now. We started with a quiet knock.",
      },
    ],
  },
  {
    id: 1,
    postedAgo: "4h",
    author: "Teni James",
    topic: "Outdoor adventures",
    tags: ["Dogs", "Adventures"],
    text: "All four paws off the ground! First trip to the park with Ziggy.",
    media: [{ photo: "jump", alt: samples.jump }],
    likes: 24,
    comments: [{ id: 1, author: "Ada Cole", text: "Look at those ears!" }],
  },
  {
    id: 2,
    author: "Ada Cole",
    topic: "Cat life",
    tags: ["Cats", "Cosy days"],
    text: "Nala has officially claimed the best seat in the house.",
    media: [{ photo: "sofa", alt: samples.sofa }],
    likes: 16,
    comments: [],
  },
  {
    id: 3,
    author: "Teni James",
    topic: "Outdoor adventures",
    tags: ["Dogs", "Adventures"],
    text: "What’s your favourite quiet spot for a Sunday walk?",
    media: [],
    likes: 7,
    comments: [],
  },
];
export function eligible(
  posts: Post[],
  blocked: string[],
  following?: string[],
) {
  return posts.filter(
    (p) =>
      !blocked.includes(p.author) &&
      (!following || following.includes(p.author)),
  );
}
export function publicPet(pets: Pet[], id?: number) {
  const pet = pets.find((p) => p.id === id && p.visible);
  if (pet)
    return {
      id: pet.id,
      name: pet.name,
      photo: pet.photo,
      species: pet.species,
      breed: pet.showBreed ? pet.breed : undefined,
    };
}
export function validate(d: Draft, pets: Pet[]) {
  if (d.video) {
    if (d.media.length) return "Choose photos or one video.";
    const error = clipError(d.video);
    if (error) return error;
    if (!d.video.description.trim())
      return "Describe the video and any important sounds.";
  }
  if (!d.video && !d.text.trim() && !d.media.length)
    return "Write something or add a photo or video.";
  if (d.media.some((m) => !m.alt.trim()))
    return "Describe each photo for people using screen readers.";
  if (d.pet !== undefined && !publicPet(pets, d.pet))
    return "Remove the unavailable pet tag.";
}
export function publish(
  posts: Post[],
  pets: Pet[],
  draft: Draft,
  id: number,
  editing: boolean,
  blocked: string[] = [],
) {
  if (
    draft.quoteId !== undefined &&
    (draft.quoteId === id || !quoteSource(posts, draft.quoteId, blocked))
  )
    return posts;
  if (validate(draft, pets)) return posts;
  const old = posts.find((p) => p.id === id);
  if (editing ? old?.author !== "me" : !!old) return posts;
  return old
    ? posts.map((p) =>
        p.id === id
          ? { ...p, ...draft, video: draft.video, pet: draft.pet }
          : p,
      )
    : [{ ...draft, id, author: "me", likes: 0, comments: [] }, ...posts];
}

export function postOptions(post: Post, following: string[]) {
  const common = [
    post.saved ? "Remove from saved" : "Save post",
    "Share",
    post.author === "me" ? "Copy text" : "Copy link",
  ] as const;
  if (post.author === "me")
    return [...common, "Edit post", "Delete post"] as const;
  return [
    ...common,
    "Not interested",
    ...(following.includes(post.author) ? ["Unfollow" as const] : []),
    "Report post",
    "Block account",
  ] as const;
}
export type Option = ReturnType<typeof postOptions>[number];

export function quoteSource(posts: Post[], id: number, blocked: string[]) {
  return posts.find(
    (p) => p.id === id && !p.hidden && !blocked.includes(p.author),
  );
}

// Parents precede children in storage. A blocked branch is omitted in its entirety.
export function threadRows(post: Post, blocked: string[]) {
  if (blocked.includes(post.author)) return [];
  const children = new Map<number | undefined, Reply[]>();
  for (const reply of post.comments) {
    if (blocked.includes(reply.author)) continue;
    const siblings = children.get(reply.parent) ?? [];
    siblings.push(reply);
    children.set(reply.parent, siblings);
  }
  const rows: { reply: Reply; parent?: Reply; depth: number }[] = [];
  function visit(parent: Reply | undefined, depth: number) {
    for (const reply of children.get(parent?.id) ?? []) {
      rows.push({ reply, parent, depth });
      visit(reply, depth + 1);
    }
  }
  visit(undefined, 0);
  return rows;
}

export function appendReply(
  post: Post,
  blocked: string[],
  text: string,
  parent?: number,
) {
  const clean = text.trim();
  if (!clean || clean.length > 500 || blocked.includes(post.author))
    return post;
  if (
    parent !== undefined &&
    !threadRows(post, blocked).some((r) => r.reply.id === parent)
  )
    return post;
  const id = post.comments.reduce((n, r) => Math.max(n, r.id), 0) + 1;
  return {
    ...post,
    comments: [...post.comments, { id, author: "me", text: clean, parent }],
  };
}

export function shareContent(post: Post) {
  const text =
    post.text.trim() ||
    post.video?.description ||
    post.media.map((m) => m.alt).join(" · ");
  return post.author === "me"
    ? { text, url: undefined }
    : {
        text,
        url:
          "https://demo.pendoya.com/consumer?preview=community&post=" + post.id,
      };
}
