import { Clinics, CareHeader, useClinics } from "./clinics/Clinics";
import { Explore } from "./explore/Explore";
import { discover, discoveries, defaults } from "./explore/discover";
import { useMarket } from "./marketplace/useMarket";
import { Catalogue } from "./marketplace/Catalogue";
import { Checkout, CheckoutBar } from "./marketplace/Checkout";
import { CartButton, ShopHeader } from "./marketplace/ShopKit";
import { useEffect, useState, useRef } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { colors as c, navigation } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import { EmergencyLink, ScanHome, ScanFlow, type Start } from "./Scan";
import type { Report } from "./screening";
import { PostSheet } from "./PostSheet";
import { router, useLocalSearchParams } from "expo-router";
import { Welcome, type Entry } from "./Welcome";
import { Composer } from "./Composer";
import {
  Action,
  Avatar,
  Carousel,
  Copy,
  Dock,
  Input,
  Logo,
  Picker,
  s,
  Title,
  Toggle,
} from "./Kit";
import {
  blank,
  eligible,
  emptyPet,
  initialPosts,
  milo,
  publicPet,
  publish,
  type Option,
  type Photo,
  type Draft,
  type Pet,
  type Post,
} from "./model";

const samplePosts = [...initialPosts, ...discoveries];
const scenes = [
  "Welcome",
  "Home",
  "Account",
  "Scan",
  "Store",
  "Explore",
  "Clinics",
] as const;
type Scene = (typeof scenes)[number];
export default function Preview() {
  const [loaded, error] = useFonts({
    Inter: Inter_400Regular,
    InterBold: Inter_600SemiBold,
    Jakarta: PlusJakartaSans_700Bold,
  });
  const { width, height } = useWindowDimensions(),
    wide = width >= 740,
    framed = width >= 550;
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const [session, restart] = useState<{ id: number; scene: Scene }>({
    id: 0,
    scene:
      preview === "clinics"
        ? "Clinics"
        : preview === "explore"
          ? "Explore"
          : preview === "store"
            ? "Store"
            : preview === "scan"
              ? "Scan"
              : "Welcome",
  });
  const [systemReduce, reduce] = useState(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(reduce);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      reduce,
    );
    return () => sub.remove();
  }, []);
  if (!loaded && !error) return <ActivityIndicator />;
  const launch = (scene: Scene) => restart({ id: session.id + 1, scene });
  return (
    <SafeAreaView
      style={[
        s.fill,
        s.row,
        s.center,
        { backgroundColor: c.ivory, gap: width >= 980 ? 98 : 24 },
      ]}
    >
      {wide && (
        <ScrollView
          style={{ maxWidth: width >= 980 ? 310 : 230, maxHeight: height - 48 }}
          contentContainerStyle={{
            gap: 20,
            flexGrow: 1,
            justifyContent: "center",
          }}
        >
          <Logo />
          <View style={s.stack}>
            <Text style={[ui.label, { letterSpacing: 2, color: c.muted }]}>
              D0.2 / MOBILE
            </Text>
            <Title>Try Pendoya</Title>
            <Copy>Start from the beginning or jump into a sample account.</Copy>
          </View>
          {scenes.map((scene, i) => (
            <Action
              key={scene}
              label={"Start at " + scene}
              onPress={() => launch(scene)}
              style={[
                s.line,
                {
                  justifyContent: "space-between",
                  paddingVertical: 8,
                  borderColor: c.border,
                },
              ]}
            >
              <Text style={s.small}>0{i + 1}</Text>
              <Text style={[ui.body, s.fill]}>
                {
                  [
                    "Onboarding",
                    "Home feed",
                    "Profile & settings",
                    "Pet scan",
                    "Marketplace",
                    "Explore",
                    "Clinics",
                  ][i]
                }
              </Text>
              <Icon name="next" />
            </Action>
          ))}
          <Copy small>
            Development preview · Fictional data only. Choosing a shortcut
            resets your session.
          </Copy>
        </ScrollView>
      )}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[
          { width: "100%", height: "100%", backgroundColor: c.surface },
          framed && [
            s.shadow,
            {
              maxWidth: 410,
              maxHeight: Math.min(852, height - 32),
              borderRadius: 38,
              overflow: "hidden",
              borderWidth: 6,
              borderColor: c.ink,
            },
          ],
        ]}
      >
        <Session
          key={session.id}
          scene={session.scene}
          launch={launch}
          compact={!wide}
          systemReduce={systemReduce}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
type Page =
  | "Feed"
  | "Screening"
  | "Account"
  | "Edit profile"
  | "Saved posts"
  | "Settings"
  | "Pet"
  | "Profile"
  | "Public pet"
  | "Post"
  | "Create"
  | "Report"
  | "Delete post"
  | "Notifications"
  | "Block account";
const account = {
  name: "Lola A.",
  bio: "Long walks with Milo.",
  photo: "garden" as Photo,
};
function Session({
  scene,
  launch,
  compact,
  systemReduce,
}: {
  scene: Scene;
  launch: (v: Scene) => void;
  compact: boolean;
  systemReduce: boolean;
}) {
  const narrow = useWindowDimensions().width < 350;
  const [entry, enter] = useState<Entry>("Splash"),
    [signed, sign] = useState(scene !== "Welcome"),
    [tab, select] = useState(
      scene === "Clinics"
        ? 3
        : scene === "Store"
          ? 2
          : scene === "Scan"
            ? 1
            : 0,
    );
  const [reports, setReports] = useState<Report[]>([]);
  const [scanStart, setScanStart] = useState<Start>("Select pet");
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  function startScan(start: Start) {
    setScanStart(start);
    open("Screening");
  }
  const [pages, stack] = useState<Page[]>(
      scene === "Account" ? ["Feed", "Account"] : ["Feed"],
    ),
    page = pages.at(-1)!;
  const market = useMarket(() =>
    scroll.current?.scrollTo({ y: 0, animated: false }),
  );
  const care = useClinics(scene !== "Welcome", () =>
    scroll.current?.scrollTo({ y: 0, animated: false }),
  );
  const carePage =
    signed && tab === 3 && page === "Feed" && care.page !== "Clinics";
  function clinics(appointments = false) {
    stack(["Feed"]);
    select(3);
    care.go(appointments ? "My appointments" : "Clinics");
  }
  const store = signed && tab === 2 && page === "Feed";
  const shopPage = store && market.route.page !== "Store";
  useEffect(() => {
    if (!market.notice) return;
    const t = setTimeout(() => market.tell(""), 4000);
    return () => clearTimeout(t);
  }, [market.notice, market.tell]);
  const [pets, setPets] = useState<Pet[]>([milo]),
    [pet, setPet] = useState<Pet>(emptyPet()),
    [first, setFirst] = useState(false);
  const [user, setUser] = useState(account),
    [profile, edit] = useState(account),
    [settings, configure] = useState({
      Notifications: true,
      "Privacy · Show activity status": false,
      "Security · Sign-in alerts": true,
      "Accessibility · Reduce motion": false,
    });
  const reduce = systemReduce || settings["Accessibility · Reduce motion"];
  const [posts, update] = useState<Post[]>(() => [...samplePosts]),
    [blocked, block] = useState<string[]>([]),
    [following, follow] = useState<string[]>([]),
    [mode, filter] = useState(scene === "Explore" ? "Explore" : "For You"),
    [filters, setFilters] = useState(defaults);
  const exploring = page === "Feed" && tab === 0 && mode === "Explore";
  const gridOffset = useRef(0);
  const restoreGrid = useRef(false);
  useEffect(() => {
    if (!exploring || !restoreGrid.current) return;
    const y = gridOffset.current;
    const frame = requestAnimationFrame(() => {
      scroll.current?.scrollTo({ y, animated: false });
      restoreGrid.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [exploring]);
  const [author, view] = useState("me"),
    [id, focus] = useState(0),
    [comment, reply] = useState(""),
    [draft, save] = useState<Draft>(),
    [editing, modify] = useState<Post>(),
    [notice, tell] = useState("");
  const [menu, setMenu] = useState<number>();
  const [undo, setUndo] = useState<number>();
  const params = useLocalSearchParams<{ post?: string; "#"?: string }>();
  const target =
    Platform.OS === "web"
      ? String(params["#"] ?? "").match(/^post-(\d+)$/)?.[1]
      : params.post;
  useEffect(() => {
    if (!target) return;
    // Consume the link so opening the same post again triggers navigation.
    router.setParams(
      Platform.OS === "web" ? { "#": undefined } : { post: undefined },
    );
    sign(true);
    select(0);
    focus(Number(target));
    setMenu(undefined);
    tell("");
    reply("");
    stack(["Feed", "Post"]);
  }, [target]);
  useEffect(() => {
    if (!notice) return;
    if (notice === "Post hidden from feeds.") return;

    const timer = setTimeout(() => tell(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  function open(next: Page) {
    if (exploring) restoreGrid.current = true;
    tell("");
    stack([...pages, next]);
  }
  function back() {
    tell("");
    stack(pages.slice(0, -1));
    setFirst(false);
  }
  function home(message = "") {
    restoreGrid.current = false;
    stack(["Feed"]);
    filter("For You");
    select(0);
    tell(message);
    setFirst(false);
  }
  function addPet(p = emptyPet()) {
    setPet(p);
    open("Pet");
  }
  function create() {
    modify(undefined);
    open("Create");
  }
  function name(a: string) {
    return a === "me" ? user.name : a;
  }
  function portrait(a: string): Photo {
    return a === "me"
      ? user.photo
      : (samplePosts.find((p) => p.author === a)?.media[0]?.photo ?? "jump");
  }
  const all = eligible(posts, blocked),
    selectedPost = all.find((p) => p.id === menu),
    post = all.find((p) => p.id === id),
    shown = publicPet(pets, pet.id);
  function change(p: Post) {
    update(posts.map((x) => (x.id === p.id ? p : x)));
  }
  function chooseOption(p: Post, option: Option) {
    setMenu(undefined);
    switch (option) {
      case "Save post":
      case "Remove from saved":
        change({ ...p, saved: !p.saved });
        tell(
          p.saved ? "Removed from saved." : "Saved to Account → Saved posts.",
        );
        break;
      case "Not interested":
        change({ ...p, hidden: true });
        setUndo(p.id);
        if (page !== "Feed") home("Post hidden from feeds.");
        else tell("Post hidden from feeds.");
        break;
      case "Unfollow":
        follow(following.filter((a) => a !== p.author));
        tell("Unfollowed " + p.author + ".");
        break;
      case "Edit post":
        if (p.author === "me") {
          modify(p);
          open("Create");
        }
        break;
      case "Delete post":
        if (p.author === "me") {
          focus(p.id);
          open("Delete post");
        }
        break;
      case "Report post":
        open("Report");
        break;
      case "Block account":
        view(p.author);
        open("Block account");
        break;
    }
  }
  function visit(a: string) {
    view(a);
    open("Profile");
  }
  function followButton(a: string) {
    const has = following.includes(a);
    return (
      <Action
        label={has ? "Unfollow" : "Follow"}
        selected={has}
        onPress={() =>
          follow(has ? following.filter((x) => x !== a) : [...following, a])
        }
      />
    );
  }
  function card(p: Post) {
    const tag = publicPet(pets, p.pet);
    return (
      <View
        key={p.id}
        style={[s.line, { paddingHorizontal: 16, paddingVertical: 12, gap: 6 }]}
      >
        <View style={s.row}>
          <Action
            label={"View " + name(p.author)}
            onPress={() => visit(p.author)}
            style={[s.fill, { justifyContent: "flex-start" }]}
          >
            <Avatar name={name(p.author)} photo={portrait(p.author)} />
            <View style={s.fill}>
              <Text style={ui.label}>{name(p.author)}</Text>
              <Copy small>{p.topic ?? "Public"}</Copy>
            </View>
          </Action>
          {p.author !== "me" && followButton(p.author)}
          <Action
            label="Post options"
            icon="more"
            onPress={() => {
              tell("");
              setMenu(p.id);
            }}
          />
        </View>
        <Carousel media={p.media} />
        {!!p.text && <Copy>{p.text}</Copy>}
        {tag && (
          <Action
            label={"With " + tag.name}
            style={{ alignSelf: "flex-start" }}
            onPress={() => {
              setPet(pets.find((x) => x.id === tag.id)!);
              open("Public pet");
            }}
          />
        )}
        <View style={s.row}>
          <Action
            label={p.liked ? "Unlike" : "Like"}
            selected={!!p.liked}
            icon={p.liked ? "heartFilled" : "heart"}
            danger={p.liked}
            onPress={() => change({ ...p, liked: !p.liked })}
          >
            <Text style={ui.label}>{p.likes + Number(!!p.liked)}</Text>
          </Action>
          {page !== "Post" && (
            <Action
              label="Comments"
              icon="chat"
              onPress={() => {
                focus(p.id);
                reply("");
                open("Post");
              }}
            >
              <Text style={ui.label}>{p.comments.length}</Text>
            </Action>
          )}
        </View>
      </View>
    );
  }
  function feed() {
    if (tab === 2)
      return ["Store", "Product", "Merchant", "Search", "Wishlist"].includes(
        market.route.page,
      ) ? (
        <Catalogue m={market} pet={pets[0]} />
      ) : (
        <Checkout m={market} />
      );
    if (tab === 1) return <ScanHome start={startScan} count={reports.length} />;
    if (tab === 3)
      return (
        <Clinics
          care={care}
          pets={pets}
          addPet={() => addPet()}
          emergency={() => startScan("Emergency")}
        />
      );
    const visible =
      mode === "Explore"
        ? discover(posts, blocked, following, filters, user.name)
        : eligible(
            posts.filter(
              (p) => !p.hidden && (mode === "Following" || !p.featured),
            ),
            blocked,
            mode === "Following" ? following : undefined,
          );
    return (
      <>
        <View style={[s.row, s.line, { paddingHorizontal: 12 }]}>
          {["For You", "Following", "Explore"].map((m) => (
            <Action
              label={m}
              key={m}
              selected={mode === m}
              onPress={() => {
                filter(m);
                tell("");
              }}
              style={[
                s.fill,
                {
                  borderBottomWidth: 3,
                  borderColor: m === mode ? c.terracotta : "transparent",
                },
              ]}
            />
          ))}
        </View>
        {mode === "Explore" ? (
          <Explore
            results={visible}
            filters={filters}
            setFilters={setFilters}
            name={name}
            open={(postId) => {
              focus(postId);
              reply("");
              open("Post");
            }}
            saved={() => open("Saved posts")}
            create={create}
          />
        ) : (
          <>
            {draft && (
              <Action
                label="Resume private draft"
                onPress={create}
                style={{ backgroundColor: c.warningBg }}
              />
            )}
            {visible.length ? (
              visible.map(card)
            ) : (
              <View style={s.pad}>
                <Title>
                  {mode === "Following"
                    ? "Find your people"
                    : "No posts here yet"}
                </Title>
                <Copy>Discover pet lovers or share a moment of your own.</Copy>
                <Button
                  label="Explore posts"
                  onPress={() => {
                    filter("Explore");
                    setFilters(defaults);
                  }}
                />
                <Button secondary label="Create post" onPress={create} />
              </View>
            )}
          </>
        )}
      </>
    );
  }
  function content() {
    switch (page) {
      case "Feed":
        return feed();
      case "Screening":
        return (
          <ScanFlow
            start={scanStart}
            findClinic={() => clinics()}
            pets={pets}
            addPet={() => {
              setScanStart("Select pet");
              addPet();
            }}
            reports={reports}
            save={setReports}
            exit={back}
            scrollTop={() =>
              scroll.current?.scrollTo({ y: 0, animated: false })
            }
            reduce={reduce}
          />
        );
      case "Create":
        return (
          <Composer
            initial={
              editing
                ? { text: editing.text, pet: editing.pet, media: editing.media }
                : (draft ?? blank())
            }
            editing={!!editing}
            pets={pets}
            cancel={back}
            save={(d) => {
              save(d);
              home("Draft saved for this session.");
            }}
            finish={(d) => {
              const next = publish(
                posts,
                pets,
                d,
                editing?.id ?? Date.now(),
                !!editing,
              );
              if (next === posts) {
                back();
                tell("Post unavailable.");
                return;
              }
              update(next);
              if (!editing) save(undefined);
              home(editing ? "Changes saved." : "Post published.");
            }}
          />
        );
      case "Saved posts": {
        const saved = all.filter((p) => p.saved);
        return saved.length ? (
          saved.map(card)
        ) : (
          <View style={s.pad}>
            <Title>No saved posts yet</Title>
            <Copy>
              Open the three dots on a post and choose Save post to keep it here
              during this session.
            </Copy>
            <Button label="Browse posts" onPress={() => home()} />
          </View>
        );
      }
      case "Post":
        if (!post)
          return (
            <View style={s.pad}>
              <Title>Post unavailable</Title>
              <Copy>This post isn’t available in this preview session.</Copy>
              <Button label="Return home" onPress={() => home()} />
            </View>
          );
        return (
          <>
            {card(post)}
            <View style={s.pad}>
              <Text style={ui.heading}>Comments</Text>
              {post.comments.length ? (
                post.comments.map((x, i) => <Copy key={i}>{x}</Copy>)
              ) : (
                <Copy small>Be the first to comment.</Copy>
              )}
              <Input label="Add a comment" value={comment} set={reply} />
              <Button
                label="Send comment"
                disabled={!comment.trim()}
                onPress={() => {
                  change({
                    ...post,
                    comments: [...post.comments, "You · " + comment.trim()],
                  });
                  reply("");
                }}
              />
            </View>
          </>
        );
      case "Delete post":
        return (
          post?.author === "me" && (
            <View style={s.pad}>
              <Copy>Remove this post and its comments?</Copy>
              <Button
                label="Confirm deletion"
                onPress={() => {
                  update(posts.filter((p) => p.id !== id));
                  home("Post deleted.");
                }}
              />
            </View>
          )
        );
      case "Report":
        return (
          <View style={s.pad}>
            <Copy>
              Why are you reporting this post? No report leaves the preview.
            </Copy>
            {[
              "Animal cruelty",
              "Harassment",
              "Scam",
              "Dangerous health advice",
            ].map((reason) => (
              <Button
                key={reason}
                secondary
                label={reason}
                onPress={() => home("Sample report recorded · " + reason)}
              />
            ))}
          </View>
        );
      case "Block account":
        return (
          author !== "me" && (
            <View style={s.pad}>
              <Copy>Hide posts from {author} across this preview?</Copy>
              <Button
                label="Confirm block"
                onPress={() => {
                  block([...blocked, author]);
                  follow(following.filter((a) => a !== author));
                  home("Account blocked.");
                }}
              />
            </View>
          )
        );
      case "Notifications":
        return (
          <View style={s.pad}>
            <Title>You’re all caught up.</Title>
            <Button
              label="Manage notifications"
              onPress={() => open("Settings")}
            />
          </View>
        );
      case "Profile":
      case "Public pet": {
        const isPet = page === "Public pet",
          label = isPet ? shown?.name : name(author);
        if (!label)
          return (
            <View style={s.pad}>
              <Copy>Profile unavailable.</Copy>
            </View>
          );
        const list = all.filter((p) =>
          isPet ? p.pet === shown?.id : p.author === author,
        );
        return (
          <>
            <View style={s.pad}>
              <Avatar
                name={label}
                size={90}
                photo={isPet ? shown?.photo : portrait(author)}
              />
              <Title>{label}</Title>
              {isPet ? (
                <Copy>
                  {[shown?.species, shown?.breed].filter(Boolean).join(" · ")}
                </Copy>
              ) : author === "me" ? (
                <>
                  <Copy>{user.bio}</Copy>
                  {pets
                    .filter((p) => p.visible)
                    .map((p) => (
                      <Action
                        key={p.id}
                        label={p.name}
                        onPress={() => {
                          setPet(p);
                          open("Public pet");
                        }}
                      />
                    ))}
                </>
              ) : (
                followButton(author)
              )}
              <Text style={ui.heading}>{isPet ? "Tagged posts" : "Posts"}</Text>
              {!list.length && <Copy small>No posts yet.</Copy>}
            </View>
            {list.map(card)}
          </>
        );
      }
      case "Account":
        return (
          <View style={s.pad}>
            <View style={s.row}>
              <Avatar name={user.name} photo={user.photo} size={72} />
              <View style={s.fill}>
                <Text style={ui.heading}>{user.name}</Text>
                <Copy small>{user.bio}</Copy>
              </View>
            </View>
            <Button
              label="Edit profile"
              onPress={() => {
                edit(user);
                open("Edit profile");
              }}
            />
            <Button
              secondary
              label="Settings"
              onPress={() => open("Settings")}
            />
            <Button
              label="Saved posts"
              secondary
              onPress={() => open("Saved posts")}
            />
            <Button
              label="Scan history"
              secondary
              onPress={() => startScan("Scan history")}
            />
            <Button
              label="My appointments"
              secondary
              onPress={() => clinics(true)}
            />
            <Button
              label="My orders"
              secondary
              onPress={() => {
                stack(["Feed"]);
                select(2);
                market.go({ page: "My orders" });
              }}
            />
            <Action label="View public profile" onPress={() => visit("me")} />
            <Text style={ui.heading}>My pets</Text>
            {pets.length === 0 && (
              <Copy small>You can post with or without a pet.</Copy>
            )}
            {pets.map((p) => (
              <View key={p.id} style={ui.card}>
                <View style={s.row}>
                  <Avatar name={p.name} photo={p.photo} />
                  <View style={s.fill}>
                    <Text style={ui.label}>{p.name}</Text>
                    <Copy small>
                      {p.visible ? "Public" : "Private"} · {p.species}
                    </Copy>
                  </View>
                  <Action label="Edit pet" onPress={() => addPet(p)} />
                </View>
                {p.visible && (
                  <Action
                    label="View pet profile"
                    onPress={() => {
                      setPet(p);
                      open("Public pet");
                    }}
                  />
                )}
              </View>
            ))}
            <Button secondary label="Add a pet" onPress={() => addPet()} />
            <Action label="Sign out" onPress={() => launch("Welcome")} />
          </View>
        );
      case "Edit profile":
        return (
          <View style={s.pad}>
            <Text style={ui.label}>Profile photo</Text>
            <Picker
              selected={[profile.photo]}
              choose={(photo) => edit({ ...profile, photo })}
            />
            <Input
              label="Display name"
              value={profile.name}
              set={(name) => edit({ ...profile, name })}
            />
            <Input
              label="Bio"
              value={profile.bio}
              lines={3}
              set={(bio) => edit({ ...profile, bio })}
            />
            <Button
              label="Save profile"
              disabled={!profile.name.trim()}
              onPress={() => {
                setUser(profile);
                back();
                tell("Profile saved.");
              }}
            />
          </View>
        );
      case "Settings":
        return (
          <View style={s.pad}>
            <Copy small>
              Sample preferences last until you reset this session.
            </Copy>
            {Object.entries(settings).map(([label, on]) => (
              <Toggle
                key={label}
                label={label}
                on={on}
                toggle={() => configure({ ...settings, [label]: !on })}
              />
            ))}
            {blocked.map((a) => (
              <Action
                key={a}
                label={"Unblock " + a}
                onPress={() => block(blocked.filter((b) => b !== a))}
              />
            ))}
          </View>
        );
      case "Pet":
        return (
          <View style={s.pad}>
            <Title>{pet.id ? "Edit pet" : "Meet your pet"}</Title>
            <Input
              label="Pet name"
              value={pet.name}
              set={(name) => setPet({ ...pet, name })}
            />
            <Input
              label="Species"
              value={pet.species}
              set={(species) => setPet({ ...pet, species })}
            />
            <Input
              label="Breed (optional)"
              value={pet.breed}
              set={(breed) => setPet({ ...pet, breed })}
            />
            <Text style={ui.label}>Photo · optional</Text>
            <Picker
              selected={pet.photo ? [pet.photo] : []}
              choose={(photo) =>
                setPet({
                  ...pet,
                  photo: pet.photo === photo ? undefined : photo,
                })
              }
            />
            <Toggle
              label="Public pet profile"
              on={pet.visible}
              toggle={() => setPet({ ...pet, visible: !pet.visible })}
            />
            <Copy small>
              {pet.visible
                ? "Name, species, photo and tagged posts will be public."
                : "Only you can see this pet. Public tags will be removed."}
            </Copy>
            {pet.visible && pet.breed.trim() !== "" && (
              <Toggle
                label="Show breed"
                on={pet.showBreed}
                toggle={() => setPet({ ...pet, showBreed: !pet.showBreed })}
              />
            )}
            <Button
              label="Save pet"
              disabled={!pet.name.trim() || !pet.species.trim()}
              onPress={() => {
                setPets(
                  pet.id
                    ? pets.map((p) => (p.id === pet.id ? pet : p))
                    : [...pets, { ...pet, id: pets.length + 1 }],
                );
                if (!pet.visible && pet.id) {
                  update(
                    posts.map((p) =>
                      p.pet === pet.id ? { ...p, pet: undefined } : p,
                    ),
                  );
                  if (draft?.pet === pet.id) save({ ...draft, pet: undefined });
                }
                back();
                tell("Pet saved.");
              }}
            />
            {first && <Action label="Skip for now" onPress={back} />}
          </View>
        );
    }
  }
  return (
    <>
      <View
        style={s.fill}
        accessibilityElementsHidden={!!selectedPost}
        importantForAccessibility={
          selectedPost ? "no-hide-descendants" : "auto"
        }
      >
        {compact && (
          <View
            style={[
              s.row,
              { backgroundColor: c.subtle, paddingHorizontal: 14 },
            ]}
          >
            <Text style={[s.small, s.fill]}>Preview · Sample data</Text>
            <Action label="Restart" onPress={() => launch("Welcome")} />
            {!signed && (
              <Action label="Try feed" onPress={() => launch("Home")} />
            )}
          </View>
        )}
        {signed && page === "Feed" && !shopPage && !carePage && (
          <View
            style={[
              s.row,
              { paddingHorizontal: 10, paddingVertical: 5 },
              tab !== 0 && { paddingLeft: 20, paddingVertical: 10, gap: 0 },
            ]}
          >
            {tab === 0 && (
              <Action label="Create post" icon="plus" onPress={create} />
            )}
            <View style={s.fill}>
              {tab === 0 ? (
                <Logo />
              ) : (
                <Text
                  accessibilityRole="header"
                  style={[s.title, { fontSize: narrow ? 24 : 28 }]}
                >
                  {tab === 1 ? "Pet scan" : navigation[tab]?.[1]}
                </Text>
              )}
            </View>
            {tab === 1 && (
              <EmergencyLink press={() => startScan("Emergency")} />
            )}
            {store && (
              <Action
                label="Wishlist"
                icon="heart"
                onPress={() => market.go({ page: "Wishlist" })}
              />
            )}
            {tab === 0 && (
              <Action
                label="Notifications"
                icon="bell"
                onPress={() => open("Notifications")}
              />
            )}
            {store && <CartButton m={market} />}
            <Action label="Account" onPress={() => open("Account")}>
              <Avatar name={user.name} photo={user.photo} />
            </Action>
          </View>
        )}
        {signed &&
          page !== "Feed" &&
          page !== "Create" &&
          page !== "Screening" && (
            <View style={[s.row, s.line, { padding: 6 }]}>
              <Action
                icon={page === "Account" ? "close" : "back"}
                label={page === "Account" ? "Close account" : "Back"}
                onPress={back}
              />
              <Text accessibilityRole="header" style={ui.heading}>
                {page}
              </Text>
            </View>
          )}
        {carePage && <CareHeader care={care} />}
        {shopPage && <ShopHeader m={market} />}
        {store && !!market.notice && (
          <View style={[s.row, { backgroundColor: c.subtle, paddingLeft: 14 }]}>
            <Text accessibilityLiveRegion="polite" style={[s.fill, ui.label]}>
              {market.notice}
            </Text>
            <Action
              label="Dismiss store message"
              icon="close"
              onPress={() => market.tell("")}
            />
          </View>
        )}
        {!!notice && (
          <View
            style={[s.row, { backgroundColor: c.successBg, paddingLeft: 12 }]}
          >
            <Text accessibilityLiveRegion="polite" style={[ui.label, s.fill]}>
              {notice}
            </Text>
            {notice === "Post hidden from feeds." && (
              <Action
                label="Undo"
                onPress={() => {
                  update(
                    posts.map((p) =>
                      p.id === undo ? { ...p, hidden: false } : p,
                    ),
                  );
                  tell("");
                  setUndo(undefined);
                }}
              />
            )}
            <Action
              label="Dismiss message"
              icon="close"
              onPress={() => tell("")}
            />
          </View>
        )}
        <ScrollView
          ref={scroll}
          scrollEventThrottle={16}
          onScroll={
            exploring
              ? (e) => {
                  if (!restoreGrid.current)
                    gridOffset.current = Math.max(
                      0,
                      e.nativeEvent.contentOffset.y,
                    );
                }
              : undefined
          }
          key={signed ? pages.length + page + tab : "entry"}
          style={s.fill}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {signed ? (
            content()
          ) : (
            <Welcome
              screen={entry}
              go={enter}
              reduce={reduce}
              start={(name) => {
                sign(true);
                if (name) {
                  setPets([]);
                  setUser({ ...account, name, bio: "" });
                  setFirst(true);
                  addPet();
                }
              }}
            />
          )}
        </ScrollView>
        {store && <CheckoutBar m={market} />}
        {signed && page === "Feed" && !shopPage && !carePage && (
          <Dock
            tab={tab}
            select={(v) => {
              tell("");
              market.tell("");
              select(v);
            }}
            reduce={reduce}
          />
        )}
      </View>
      {selectedPost && (
        <PostSheet
          post={selectedPost}
          following={following}
          author={name(selectedPost.author)}
          photo={portrait(selectedPost.author)}
          reduce={reduce}
          close={() => setMenu(undefined)}
          choose={(option) => chooseOption(selectedPost, option)}
          done={(message) => {
            setMenu(undefined);
            tell(message);
          }}
        />
      )}
    </>
  );
}
