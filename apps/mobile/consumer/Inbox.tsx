import { useState } from "react";
import { View, Text, Image } from "react-native";
import { colors as c } from "@duke/design";
import { Icon, ui } from "../ui/Grove";
import { Action, Avatar, Copy, pictures, s } from "./Kit";
import type { Photo } from "./model";
import type { activity, SavedDraft } from "./activity";

export function Bell({ count, open }: { count: number; open: () => void }) {
  return (
    <Action
      label={count ? "Notifications, " + count + " unread" : "Notifications"}
      onPress={open}
      icon="bell"
    >
      {count > 0 && (
        <Text
          style={{
            position: "absolute",
            right: 1,
            top: 1,
            backgroundColor: c.peach,
            color: c.ink,
            borderRadius: 12,
            minWidth: 19,
            lineHeight: 19,
            fontSize: 12,
            fontFamily: "InterBold",
            textAlign: "center",
          }}
        >
          {count}
        </Text>
      )}
    </Action>
  );
}
type Items = ReturnType<typeof activity>;
export function Inbox({
  items,
  portrait,
  mark,
  open,
}: {
  items: Items;
  portrait: (a: string) => Photo;
  mark: () => void;
  open: (item: Items[number]) => void;
}) {
  const [unread, filter] = useState(false);
  const count = items.filter((i) => i.unread).length;
  const visible = items.filter((i) => !unread || i.unread);
  return (
    <>
      <View style={[s.row, { padding: 12, flexWrap: "wrap" }]}>
        {["All", "Unread"].map((label, i) => {
          const active = unread === !!i;
          return (
            <Action
              key={label}
              label={label}
              selected={active}
              onPress={() => filter(!!i)}
              style={[
                s.pill,
                {
                  paddingHorizontal: 14,
                  backgroundColor: active ? c.plum : c.lilac,
                },
              ]}
            >
              <Text style={[ui.label, { color: active ? c.surface : c.plum }]}>
                {label}
                {i && count ? " · " + count : ""}
              </Text>
            </Action>
          );
        })}
        {count > 0 && (
          <Action
            label="Mark all as read"
            style={{ marginLeft: "auto" }}
            onPress={mark}
          />
        )}
      </View>
      {!visible.length && (
        <View style={[s.pad, s.center]}>
          <Icon name="bell" color={c.plum} width={34} />
          <Text style={ui.heading}>You’re all caught up.</Text>
          <Copy small>
            {unread
              ? "Select All to see earlier notifications."
              : "New activity will appear here."}
          </Copy>
        </View>
      )}
      {visible.map((item, i) => (
        <View key={item.id}>
          {visible[i - 1]?.day !== item.day && (
            <Text
              accessibilityRole="header"
              style={[ui.heading, { marginHorizontal: 18, marginVertical: 10 }]}
            >
              {item.day}
            </Text>
          )}
          <Action
            label={
              (item.unread ? "Unread, " : "") +
              (item.actor ?? (item.order ? "Store" : "Clinics")) +
              " " +
              item.message +
              " " +
              item.time
            }
            onPress={() => open(item)}
            style={[
              s.line,
              {
                paddingHorizontal: 16,
                paddingVertical: 15,
                gap: 12,
                backgroundColor: item.unread ? "#FFF4EE" : c.surface,
              },
            ]}
          >
            {item.actor ? (
              <Avatar
                size={46}
                name={item.actor}
                photo={portrait(item.actor)}
              />
            ) : (
              <View
                style={[
                  s.center,
                  {
                    width: 46,
                    height: 46,
                    borderRadius: 23,
                    backgroundColor: c.blush,
                  },
                ]}
              >
                <Icon
                  name={item.order ? "parcel" : "calendar"}
                  color={c.plum}
                />
              </View>
            )}
            <View style={s.fill}>
              <Text style={[ui.body, { lineHeight: 21 }]}>
                <Text style={ui.label}>
                  {item.actor ?? (item.order ? "Store" : "Clinics")}
                </Text>
                {item.actor ? " " : " · "}
                {item.message}
              </Text>
              <View style={s.row}>
                {item.unread && (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: c.terracotta,
                    }}
                  />
                )}
                <Text style={s.small}>{item.time} ago</Text>
              </View>
            </View>
            {item.photo ? (
              <Image
                source={pictures[item.photo]}
                style={{ width: 50, height: 54, borderRadius: 10 }}
              />
            ) : (
              <Icon name="next" color={c.muted} />
            )}
          </Action>
        </View>
      ))}
    </>
  );
}
export function Drafts({
  list,
  resume,
  remove,
  create,
}: {
  list: SavedDraft[];
  resume: (id: number) => void;
  remove: (id: number) => void;
  create: () => void;
}) {
  const [pending, confirm] = useState<number>();
  return (
    <View style={s.pad}>
      <View style={s.row}>
        <Icon name="lock" color={c.plum} />
        <Text style={[s.small, s.fill]}>
          Only you can see these drafts. They disappear when this preview
          session ends.
        </Text>
      </View>
      {!list.length && (
        <>
          <Text style={ui.heading}>No drafts yet</Text>
          <Copy>Choose Save draft in New post to finish it later.</Copy>
        </>
      )}
      {list.map(({ id, content }, index) => (
        <View key={id} style={[s.line, { paddingVertical: 10 }]}>
          <View style={s.row}>
            <Action
              label={"Resume draft " + (index + 1)}
              onPress={() => resume(id)}
              style={s.fill}
            >
              {content.media[0] ? (
                <Image
                  source={pictures[content.media[0].photo]}
                  style={{ width: 64, height: 76, borderRadius: 10 }}
                />
              ) : (
                <View
                  style={[
                    s.center,
                    {
                      width: 64,
                      height: 76,
                      borderRadius: 10,
                      backgroundColor: c.lilac,
                    },
                  ]}
                >
                  <Icon name="pencil" color={c.plum} />
                </View>
              )}
              <View style={s.fill}>
                <Text numberOfLines={3} style={ui.body}>
                  {content.text.trim() ||
                    content.video?.description ||
                    "Photo post"}
                </Text>
                <Text style={s.small}>
                  {content.video
                    ? "Video"
                    : content.media.length
                      ? content.media.length +
                        (content.media.length === 1 ? " photo" : " photos")
                      : "Text only"}{" "}
                  · Tap to edit
                </Text>
              </View>
            </Action>
            <Action
              icon="trash"
              danger
              label={"Delete draft " + (index + 1)}
              onPress={() => confirm(id)}
            />
          </View>
          {pending === id && (
            <View>
              <Copy>Delete this draft permanently?</Copy>
              <View style={s.row}>
                <Action label="Cancel" onPress={() => confirm(undefined)} />
                <Action
                  label="Delete draft"
                  danger
                  onPress={() => {
                    remove(id);
                    confirm(undefined);
                  }}
                />
              </View>
            </View>
          )}
        </View>
      ))}
      <Action
        label="New post"
        style={[s.pill, { backgroundColor: c.peach }]}
        onPress={create}
      />
    </View>
  );
}
