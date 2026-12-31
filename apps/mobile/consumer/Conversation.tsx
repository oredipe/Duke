import { useState } from "react";
import { Text, View, Pressable } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import { Action, Avatar, Copy, Input, pictures, s } from "./Kit";
import { Image } from "react-native";
import { appendReply, threadRows, type Post, type Photo } from "./model";

export function Quote({
  source,
  author,
  open,
}: {
  source?: Post;
  author?: string;
  open?: () => void;
}) {
  if (!source)
    return (
      <View style={ui.card}>
        <Copy small>Original post unavailable.</Copy>
      </View>
    );
  const photo = source.media[0];
  const body = (
    <View
      style={[
        s.row,
        {
          padding: 12,
          borderWidth: 1,
          borderColor: c.line,
          borderRadius: 16,
          backgroundColor: c.subtle,
        },
      ]}
    >
      <View style={[s.fill, { gap: 4 }]}>
        <Text style={ui.label}>{author}</Text>
        {source.video && <Copy small>Video · {source.video.description}</Copy>}
        {!!source.text && (
          <Text style={ui.body} numberOfLines={4}>
            {source.text}
          </Text>
        )}
      </View>
      {photo && (
        <Image
          source={pictures[photo.photo]}
          accessible
          accessibilityLabel={photo.alt}
          style={{ width: 60, height: 60, borderRadius: 10 }}
        />
      )}
      {open && <Icon name="next" width={16} />}
    </View>
  );
  return open ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={"Open original post by " + author}
      onPress={open}
    >
      {body}
    </Pressable>
  ) : (
    body
  );
}

export function Conversation({
  post,
  blocked,
  change,
  report,
  portrait,
}: {
  post: Post;
  blocked: string[];
  change: (p: Post) => void;
  report: (id: number) => void;
  portrait: (a: string) => Photo;
}) {
  const [parent, target] = useState<number>(),
    [text, write] = useState("");
  const rows = threadRows(post, blocked);
  const [sent, announce] = useState(false);
  const name = (a: string) => (a === "me" ? "You" : a);
  function editor(author?: string) {
    return (
      <View style={{ gap: 8 }}>
        <Input
          label={author ? "Reply to " + name(author) : "Add a reply"}
          autoFocus={!!author}
          lines={2}
          value={text}
          set={(value) => {
            announce(false);
            write(value);
          }}
        />
        <View style={[s.row, { justifyContent: "flex-end", flexWrap: "wrap" }]}>
          {author && (
            <Action
              label="Cancel"
              onPress={() => {
                target(undefined);
                write("");
              }}
            />
          )}
          <Button
            label="Send reply"
            disabled={!text.trim()}
            onPress={() => {
              const next = appendReply(post, blocked, text, parent);
              if (next !== post) {
                change(next);
                announce(true);
                write("");
                target(undefined);
              }
            }}
          />
        </View>
      </View>
    );
  }
  return (
    <View style={s.pad}>
      <Text accessibilityRole="header" style={ui.heading}>
        Replies · {rows.length}
      </Text>
      {sent && (
        <Text accessibilityRole="alert" style={s.small}>
          Reply added.
        </Text>
      )}
      {!rows.length && <Copy small>Be the first to reply.</Copy>}
      {rows.map(({ reply: r, parent: to, depth }) => (
        <View
          key={r.id}
          style={{
            marginLeft: Math.min(depth, 2) * 16,
            borderLeftWidth: depth ? 2 : 0,
            borderColor: c.lilac,
            paddingLeft: depth ? 10 : 0,
            gap: 6,
          }}
        >
          <View style={s.row}>
            <Avatar
              name={name(r.author)}
              photo={portrait(r.author)}
              size={30}
            />
            <View style={s.fill}>
              <Text style={ui.label}>{name(r.author)}</Text>
              {to && <Copy small>Replying to {name(to.author)}</Copy>}
            </View>
          </View>
          <Copy>{r.text}</Copy>
          <View style={[s.row, { flexWrap: "wrap" }]}>
            <Action
              label={"Reply to " + name(r.author)}
              onPress={() => target(r.id)}
            >
              <Text style={[ui.label, { color: c.plum }]}>Reply</Text>
            </Action>
            <Action
              label={
                (r.liked ? "Unlike" : "Like") + " reply by " + name(r.author)
              }
              selected={!!r.liked}
              danger={r.liked}
              icon={r.liked ? "heartFilled" : "heart"}
              onPress={() =>
                change({
                  ...post,
                  comments: post.comments.map((x) =>
                    x === r ? { ...x, liked: !x.liked } : x,
                  ),
                })
              }
            />
            {r.author !== "me" && (
              <Action
                label={"Report reply by " + r.author}
                onPress={() => report(r.id)}
              >
                <Text style={[ui.label, { color: c.plum }]}>Report</Text>
              </Action>
            )}
          </View>
          {parent === r.id && editor(r.author)}
        </View>
      ))}
      {parent === undefined && editor()}
    </View>
  );
}
