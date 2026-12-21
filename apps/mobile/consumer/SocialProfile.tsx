import { useState, type ReactNode } from "react";
import { View, Text, ScrollView } from "react-native";
import { colors as c } from "@duke/design";
import { ui, Icon } from "../ui/Grove";
import { Avatar, Action, Copy, s } from "./Kit";
import { Tile } from "./explore/Explore";
import {
  inSampleAlbum,
  profilePosts,
  repostsFor,
  type SocialProfile as Details,
} from "./social";
import { publicPet, type Pet, type Post } from "./model";

export function SocialProfile({
  person,
  author,
  all,
  following,
  pets,
  edit,
  preview,
  follow,
  showPet,
  showPost,
  visitor,
}: {
  person: Details;
  author: string;
  all: Post[];
  following: number;
  pets: Pet[];
  edit: () => void;
  preview: () => void;
  follow: ReactNode;
  showPet: (p: Pet) => void;
  showPost: (p: Post) => void;
  visitor: boolean;
}) {
  const [section, choose] = useState("Posts"),
    [album, filter] = useState(""),
    [trial, setTrial] = useState(false);
  const owner = author === "me" && !visitor;
  const posts = profilePosts(all, author, "");
  const memories = posts.filter(
    (p) => inSampleAlbum(p) && p.topic && p.media.length,
  );
  const albums = [...new Set(memories.map((p) => p.topic!))];
  const grid =
    section === "Reposts"
      ? repostsFor(all, author)
      : profilePosts(posts, author, album);
  const visiblePets = pets.filter((p) => publicPet(pets, p.id));
  const stats = [
    [posts.length, "Posts"],
    [(person.followers + Number(trial)).toLocaleString("en-US"), "Followers"],
    [following, "Following"],
  ];
  return (
    <>
      <View style={{ padding: 18, gap: 14 }}>
        <View style={[s.row, { gap: 12 }]}>
          <View style={[s.fill, { gap: 4 }]}>
            <Text
              accessibilityRole="header"
              style={[
                ui.title,
                { fontSize: 30, letterSpacing: -1, color: c.ink },
              ]}
            >
              {person.name}
            </Text>
            <Text style={[ui.label, { color: c.muted }]}>
              @{person.username}
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 10,
                flexWrap: "wrap",
                gap: 5,
              }}
            >
              {stats.map(([value, label]) => (
                <View key={label}>
                  <Text style={[ui.heading, { fontSize: 17 }]}>{value}</Text>
                  <Text style={[ui.body, { fontSize: 12, color: c.muted }]}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
          <View
            style={{
              borderRadius: 58,
              padding: 3,
              borderColor: c.peach,
              borderWidth: 3,
            }}
          >
            <Avatar name={person.name} photo={person.photo} size={88} />
          </View>
        </View>
        <View style={{ gap: 4 }}>
          {!!person.about.trim() && (
            <Text style={[ui.label, { color: c.muted }]}>{person.about}</Text>
          )}
          {!!person.bio.trim() && (
            <Text style={[ui.body, { fontSize: 15, lineHeight: 22 }]}>
              {person.bio}
            </Text>
          )}
        </View>
        {!!person.location.trim() && (
          <View style={s.row}>
            <Icon name="home" width={16} />
            <Text style={[ui.label, { color: c.plum, flex: 1 }]}>
              {person.location}
            </Text>
          </View>
        )}
        <View style={s.row}>
          {owner ? (
            <>
              {["Edit profile", "View as visitor"].map((label, i) => (
                <Action
                  key={label}
                  label={label}
                  onPress={i ? preview : edit}
                  style={[
                    s.fill,
                    {
                      backgroundColor: i ? c.lilac : c.peach,
                      borderRadius: 24,
                    },
                  ]}
                >
                  <Icon
                    name={i ? "person" : "pencil"}
                    width={17}
                    color={i ? c.plum : c.ink}
                  />
                  <Text
                    style={[
                      ui.label,
                      { color: i ? c.plum : c.ink, flexShrink: 1 },
                    ]}
                  >
                    {label}
                  </Text>
                </Action>
              ))}
            </>
          ) : visitor ? (
            <>
              <Action
                label={trial ? "Following" : "Follow"}
                onPress={() => setTrial(!trial)}
                style={[
                  s.fill,
                  {
                    borderRadius: 24,
                    backgroundColor: trial ? c.lilac : c.peach,
                  },
                ]}
              />
              <Action
                label="Return to my profile"
                onPress={preview}
                style={[s.fill, { borderRadius: 24, backgroundColor: c.lilac }]}
              />
            </>
          ) : (
            <View
              style={[s.fill, { backgroundColor: c.peach, borderRadius: 24 }]}
            >
              {follow}
            </View>
          )}
        </View>
        {visiblePets.length > 0 && (
          <View style={ui.row}>
            {visiblePets.map((p) => (
              <Action
                key={p.id}
                label={"View " + p.name}
                onPress={() => showPet(p)}
              >
                <Avatar name={p.name} photo={p.photo} size={34} />
                <Text style={ui.label}>{p.name}</Text>
              </Action>
            ))}
          </View>
        )}
      </View>
      {albums.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 12,
            paddingBottom: 8,
            gap: 8,
          }}
        >
          {albums.map((title) => {
            const cover = memories.find((p) => p.topic === title)!.media[0]!
              .photo;
            const active = section === "Posts" && album === title;
            return (
              <Action
                key={title}
                label={title}
                selected={active}
                onPress={() => {
                  choose("Posts");
                  filter(active ? "" : title);
                }}
                style={{ flexDirection: "column", gap: 6, minWidth: 78 }}
              >
                <View
                  style={{
                    padding: 3,
                    borderRadius: 40,
                    borderWidth: 2,
                    borderColor: active ? c.terracotta : c.blush,
                  }}
                >
                  <Avatar name={title} photo={cover} size={56} />
                </View>
                <Text
                  style={[
                    ui.label,
                    { fontSize: 12, color: active ? c.terracotta : c.ink },
                  ]}
                >
                  {title}
                </Text>
              </Action>
            );
          })}
        </ScrollView>
      )}
      <View style={[s.row, s.line, { gap: 0 }]}>
        {["Posts", "Reposts"].map((label, i) => (
          <Action
            key={label}
            label={label}
            selected={section === label}
            onPress={() => {
              choose(label);
              filter("");
            }}
            style={[
              s.fill,
              {
                borderBottomWidth: 3,
                borderColor: section === label ? c.terracotta : "transparent",
              },
            ]}
          >
            <Icon
              name={i === 0 ? "photo" : "reset"}
              width={17}
              color={section === label ? c.terracotta : c.muted}
            />
            <Text
              style={[
                ui.label,
                { color: section === label ? c.terracotta : c.muted },
              ]}
            >
              {label}
            </Text>
          </Action>
        ))}
      </View>
      {!!album && (
        <View style={[s.row, { paddingHorizontal: 16 }]}>
          <Text style={[ui.label, s.fill]}>{album}</Text>
          <Action label="Show all posts" onPress={() => filter("")} />
        </View>
      )}
      {!grid.length && (
        <View style={s.pad}>
          <Text style={ui.heading}>
            {section === "Reposts" ? "No reposts yet" : "No posts yet"}
          </Text>
          {owner && (
            <Copy>
              {section === "Reposts"
                ? "Tap Repost on a community post to share it here."
                : "Use the + in Community to share your first moment."}
            </Copy>
          )}
        </View>
      )}
      {grid.map((p, i) =>
        i % 3 === 0 ? (
          <View
            key={p.id}
            style={{
              flexDirection: "row",
              width: "100%",
              aspectRatio: 9 / 4,
            }}
          >
            {grid.slice(i, i + 3).map((post) => (
              <Tile
                key={post.id}
                post={post}
                author={post.author === "me" ? person.name : post.author}
                open={() => showPost(post)}
              />
            ))}
          </View>
        ) : null,
      )}
    </>
  );
}
