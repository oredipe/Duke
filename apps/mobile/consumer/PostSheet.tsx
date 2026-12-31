import { useEffect, useState, useRef } from "react";
import {
  Animated,
  BackHandler,
  Clipboard,
  Share,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors as c, type IconName } from "@duke/design";
import { Icon, ui } from "../ui/Grove";
import { Action, Avatar, Copy, s } from "./Kit";
import {
  shareContent,
  postOptions,
  type Option,
  type Post,
  type Photo,
} from "./model";

const icons: Record<Option, IconName> = {
  "Save post": "bookmark",
  "Remove from saved": "check",
  Share: "share",
  "Copy link": "link",
  "Copy text": "link",
  "Not interested": "hide",
  Unfollow: "unfollow",
  "Report post": "flag",
  "Block account": "block",
  "Edit post": "pencil",
  "Delete post": "trash",
};
export function PostSheet({
  post,
  startSharing,
  quote,
  following,
  author,
  photo,
  reduce,
  close,
  choose,
  done,
}: {
  post: Post;
  startSharing: boolean;
  quote: () => void;
  following: string[];
  author: string;
  photo: Photo;
  reduce: boolean;
  close: () => void;
  choose: (o: Option) => void;
  done: (text: string) => void;
}) {
  const [sharing, share] = useState(startSharing),
    [fallback, setFallback] = useState("");
  const offset = useRef(new Animated.Value(reduce ? 0 : 100)).current;
  const panel = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    const animation = Animated.timing(offset, {
      toValue: 0,
      duration: reduce ? 0 : 180,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [offset, reduce]);
  const dismiss = useRef(close);
  dismiss.current = close;
  useEffect(() => {
    if (Platform.OS !== "web") {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        dismiss.current();
        return true;
      });
      return () => sub.remove();
    }
    const previous = document.activeElement as HTMLElement | null;
    const root = panel.current as unknown as HTMLElement;
    const buttons = () =>
      Array.from(root.querySelectorAll<HTMLElement>('button,[role="button"]'));

    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss.current();
      }
      if (e.key === "Tab") {
        const items = buttons();
        const i = items.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        items[
          (i + (e.shiftKey ? -1 : 1) + items.length) % items.length
        ]?.focus();
      }
    }
    document.addEventListener("keydown", keys);
    return () => {
      document.removeEventListener("keydown", keys);
      previous?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (Platform.OS === "web") {
      const root = panel.current as unknown as HTMLElement;
      root.querySelector<HTMLElement>('button,[role="button"]')?.focus();
    }
  }, [sharing]);
  const { url, text } = shareContent(post);
  const value = url ?? text;
  async function send() {
    try {
      if (Platform.OS === "web") await navigator.share({ text, url });
      else await Share.share({ message: url ? text + "\n" + url : text });
      if (panel.current) close();
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setFallback(value);
    }
  }
  async function copy() {
    try {
      if (Platform.OS === "web") await navigator.clipboard.writeText(value);
      else Clipboard.setString(value);
      if (panel.current)
        done(url ? "Demo post link copied." : "Post text copied.");
    } catch {
      setFallback(value);
    }
  }
  function run(o: Option) {
    if (o === "Share") share(true);
    else if (o === "Copy link" || o === "Copy text") void copy();
    else choose(o);
  }
  const options = postOptions(post, following);
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { justifyContent: "flex-end", backgroundColor: "rgba(34,20,39,0.42)" },
      ]}
      accessibilityViewIsModal
    >
      <Pressable
        accessible={false}
        style={StyleSheet.absoluteFill}
        onPress={close}
      />
      <Animated.View
        style={{
          maxHeight: "92%",
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          backgroundColor: c.surface,
          padding: 18,
          paddingTop: 10,
          transform: [{ translateY: offset }],
        }}
      >
        <View
          ref={panel}
          style={{ flexShrink: 1 }}
          {...(Platform.OS === "web"
            ? { role: "dialog" as const, "aria-modal": true }
            : {})}
          accessibilityLabel={
            (sharing ? "Share post by " : "Post options, ") + author
          }
        >
          <View style={[s.row, { marginBottom: 10 }]}>
            <Avatar photo={photo} name={author} size={42} />
            <View style={s.fill}>
              <Text accessibilityRole="header" style={ui.heading}>
                {sharing ? "Share post" : "Post options"}
              </Text>
              <Text numberOfLines={1} style={s.small}>
                {author}
              </Text>
            </View>
            <Action icon="close" label="Close post options" onPress={close} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            {sharing ? (
              <View style={s.stack}>
                <Text numberOfLines={3} style={ui.body}>
                  {text}
                </Text>
                <Copy small>
                  {url
                    ? "The link opens the original sample post. Your session’s replies stay here."
                    : "This post exists only in your session. Only text or media descriptions can be shared."}
                </Copy>
                {!post.hidden && (
                  <Action style={s.pill} label="Quote post" onPress={quote} />
                )}
                <Action
                  label={url ? "Copy link" : "Copy text"}
                  onPress={copy}
                />
                {(Platform.OS !== "web" ||
                  typeof navigator.share === "function") && (
                  <Action label="Share via…" onPress={send} />
                )}
                <Action label="Back to options" onPress={() => share(false)} />
              </View>
            ) : (
              <>
                <View
                  style={[s.row, { alignItems: "stretch", marginBottom: 12 }]}
                >
                  {options.slice(0, 3).map((o) => (
                    <Action
                      key={o}
                      label={o}
                      onPress={() => run(o)}
                      style={[
                        s.fill,
                        {
                          backgroundColor: c.subtle,
                          borderRadius: 18,
                          paddingVertical: 16,
                          flexDirection: "column",
                        },
                      ]}
                    >
                      <Icon name={icons[o]} width={24} />
                      <Text
                        style={[
                          ui.label,
                          {
                            fontSize: 13,
                            color: c.plum,
                            textAlign: "center",
                          },
                        ]}
                      >
                        {o}
                      </Text>
                    </Action>
                  ))}
                </View>
                {options.slice(3).map((o) => {
                  const danger =
                    o === "Block account" ||
                    o === "Delete post" ||
                    o === "Report post";
                  return (
                    <Action
                      key={o}
                      label={o}
                      icon={icons[o]}
                      danger={danger}
                      onPress={() => run(o)}
                      style={[
                        s.line,
                        {
                          justifyContent: "flex-start",
                          gap: 14,
                          paddingHorizontal: 8,
                          minHeight: 56,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          ui.body,
                          s.fill,
                          { color: danger ? c.error : c.ink },
                        ]}
                      >
                        {o}
                      </Text>
                    </Action>
                  );
                })}
              </>
            )}
            {!!fallback && (
              <View style={ui.card}>
                <Copy small>Select and copy manually.</Copy>
                <Text selectable style={ui.body}>
                  {fallback}
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  );
}
