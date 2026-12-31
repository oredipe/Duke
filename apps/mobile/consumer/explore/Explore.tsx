import { useState } from "react";
import { Image, View, Text, ScrollView, StyleSheet } from "react-native";
import { colors as c } from "@duke/design";
import { ui, Icon, Button } from "../../ui/Grove";
import { SearchField, Action, Copy, pictures, s } from "../Kit";
import type { Post } from "../model";
import { topics, defaults } from "./discover";

export function Tile({
  post,
  author,
  open,
}: {
  post: Post;
  author: string;
  open: () => void;
}) {
  const cover = post.media[0];
  const likes = post.likes + Number(!!post.liked);
  return (
    <Action
      label={
        author +
        " · " +
        (cover?.alt ?? post.video?.description ?? post.text) +
        " · " +
        likes +
        " likes"
      }
      onPress={open}
      style={{ width: "33.333333%", height: "100%", padding: 0.75 }}
    >
      <View
        style={{
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor: c.plum,
        }}
      >
        {cover ? (
          <Image
            source={pictures[cover.photo]}
            style={{ position: "absolute", width: "100%", height: "100%" }}
          />
        ) : (
          <View style={[s.fill, { padding: 10, gap: 8 }]}>
            {post.video ? (
              <Text style={[ui.label, { color: c.peach }]}>▶ Video</Text>
            ) : (
              <Icon name="chat" color={c.lilac} />
            )}
            <Text numberOfLines={4} style={[ui.label, { color: c.ivory }]}>
              {post.text || post.video?.description}
            </Text>
          </View>
        )}
        {post.media.length > 1 && (
          <View
            style={{
              position: "absolute",
              right: 9,
              top: 9,
              width: 18,
              height: 18,
              backgroundColor: "#202D3477",
              borderRadius: 4,
              borderWidth: 1.5,
              borderColor: c.surface,
            }}
          >
            <View
              style={{
                width: 14,
                height: 14,
                borderRadius: 3,
                backgroundColor: c.surface,
                top: 3,
                right: 3,
              }}
            />
          </View>
        )}
        <View
          style={[
            s.row,
            {
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              padding: 9,
              paddingTop: 26,
              gap: 5,
              backgroundImage:
                "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.72) 100%)",
            },
          ]}
        >
          <Icon
            name={post.liked ? "heartFilled" : "heart"}
            color={post.liked ? c.peach : c.surface}
            width={16}
          />
          <Text style={[ui.label, { color: c.surface, fontSize: 13 }]}>
            {likes}
          </Text>
        </View>
      </View>
    </Action>
  );
}
function Sliders({ active }: { active: boolean }) {
  const color = c.plum;
  return (
    <View style={{ width: 20, gap: 6 }}>
      {[3, 11].map((left) => (
        <View key={left} style={{ height: 2, backgroundColor: color }}>
          <View
            style={{
              position: "absolute",
              left,
              top: -2,
              width: 6,
              height: 6,
              borderWidth: 1.5,
              borderRadius: 4,
              borderColor: color,
              backgroundColor: active ? c.lilac : c.surface,
            }}
          />
        </View>
      ))}
    </View>
  );
}
const pill = StyleSheet.create({
  chip: {
    paddingHorizontal: 15,
    borderRadius: 24,
    borderColor: c.line,
    borderWidth: 1,
  },
  active: { backgroundColor: c.peach, borderColor: c.terracotta },
});
export function Explore({
  results,
  filters,
  setFilters,
  name,
  open,
  saved,
}: {
  results: Post[];
  filters: typeof defaults;
  setFilters: (v: typeof defaults) => void;
  name: (a: string) => string;
  open: (id: number) => void;
  saved: () => void;
}) {
  const [sorting, show] = useState(false);
  const active = sorting || filters.sort !== defaults.sort;
  const filtering =
    filters.query || filters.topic !== "All" || filters.sort !== defaults.sort;
  return (
    <>
      <View
        style={[
          s.row,
          { paddingLeft: 14, paddingRight: 6, paddingTop: 12, gap: 3 },
        ]}
      >
        <View style={s.fill}>
          <SearchField
            label="Search people and topics"
            value={filters.query}
            onChangeText={(query) => setFilters({ ...filters, query })}
          />
        </View>
        <Action icon="bookmark" label="Saved posts" onPress={saved} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={{ flexGrow: 0 }}
        contentContainerStyle={{
          paddingHorizontal: 14,
          paddingVertical: 10,
          gap: 7,
        }}
      >
        <Action
          label="Explore filters"
          selected={active}
          style={[
            pill.chip,
            { paddingHorizontal: 12 },
            active && { backgroundColor: c.lilac, borderColor: c.plum },
          ]}
          onPress={() => show(!sorting)}
        >
          <Sliders active={active} />
        </Action>
        {topics.map((t) => (
          <Action
            key={t}
            label={t}
            selected={filters.topic === t}
            onPress={() => setFilters({ ...filters, topic: t })}
            style={[pill.chip, filters.topic === t && pill.active]}
          >
            <Text
              style={[
                ui.label,
                { color: filters.topic === t ? c.ink : c.plum },
              ]}
            >
              {t}
            </Text>
          </Action>
        ))}
      </ScrollView>
      {sorting && (
        <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
          {(["Recommended", "Most liked", "Following"] as const).map((sort) => (
            <Action
              key={sort}
              label={"Show " + sort}
              selected={sort === filters.sort}
              onPress={() => {
                setFilters({ ...filters, sort });
                show(false);
              }}
            >
              <Text style={[ui.label, s.fill]}>{sort}</Text>
              {sort === filters.sort && <Icon name="check" />}
            </Action>
          ))}
        </View>
      )}
      {!sorting && filters.sort !== defaults.sort && (
        <Action
          label="Clear Explore filter"
          style={{ alignSelf: "flex-start", marginLeft: 16 }}
          onPress={() => setFilters({ ...filters, sort: defaults.sort })}
        >
          <Text style={ui.label}>{filters.sort}</Text>
          <Icon name="close" width={16} />
        </Action>
      )}
      {results.length ? (
        <View>
          {Array.from({ length: Math.ceil(results.length / 3) }, (_, row) => (
            <View
              key={row}
              style={{
                width: "100%",
                aspectRatio: 9 / 4,
                flexDirection: "row",
              }}
            >
              {results.slice(row * 3, row * 3 + 3).map((p) => (
                <Tile
                  key={p.id}
                  post={p}
                  author={name(p.author)}
                  open={() => open(p.id)}
                />
              ))}
            </View>
          ))}
        </View>
      ) : (
        <View style={s.pad}>
          <Text style={ui.heading}>
            {filtering ? "No matching posts" : "No posts yet"}
          </Text>
          <Copy>
            {filtering
              ? "Try another name or topic, or clear your filters."
              : "Share a moment with the community."}
          </Copy>
          {filtering && (
            <Button
              label="Clear filters"
              onPress={() => {
                show(false);
                setFilters(defaults);
              }}
            />
          )}
        </View>
      )}
    </>
  );
}
