import { samples, type Photo, type Post } from "./model";
export const sampleProfile = {
  name: "Lola Ade",
  username: "lolaandmilo",
  photo: "garden" as Photo,
  about: "Outdoor adventures",
  bio: "Dog mum, beach walks & muddy paws.\nSharing little moments with Milo.",
  location: "Lagos, Nigeria",
  followers: 1284,
};
export type SocialProfile = typeof sampleProfile;
export function newProfile(name: string): SocialProfile {
  return {
    ...sampleProfile,
    name,
    username: "new_pet_lover",
    bio: "",
    location: "",
    about: "",
    followers: 0,
  };
}
const memories: [Photo, string, string, Photo?][] = [
  ["waves", "Beach days", "One more splash before we go home.", "ride"],
  ["flowers", "Friends", "The best hiding spot in the garden."],
  ["jump", "Playtime", "Milo takes fetch very seriously."],
  ["cuddles", "Friends", "Met this little one at the rescue."],
  ["nap", "At home", "Sunday afternoon, sorted."],
  ["ride", "Beach days", "On our way to the coast!"],
  ["corgi", "Playtime", "A little champion in training."],
  ["sofa", "At home", "Guess who got the best seat?"],
  ["rain", "Playtime", "We’re going out, rain or shine."],
];
export const pastPosts: Post[] = memories.map(
  ([photo, topic, text, extra], i) => ({
    id: 500 + i,
    author: "me",
    text,
    topic,
    likes: [86, 124, 257, 58, 149, 95, 63, 71, 103][i] ?? 0,
    comments: [],
    media: (extra ? [photo, extra] : [photo]).map((photo) => ({
      photo,
      alt: samples[photo],
    })),
  }),
);
const albumPostIds = new Set(pastPosts.map((p) => p.id));
export function inSampleAlbum(post: Post) {
  return albumPostIds.has(post.id);
}
export function profilePosts(posts: Post[], author: string, album: string) {
  return posts.filter(
    (p) => p.author === author && !p.hidden && (!album || album === p.topic),
  );
}

export function repostsFor(posts: Post[], author: string) {
  return posts.filter(
    (p) => !p.hidden && p.author !== author && p.repostedBy?.includes(author),
  );
}
