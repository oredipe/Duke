import { postLabels } from "./communityLabels";
import { ClipPlayer } from "./ClipPlayer";
import { PreviewStatusBar } from "./PreviewStatusBar";
import { forYou } from "./discovery";
import { ThreadCare } from "./ThreadCare";
import { CommunityReports, ReportForm } from "./ReportViews";
import {
  addFlag,
  alreadyFlagged,
  subject,
  type Target,
  type Flag,
} from "./reporting";
import { BrowseGroups, GroupHeader, SuggestGroup } from "./CommunityViews";
import {
  directory,
  discussions,
  canPost,
  type GroupName,
  type Suggestion,
} from "./communities";
import { deliveryUpdates } from "./marketplace/tracking";
import { HomeOrders } from "./marketplace/Orders";
import { ReviewDesk, DemoRoles } from "./marketplace/ReviewDesk";
import { invitations } from "./marketplace/feedback";
import { Filters } from "./clinics/Filters";
import { defaults as clinicDefaults } from "./clinics/model";
import { Dashboard } from "./HomeDashboard";
import { examples, type Reminder } from "./dashboard";
import { SocialProfile } from "./SocialProfile";
import {
  sampleProfile as account,
  newProfile,
  inSampleAlbum,
  pastPosts,
} from "./social";
import { Drawer, type Destination, type Mode } from "./Drawer";
import { DetailsForm, Records, Verification } from "./AccountViews";
import { detailsError, type Details, type Grant } from "./identity";
import { Clinics, CareHeader, useClinics } from "./clinics/Clinics";
import { Explore } from "./explore/Explore";
import { discover, discoveries, defaults } from "./explore/discover";
import { Delivery } from "./marketplace/Delivery";
import { useMarket } from "./marketplace/useMarket";
import { Catalogue } from "./marketplace/Catalogue";
import { CheckoutSteps } from "./marketplace/Payment";
import { Checkout, CheckoutBar } from "./marketplace/Checkout";
import { CartButton, ShopHeader } from "./marketplace/ShopKit";
import { useEffect, useState, useRef } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import { Conversation, Quote } from "./Conversation";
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
  quoteSource,
  threadRows,
  eligible,
  emptyPet,
  initialPosts,
  milo,
  publicPet,
  publish,
  type Option,
  type Photo,
  type Pet,
  type Post,
} from "./model";

import { dayLabel } from "./clinics/model";
import { Bell, Inbox, Drafts } from "./Inbox";
import {
  activity,
  comment as sampleComment,
  examples as sampleDrafts,
  putDraft,
  untag,
  type SavedDraft,
} from "./activity";
const samplePosts = [...initialPosts, ...discoveries];
const scenes = [
  "Welcome",
  "Home",
  "Community",
  "Pet lover",
  "Account",
  "Scan",
  "Store",
  "Explore",
  "Clinics",
  "Profile",
  "Notifications",
  "Drafts",
] as const;
type Scene = (typeof scenes)[number];
export default function Preview() {
  const [loaded, error] = useFonts({
    Inter: Inter_400Regular,
    InterBold: Inter_600SemiBold,
    Jakarta: PlusJakartaSans_700Bold,
  });
  const { width, height } = useWindowDimensions(),
    wide = Platform.OS === "web" && width >= 740 && height >= 600,
    framed = Platform.OS === "web" && width >= 550 && height >= 600;
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const demo =
    preview === "market-reviews" ||
    preview === "pet-store" ||
    preview === "product-reviews"
      ? preview
      : "";
  const [session, restart] = useState<{ id: number; scene: Scene }>({
    id: 0,
    scene:
      preview === "notifications"
        ? "Notifications"
        : preview === "drafts"
          ? "Drafts"
          : preview === "home" || preview === "orders"
            ? "Home"
            : preview === "community"
              ? "Community"
              : preview === "lover"
                ? "Pet lover"
                : preview === "profile"
                  ? "Profile"
                  : preview === "account"
                    ? "Account"
                    : preview === "clinics" || preview === "reviews"
                      ? "Clinics"
                      : preview === "explore"
                        ? "Explore"
                        : preview === "store" || preview === "tracking" || demo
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
      edges={["top", "left", "right", "bottom"]}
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
              M1.1 / MOBILE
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
              <Text style={s.small}>{String(i + 1).padStart(2, "0")}</Text>
              <Text style={[ui.body, s.fill]}>
                {
                  [
                    "Onboarding",
                    "Home dashboard",
                    "Community feed",
                    "Without pets",
                    "Profile drawer",
                    "Pet scan",
                    "Marketplace",
                    "Explore",
                    "Clinics",
                    "My profile",
                    "Notifications",
                    "Drafts",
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
              borderRadius: 48,
              overflow: "hidden",
              borderWidth: 6,
              borderColor: c.ink,
            },
          ],
        ]}
      >
        {framed && <PreviewStatusBar />}
        <Session
          key={session.id}
          scene={session.scene}
          demo={session.id === 0 ? demo : ""}
          tracking={session.id === 0 && preview === "tracking"}
          showOrders={
            session.id === 0 && (preview === "orders" || preview === "tracking")
          }
          showReviews={session.id === 0 && preview === "reviews"}
          launch={launch}
          compact={!wide}
          systemReduce={systemReduce}
        />
        {framed && (
          <View
            aria-hidden
            style={{
              height: 5,
              width: 126,
              alignSelf: "center",
              backgroundColor: "#161618",
              borderRadius: 5,
              marginTop: 2,
              marginBottom: 7,
            }}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
type Page =
  | "Feed"
  | "Communities"
  | "Community details"
  | "Suggest a community"
  | "Screening"
  | "My pets"
  | "Health records"
  | "Transactions"
  | "Help & support"
  | "Workspaces"
  | "Delete account"
  | "Archive pet"
  | "Edit profile"
  | "Saved posts"
  | "Address book"
  | "Settings"
  | "Pet"
  | "Visitor view"
  | "Public post"
  | "Profile"
  | "Public pet"
  | "Post"
  | "Create"
  | "Report"
  | "Community reports"
  | "Delete post"
  | "Notifications"
  | "Drafts"
  | "Block account";
function Session({
  tracking,
  showOrders,
  demo,
  showReviews,
  scene,
  launch,
  compact,
  systemReduce,
}: {
  scene: Scene;
  tracking: boolean;
  showOrders: boolean;
  demo: string;
  showReviews: boolean;
  launch: (v: Scene) => void;
  compact: boolean;
  systemReduce: boolean;
}) {
  const narrow = useWindowDimensions().width < 350;
  const [entry, enter] = useState<Entry>("Splash"),
    [signed, sign] = useState(scene !== "Welcome"),
    [tab, select] = useState<(typeof navigation)[number][1]>(
      scene === "Community" || scene === "Drafts" || scene === "Explore"
        ? "Community"
        : scene === "Scan" || scene === "Store" || scene === "Clinics"
          ? scene
          : "Home",
    );
  const seeded = scene !== "Welcome" && scene !== "Pet lover";
  const [current, setCurrent] = useState(1),
    [reminders, setReminders] = useState<Reminder[]>(seeded ? examples : []);
  const [locked, lock] = useState(false);
  const [drawer, showDrawer] = useState(scene === "Account"),
    [appearance, setAppearance] = useState<Mode>("System default");
  const [archived, archive] = useState<Pet[]>([]),
    [info, setInfo] = useState<Record<number, Details>>({
      1: {
        Sex: "Male",
        Birthday: "2023-04-15",
        Allergies: "Chicken",
        Vaccinations: "Rabies · 12 May 2026",
        Weight: "12",
        unit: "kg",
      },
      2: { Weight: "4.2", unit: "kg", Sex: "Female", Birthday: "2024-05-06" },
    }),
    [form, fill] = useState<Details>({}),
    [grants, grant] = useState<Record<number, Grant | undefined>>({});
  const nextPet = useRef(3);
  function navigate(to: Destination) {
    showDrawer(false);
    switch (to) {
      case "My profile":
        return visit("me");
      case "My orders":
      case "Wishlist":
        stack(["Feed"]);
        select("Store");
        market.go({ page: to });
        return;
      case "My appointments":
        return clinics(true);
      case "Scan history":
        return startScan("Scan history");
      case "Log out":
        return launch("Welcome");
      case "Appearance":
        return;
      default:
        open(to);
    }
  }
  const [flags, setFlags] = useState<Flag[]>([]);
  const [flagTarget, reportTarget] = useState<Target>();
  const [appealed, setAppealed] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [scanStart, setScanStart] = useState<Start>("Select pet");
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  function startScan(start: Start) {
    setScanStart(start);
    open("Screening");
  }
  const [pages, stack] = useState<Page[]>(
      scene === "Profile" || scene === "Notifications" || scene === "Drafts"
        ? ["Feed", scene]
        : ["Feed"],
    ),
    page = pages.at(-1)!;
  const market = useMarket(
    () => scroll.current?.scrollTo({ y: 0, animated: false }),
    demo,
    showOrders,
    tracking,
  );
  const care = useClinics(
    seeded,
    () => scroll.current?.scrollTo({ y: 0, animated: false }),
    showReviews,
  );
  const carePage =
    signed && tab === "Clinics" && page === "Feed" && care.page !== "Clinics";
  function clinics(appointments = false) {
    stack(["Feed"]);
    select("Clinics");
    care.go(appointments ? "My appointments" : "Clinics");
  }
  const store = signed && tab === "Store" && page === "Feed";
  const shopPage = store && market.route.page !== "Store";
  useEffect(() => {
    if (!market.notice) return;
    const t = setTimeout(() => market.tell(""), 4000);
    return () => clearTimeout(t);
  }, [market.notice, market.tell]);
  const [pets, setPets] = useState<Pet[]>(
      seeded
        ? [
            { ...milo, breed: "Border Collie" },
            {
              ...emptyPet(),
              name: "Nala",
              species: "Cat",
              breed: "Tabby",
              photo: "sofa",
              id: 2,
            },
          ]
        : [],
    ),
    [pet, setPet] = useState<Pet>(emptyPet()),
    [first, setFirst] = useState(false);
  const activePet = pets.find((p) => p.id === current) ?? pets[0];
  const orderedPets = activePet
    ? [activePet, ...pets.filter((p) => p.id !== activePet.id)]
    : [];
  const [user, setUser] = useState(
      scene === "Pet lover" ? newProfile("Lola Ade") : account,
    ),
    [profile, edit] = useState(account),
    [settings, configure] = useState({
      Notifications: true,
      "Privacy · Show activity status": false,
      "Security · Sign-in alerts": true,
      "Accessibility · Reduce motion": false,
    });
  const reduce = systemReduce || settings["Accessibility · Reduce motion"];
  const [posts, update] = useState<Post[]>(() => [
      ...samplePosts,
      ...(scene === "Pet lover"
        ? []
        : pastPosts.map((p) =>
            p.id === 502
              ? {
                  ...p,
                  comments: [
                    { id: 1, author: "Teni James", text: sampleComment },
                  ],
                }
              : p,
          )),
    ]),
    [blocked, block] = useState<string[]>([]),
    [following, follow] = useState<string[]>([]),
    [mode, filter] = useState(scene === "Explore" ? "Explore" : "For You"),
    [filters, setFilters] = useState(defaults);
  const [group, setGroup] = useState<(typeof directory)[number]>(directory[0]);
  const [joined, setJoined] = useState<GroupName[]>([]);
  const [query, searchGroups] = useState("");
  const [ideas, setIdeas] = useState<Suggestion[]>([]);
  const [destination, setDestination] = useState<GroupName>();
  const exploring =
    page === "Feed" && tab === "Community" && mode === "Explore";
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
    [quoteId, setQuote] = useState<number>(),
    [sharing, setSharing] = useState(false),
    [drafts, save] = useState<SavedDraft[]>(
      scene === "Drafts" ? sampleDrafts : [],
    ),
    [draftId, chooseDraft] = useState<number>(),
    [read, mark] = useState<string[]>([]),
    [editing, modify] = useState<Post>(),
    [notice, tell] = useState("");
  const [menu, setMenu] = useState<number>();
  const [undo, setUndo] = useState<number>();
  const params = useLocalSearchParams<{ post?: string; "#"?: string }>();
  const target =
    params.post ??
    (Platform.OS === "web"
      ? String(params["#"] ?? "").match(/^post-(\d+)$/)?.[1]
      : undefined);
  useEffect(() => {
    if (!target) return;
    // Consume the link so opening the same post again triggers navigation.
    router.setParams({ "#": undefined, post: undefined });
    sign(true);
    select("Community");
    focus(Number(target));
    setMenu(undefined);
    tell("");

    stack(["Feed", "Post"]);
  }, [target]);
  useEffect(() => {
    if (!notice) return;
    if (notice === "Post hidden from feeds.") return;

    const timer = setTimeout(() => tell(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const postHistory = useRef(new Map<number, number>());
  function open(next: Page) {
    if (page === "Post") postHistory.current.set(pages.length, id);
    if (exploring) restoreGrid.current = true;
    tell("");
    stack([...pages, next]);
  }
  function back() {
    if (pages.at(-2) === "Post")
      focus(postHistory.current.get(pages.length - 1) ?? id);
    tell("");
    stack(pages.slice(0, -1));
    setFirst(false);
  }
  function community(message = "") {
    restoreGrid.current = false;
    stack(["Feed"]);
    filter("For You");
    select("Community");
    tell(message);
    setFirst(false);
  }
  function addPet(p = emptyPet()) {
    setPet(p);
    fill(info[p.id] ?? {});
    open("Pet");
  }
  function create() {
    compose();
  }
  function compose(id?: number, source?: number, target?: GroupName) {
    setDestination(target);
    setQuote(source);
    chooseDraft(id);
    modify(undefined);
    open("Create");
  }
  function name(a: string) {
    return a === "me" ? user.name : a;
  }
  function portrait(a: string): Photo {
    if (a === "David & Max") return "waves";
    return a === "me"
      ? user.photo
      : (samplePosts.find((p) => p.author === a)?.media[0]?.photo ?? "jump");
  }
  const all = eligible(posts, blocked),
    selectedPost = all.find((p) => p.id === menu),
    post = all.find((p) => p.id === id),
    shown = publicPet(pets, pet.id);
  const appointment = care.visits.find(
    (v) =>
      v.id === 2 &&
      v.status === "Confirmed" &&
      v.date === dayLabel(1) &&
      v.time === "09:00",
  );
  const items = [
    ...deliveryUpdates(market.orders, read),
    ...invitations(market.orders, read),
    ...(seeded ? activity(all, blocked, !!appointment, read) : []),
  ];
  const bell = (
    <Bell
      count={items.filter((i) => i.unread).length}
      open={() => open("Notifications")}
    />
  );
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
        if (page !== "Feed") community("Post hidden from feeds.");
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
        reportTarget({ postId: p.id });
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
        accessibleName={(has ? "Unfollow " : "Follow ") + name(a)}
        selected={has}
        onPress={() =>
          follow(has ? following.filter((x) => x !== a) : [...following, a])
        }
      />
    );
  }
  function card(p: Post, reason?: string) {
    const tag = publicPet(pets, p.pet);
    const detail = page === "Post";
    const count = threadRows(p, blocked).length;
    const labels = postLabels(p, name(p.author), count);
    const source =
      p.quoteId === undefined
        ? undefined
        : quoteSource(posts, p.quoteId, blocked);
    function thread() {
      focus(p.id);

      open("Post");
    }
    const shared = p.repostedBy ?? [],
      reposted = shared.includes("me");
    return (
      <View
        key={p.id}
        style={[
          s.line,
          { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 4, gap: 7 },
        ]}
      >
        {reason && <Text style={[s.small, { color: c.plum }]}>{reason}</Text>}
        <View style={s.row}>
          <Action
            label={"View " + name(p.author)}
            onPress={() => visit(p.author)}
            style={[s.fill, { justifyContent: "flex-start" }]}
          >
            <Avatar name={name(p.author)} photo={portrait(p.author)} />
            <View style={s.fill}>
              <Text style={ui.label}>{name(p.author)}</Text>
              <Copy small>
                {[p.group ?? p.topic ?? "Public", p.postedAgo]
                  .filter(Boolean)
                  .join(" · ")}
              </Copy>
            </View>
          </Action>
          {p.author !== "me" && followButton(p.author)}
          <Action
            label={labels.options}
            icon="more"
            onPress={() => {
              tell("");
              setSharing(false);
              setMenu(p.id);
            }}
          />
        </View>
        {!!p.text &&
          (detail ? (
            <Copy>{p.text}</Copy>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={p.text}
              accessibilityHint="Open replies"
              onPress={thread}
            >
              <Copy>{p.text}</Copy>
            </Pressable>
          ))}
        {p.video && <ClipPlayer clip={p.video} />}
        <Carousel media={p.media} compact={!detail} />
        {p.quoteId !== undefined && (
          <Quote
            source={source}
            author={source && name(source.author)}
            open={() => {
              if (source) {
                focus(source.id);
                open("Post");
              }
            }}
          />
        )}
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
        <View
          style={[
            s.row,
            { justifyContent: "space-between", gap: 0, flexWrap: "wrap" },
          ]}
        >
          {!detail && (
            <Action label={labels.replies} icon="chat" onPress={thread}>
              <Text style={ui.label}>{count}</Text>
            </Action>
          )}
          {p.author !== "me" && (
            <Action
              label={labels.repost}
              selected={reposted}
              onPress={() => {
                change({
                  ...p,
                  repostedBy: reposted
                    ? shared.filter((x) => x !== "me")
                    : [...shared, "me"],
                });
                tell(
                  reposted ? "Repost removed." : "Reposted to your profile.",
                );
              }}
            >
              <Icon
                name="reset"
                color={reposted ? c.terracotta : c.plum}
                width={20}
              />
              <Text
                style={[ui.label, { color: reposted ? c.terracotta : c.plum }]}
              >
                {shared.length}
              </Text>
            </Action>
          )}
          <Action
            label={labels.likes}
            selected={!!p.liked}
            icon={p.liked ? "heartFilled" : "heart"}
            danger={p.liked}
            onPress={() => change({ ...p, liked: !p.liked })}
          >
            <Text style={ui.label}>{p.likes + Number(!!p.liked)}</Text>
          </Action>
          <Action
            label={labels.share}
            icon="share"
            onPress={() => {
              tell("");
              setSharing(true);
              setMenu(p.id);
            }}
          />
          <Action
            label={labels.save}
            selected={!!p.saved}
            onPress={() =>
              chooseOption(p, p.saved ? "Remove from saved" : "Save post")
            }
            style={{
              borderRadius: 24,
              backgroundColor: p.saved ? c.lilac : "transparent",
            }}
          >
            <Icon name={p.saved ? "check" : "bookmark"} width={21} />
          </Action>
        </View>
      </View>
    );
  }
  function feed() {
    if (tab === "Home")
      return (
        <Dashboard
          orders={
            <HomeOrders
              orders={market.orders}
              all={() => {
                market.setOrderTab("Ongoing");
                navigate("My orders");
              }}
              open={(id) => {
                select("Store");
                market.openOrder(id);
              }}
            />
          }
          name={user.name}
          pets={pets}
          selected={activePet}
          setPet={setCurrent}
          info={info}
          edit={addPet}
          reduce={reduce}
          visits={care.visits}
          visit={(v) => {
            care.set(v);
            care.go("Appointment");
            select("Clinics");
          }}
          appointments={() => clinics(true)}
          clinics={() => {
            care.search("");
            care.apply(clinicDefaults);
            clinics();
          }}
          records={() => open("Health records")}
          scan={() => startScan("Select pet")}
          shop={(id) => {
            market.choose("All");
            market.filter("All");
            market.search("");
            if (id === undefined) market.home();
            else market.go({ page: "Product", id });
            select("Store");
          }}
          changed={market.changed}
          community={() => community()}
          posts={all}
          post={(id) => {
            focus(id);

            open("Post");
          }}
          manage={() => open("My pets")}
          reminders={reminders}
          save={setReminders}
        />
      );

    if (tab === "Store")
      return [
        "Store",
        "Product",
        "Merchant",
        "Search",
        "Wishlist",
        "All reviews",
      ].includes(market.route.page) ? (
        <Catalogue m={market} pet={activePet} />
      ) : (
        <Checkout m={market} />
      );
    if (tab === "Scan")
      return <ScanHome start={startScan} count={reports.length} />;
    if (tab === "Clinics")
      return (
        <Clinics
          care={care}
          pets={orderedPets}
          addPet={() => addPet()}
          emergency={() => startScan("Emergency")}
        />
      );
    const ranked =
      mode === "For You"
        ? forYou(posts, blocked, following, joined)
        : undefined;
    const visible =
      ranked?.posts ??
      (mode === "Explore"
        ? discover(
            posts.filter((p) => !inSampleAlbum(p)),
            blocked,
            following,
            filters,
            user.name,
          )
        : eligible(
            posts.filter((p) => !p.hidden && !inSampleAlbum(p)),
            blocked,
            following,
          ));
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
        <Action
          label="Browse communities"
          onPress={() => open("Communities")}
          style={[s.line, { paddingHorizontal: 18, backgroundColor: c.ivory }]}
        >
          <Icon name="paw" color={c.terracotta} width={20} />
          <Text style={[ui.label, s.fill, { color: c.plum }]}>
            Browse communities
          </Text>
          {joined.length > 0 && <Copy small>{joined.length} joined</Copy>}
          <Icon name="next" color={c.plum} />
        </Action>
        {mode === "Explore" ? (
          <Explore
            results={visible}
            filters={filters}
            setFilters={setFilters}
            name={name}
            open={(postId) => {
              focus(postId);

              open("Post");
            }}
            saved={() => open("Saved posts")}
          />
        ) : (
          <>
            {drafts.length > 0 && (
              <Action
                label={"Drafts (" + drafts.length + ")"}
                onPress={() => open("Drafts")}
                style={{ backgroundColor: c.lilac }}
              />
            )}
            {visible.length ? (
              visible.map((p) => card(p, ranked?.reasons.get(p.id)))
            ) : (
              <View style={s.pad}>
                <Title>
                  {mode === "Following"
                    ? "Find your people"
                    : "No posts here yet"}
                </Title>
                <Copy>
                  {mode === "Following"
                    ? following.length
                      ? "No posts to show from the people you follow yet."
                      : "Follow someone from a post to see their updates here."
                    : "Discover pet lovers or share a moment of your own."}
                </Copy>
                <Button
                  label="Explore posts"
                  onPress={() => {
                    filter("Explore");
                    setFilters(defaults);
                  }}
                />
              </View>
            )}
          </>
        )}
      </>
    );
  }
  function content() {
    switch (page) {
      case "Communities":
        return (
          <BrowseGroups
            joined={joined}
            query={query}
            search={searchGroups}
            choose={(g) => {
              setGroup(g);
              open("Community details");
            }}
            suggest={() => open("Suggest a community")}
            ideas={ideas}
          />
        );
      case "Suggest a community":
        return (
          <SuggestGroup
            ideas={ideas}
            save={(idea) => {
              setIdeas([...ideas, idea]);
              searchGroups("");
              back();
              tell("Suggestion saved for this session.");
            }}
          />
        );
      case "Community details": {
        const member = joined.includes(group.name);
        const list = discussions(posts, group, blocked);
        return (
          <>
            <GroupHeader
              group={group}
              joined={member}
              toggle={() =>
                setJoined(
                  member
                    ? joined.filter((n) => n !== group.name)
                    : [...joined, group.name],
                )
              }
              create={() => compose(undefined, undefined, group.name)}
            />
            {list.length ? (
              list.map((p) => card(p))
            ) : (
              <View style={s.pad}>
                <Copy>No discussions to show yet.</Copy>
              </View>
            )}
          </>
        );
      }
      case "Feed":
        return feed();
      case "Screening":
        return (
          <ScanFlow
            start={scanStart}
            findClinic={() => clinics()}
            pets={orderedPets}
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
      case "Drafts":
        return (
          <Drafts
            list={drafts}
            resume={compose}
            create={create}
            remove={(id) => save(drafts.filter((x) => x.id !== id))}
          />
        );
      case "Create": {
        const initial = editing
          ? {
              text: editing.text,
              group: editing.group,
              pet: editing.pet,
              media: editing.media,
              video: editing.video,
              quoteId: editing.quoteId,
            }
          : (drafts.find((x) => x.id === draftId)?.content ?? {
              ...blank(),
              group: destination,
              quoteId,
            });
        if (!canPost(initial.group, joined))
          return (
            <View style={s.pad}>
              <Title>Join to post</Title>
              <Copy>
                Join {initial.group} to publish here. Your saved content is
                unchanged.
              </Copy>
              <Button label="Go back" onPress={back} />
            </View>
          );
        const source =
          initial.quoteId === undefined
            ? undefined
            : quoteSource(posts, initial.quoteId, blocked);
        return (
          <Composer
            initial={initial}
            source={source}
            author={source && name(source.author)}
            editing={!!editing}
            count={drafts.length}
            browse={
              draftId === undefined
                ? () => stack([...pages.slice(0, -1), "Drafts"])
                : undefined
            }
            pets={pets}
            cancel={back}
            save={(d) => {
              save(putDraft(drafts, draftId ?? Date.now(), d));
              community("Draft saved for this session.");
            }}
            finish={(d) => {
              if (!canPost(d.group, joined)) return;
              const next = publish(
                posts,
                pets,
                d,
                editing?.id ?? Date.now(),
                !!editing,
                blocked,
              );
              if (next === posts) {
                back();
                tell("Post unavailable.");
                return;
              }
              update(next);
              if (!editing) save(drafts.filter((x) => x.id !== draftId));
              if (
                d.group &&
                pages.at(-2) === "Community details" &&
                group.name === d.group
              ) {
                back();
                tell("Discussion published.");
                return;
              }
              community(editing ? "Changes saved." : "Post published.");
            }}
          />
        );
      }
      case "Saved posts": {
        const saved = all.filter((p) => p.saved);
        return saved.length ? (
          saved.map((p) => card(p))
        ) : (
          <View style={s.pad}>
            <Title>No saved posts yet</Title>
            <Copy>
              Open the three dots on a post and choose Save post to keep it here
              during this session.
            </Copy>
            <Button label="Browse posts" onPress={() => community()} />
          </View>
        );
      }
      case "Post":
        if (!post)
          return (
            <View style={s.pad}>
              <Title>Post unavailable</Title>
              <Copy>This post isn’t available in this preview session.</Copy>
              <Button label="Return to community" onPress={() => community()} />
            </View>
          );
        return (
          <>
            {card(post)}
            <ThreadCare
              key={"care-" + post.id}
              emergency={() => startScan("Emergency")}
              clinics={() => {
                care.search("");
                care.apply(clinicDefaults);
                clinics();
              }}
              scan={() => startScan("Select pet")}
            />
            <Conversation
              report={(replyId) => {
                reportTarget({ postId: post.id, replyId });
                open("Report");
              }}
              key={"replies-" + post.id}
              post={post}
              blocked={blocked}
              portrait={portrait}
              change={change}
            />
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
                  community("Post deleted.");
                }}
              />
            </View>
          )
        );
      case "Community reports":
        return (
          <CommunityReports
            flags={flags}
            appealed={appealed}
            appeal={() => setAppealed(true)}
          />
        );
      case "Report": {
        const item = flagTarget && subject(posts, blocked, flagTarget);
        if (!item || !flagTarget)
          return (
            <View style={s.pad}>
              <Copy>This content is unavailable.</Copy>
            </View>
          );
        return (
          <ReportForm
            kind={flagTarget.replyId === undefined ? "Post" : "Reply"}
            author={name(item.author)}
            excerpt={item.text}
            reported={alreadyFlagged(flags, flagTarget)}
            submit={(reason) =>
              setFlags((prev) =>
                addFlag(prev, posts, blocked, { ...flagTarget, reason }),
              )
            }
            history={() => stack([...pages.slice(0, -1), "Community reports"])}
          />
        );
      }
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
                  community("Account blocked.");
                }}
              />
            </View>
          )
        );
      case "Notifications":
        return (
          <Inbox
            items={items}
            portrait={portrait}
            mark={() => mark(items.map((x) => x.id))}
            open={(item) => {
              if (item.unread) mark([...read, item.id]);
              if (item.order) {
                if (item.group !== undefined)
                  market.openOrder(item.order, item.group);
                else market.go({ page: "Order details", id: item.order });
                select("Store");
                stack(["Feed"]);
              } else if (item.post) {
                focus(item.post);

                open("Post");
              } else if (item.actor) visit(item.actor);
              else if (appointment) {
                care.set(appointment);
                care.go("Appointment");
                select("Clinics");
                stack(["Feed"]);
              }
            }}
          />
        );
      case "Public post":
        return post ? (
          <View style={s.pad}>
            <Avatar name={name(post.author)} photo={portrait(post.author)} />
            <Text style={ui.heading}>{name(post.author)}</Text>
            {!!post.text && <Copy>{post.text}</Copy>}
            {post.video && <ClipPlayer clip={post.video} />}
            <Carousel media={post.media} />
            <Copy small>{post.likes + Number(!!post.liked)} likes</Copy>
          </View>
        ) : (
          <Copy>Post unavailable.</Copy>
        );
      case "Visitor view":
      case "Profile": {
        const mine = author === "me",
          visitor = page === "Visitor view";
        const person = mine
          ? user
          : {
              ...newProfile(author),
              photo: portrait(author),
              username: author.toLowerCase().replace(/[^a-z0-9]/g, ""),
              about: all.find((p) => p.author === author)?.topic ?? "",
              followers: 218 + Number(following.includes(author)),
            };
        return (
          <SocialProfile
            person={person}
            author={author}
            all={all}
            following={mine ? following.length : 32}
            pets={mine ? pets : []}
            edit={() => {
              edit(user);
              open("Edit profile");
            }}
            preview={() => (visitor ? back() : open("Visitor view"))}
            follow={followButton(author)}
            showPet={(p) => {
              setPet(p);
              open("Public pet");
            }}
            showPost={(p) => {
              focus(p.id);

              open(visitor ? "Public post" : "Post");
            }}
            visitor={visitor}
          />
        );
      }
      case "Public pet": {
        if (!shown)
          return (
            <View style={s.pad}>
              <Copy>Profile unavailable.</Copy>
            </View>
          );
        const list = all.filter((p) => p.pet === shown.id);
        return (
          <>
            <View style={s.pad}>
              <Avatar name={shown.name} size={90} photo={shown.photo} />
              <Title>{shown.name}</Title>
              <Copy>
                {[shown.species, shown.breed].filter(Boolean).join(" · ")}
              </Copy>
              <Text style={ui.heading}>Tagged posts</Text>
              {!list.length && <Copy small>No posts yet.</Copy>}
            </View>
            {list.map((p) =>
              pages.includes("Visitor view") ? (
                <Action
                  key={p.id}
                  label={p.text || "View post"}
                  onPress={() => {
                    focus(p.id);
                    open("Public post");
                  }}
                />
              ) : (
                card(p)
              ),
            )}
          </>
        );
      }
      case "Workspaces":
      case "Delete account":
        return (
          <Verification
            deletion={page === "Delete account"}
            lock={() => lock(true)}
            done={() => launch("Welcome")}
            back={back}
          />
        );
      case "Transactions":
        return (
          <View style={s.pad}>
            {market.orders.length === 0 ? (
              <>
                <Title>No transactions yet</Title>
                <Copy>Confirmed sample purchases will appear here.</Copy>
                <Button
                  label="Visit store"
                  onPress={() => {
                    stack(["Feed"]);
                    select("Store");
                    market.go({ page: "Store" });
                  }}
                />
              </>
            ) : (
              market.orders.map((o) => (
                <View key={o.id} style={ui.card}>
                  <Copy>
                    Order #{o.id} · Paid · {o.method} · ₦
                    {o.total.toLocaleString("en-NG")}
                  </Copy>
                  <Action
                    label="My orders"
                    onPress={() => navigate("My orders")}
                  />
                </View>
              ))
            )}
          </View>
        );
      case "Help & support":
        return (
          <View style={s.pad}>
            <Title>How can we help?</Title>
            <View style={ui.card}>
              <Text style={ui.label}>Where are my pet’s details?</Text>
              <Copy>
                Open My pets and choose Edit pet. Your health records are
                private even if you turn on a public pet profile.
              </Copy>
              <Action label="My pets" onPress={() => open("My pets")} />
            </View>
            <View style={ui.card}>
              <Text style={ui.label}>How do I stop sharing?</Text>
              <Copy>
                Open Health records and choose Revoke access under your vet’s
                name.
              </Copy>
              <Action
                label="Health records"
                onPress={() => open("Health records")}
              />
            </View>
          </View>
        );
      case "Health records":
        return (
          <View style={s.pad}>
            <Copy small>
              Private · Fictional records. Sharing is simulated.
            </Copy>
            {!pets.length && (
              <>
                <Title>No pets yet</Title>
                <Button label="Add a pet" onPress={() => addPet()} />
              </>
            )}
            {orderedPets.map((p) => (
              <Records
                key={p.id}
                pet={p}
                data={info[p.id] ?? {}}
                grant={grants[p.id]}
                share={(g) => grant({ ...grants, [p.id]: g })}
                edit={() => addPet(p)}
              />
            ))}
          </View>
        );
      case "Archive pet":
        return (
          <View style={s.pad}>
            <Title>Archive {pet.name}?</Title>
            <Copy>
              This hides their profile and stops sharing. Past records and
              orders are kept.
            </Copy>
            <Button
              label="Confirm archive"
              onPress={() => {
                archive([...archived, { ...pet, visible: false }]);
                setPets(pets.filter((p) => p.id !== pet.id));
                grant({ ...grants, [pet.id]: undefined });
                update(
                  posts.map((p) =>
                    p.pet === pet.id ? { ...p, pet: undefined } : p,
                  ),
                );
                save(untag(drafts, pet.id));
                back();
                tell("Pet archived.");
              }}
            />
            <Action label="Cancel" onPress={back} />
          </View>
        );
      case "My pets":
        return (
          <View style={s.pad}>
            <Button
              label="Preview private pet care"
              onPress={() => router.push("/account?preview=pets")}
            />
            <Copy small>
              Opens a separate fictional account with health records and vet
              sharing.
            </Copy>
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
                <View style={ui.row}>
                  <Action
                    label="Health records"
                    onPress={() => open("Health records")}
                  />
                  <Action
                    label="Archive pet"
                    danger
                    onPress={() => {
                      setPet(p);
                      open("Archive pet");
                    }}
                  />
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
            {archived.length > 0 && (
              <Text style={ui.heading}>Archived pets</Text>
            )}
            {archived.map((p) => (
              <View style={s.row} key={p.id}>
                <Text style={[s.fill, ui.label]}>{p.name}</Text>
                <Action
                  label="Restore"
                  onPress={() => {
                    archive(archived.filter((a) => a.id !== p.id));
                    setPets([...pets, p]);
                    tell("Pet restored privately.");
                  }}
                />
              </View>
            ))}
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
              label="Username"
              value={profile.username}
              set={(username) => edit({ ...profile, username })}
            />
            <Copy small>Use 3–24 letters, numbers or underscores.</Copy>
            <Input
              label="About"
              value={profile.about}
              set={(about) => edit({ ...profile, about })}
            />
            <Input
              label="Bio"
              value={profile.bio}
              lines={3}
              set={(bio) => edit({ ...profile, bio })}
            />
            <Text style={ui.heading}>More about you</Text>
            <Copy small>
              Optional and public. Leave a field blank to hide it. Keep contact
              and medical details private.
            </Copy>
            <Input
              label="City or region"
              value={profile.location}
              set={(location) => edit({ ...profile, location })}
            />
            <Button
              label="Save profile"
              disabled={
                !profile.name.trim() ||
                !/^[a-z0-9_]{3,24}$/i.test(profile.username)
              }
              onPress={() => {
                setUser(profile);
                back();
                tell("Profile saved.");
              }}
            />
          </View>
        );
      case "Address book":
        return <Delivery m={market} book onNotice={tell} />;
      case "Settings":
        return (
          <View style={s.pad}>
            <Copy small>
              Sample preferences last until you reset this session.
            </Copy>
            <Action
              label="Address book"
              onPress={() => open("Address book")}
              style={[ui.card, { flexDirection: "row", alignItems: "center" }]}
            >
              <Icon name="home" />
              <View style={s.fill}>
                <Text style={ui.label}>Address book</Text>
                <Copy small>Manage delivery addresses</Copy>
              </View>
              <Icon name="next" width={18} />
            </Action>
            <Action
              label="Switch workspace"
              onPress={() => open("Workspaces")}
            />
            {Object.entries(settings).map(([label, on]) => (
              <Toggle
                key={label}
                label={label}
                on={on}
                toggle={() => configure({ ...settings, [label]: !on })}
              />
            ))}
            <Action
              label="Edit profile"
              onPress={() => {
                edit(user);
                open("Edit profile");
              }}
            />
            <Action
              label="Request account deletion"
              danger
              onPress={() => open("Delete account")}
            />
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
            <DetailsForm data={form} set={fill} />
            {!!detailsError(form) && (
              <Text
                accessibilityRole="alert"
                style={[ui.label, { color: c.error }]}
              >
                {detailsError(form)}
              </Text>
            )}
            <Button
              label="Save pet"
              disabled={
                !!detailsError(form) || !pet.name.trim() || !pet.species.trim()
              }
              onPress={() => {
                const newId = pet.id || nextPet.current++;
                setCurrent(newId);
                setInfo({ ...info, [newId]: form });
                if (grants[newId] && info[newId] !== form)
                  grant({ ...grants, [newId]: undefined });
                setPets(
                  pet.id
                    ? pets.map((p) => (p.id === pet.id ? pet : p))
                    : [...pets, { ...pet, id: newId }],
                );
                if (!pet.visible && pet.id) {
                  update(
                    posts.map((p) =>
                      p.pet === pet.id ? { ...p, pet: undefined } : p,
                    ),
                  );
                  save(untag(drafts, pet.id));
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
  const showDock = signed && page === "Feed" && !shopPage && !carePage;
  const showCreate = showDock && tab === "Community";
  const [dockHeight, measureDock] = useState(78);
  const clearance = showDock ? dockHeight : 0;
  if (demo && market.role !== "Buyer")
    return (
      <>
        <DemoRoles m={market} />
        <ReviewDesk key={market.role} m={market} />
      </>
    );
  return (
    <>
      {demo && <DemoRoles m={market} />}
      {Platform.OS === "web" && tab === "Community" && (
        <style>{`
        #communityPreview :focus-visible {
          outline: 3px solid ${c.plum};
          outline-offset: -3px;
          box-shadow: inset 0 0 0 5px white;
        }
        #communityContent {scroll-padding-block: 12px ${clearance + (showCreate ? 80 : 12)}px}
        @media (forced-colors: active){#communityPreview :focus-visible{outline-color:Highlight}}
      `}</style>
      )}
      <View
        style={s.fill}
        nativeID={tab === "Community" ? "communityPreview" : undefined}
        pointerEvents={drawer || care.filters ? "none" : "auto"}
        aria-hidden={care.filters || !!selectedPost}
        accessibilityElementsHidden={drawer || care.filters || !!selectedPost}
        importantForAccessibility={
          drawer || care.filters || selectedPost
            ? "no-hide-descendants"
            : "auto"
        }
      >
        {compact && !demo && (
          <View
            style={[
              s.row,
              { backgroundColor: c.subtle, paddingHorizontal: 14 },
            ]}
          >
            <Text style={[s.small, s.fill]}>Preview · Sample data</Text>
            <Action label="Restart" onPress={() => launch("Welcome")} />
            {!signed && (
              <Action label="Try Home" onPress={() => launch("Home")} />
            )}
          </View>
        )}
        {signed && page === "Feed" && !shopPage && !carePage && (
          <View
            style={[
              s.row,
              { paddingRight: 10, paddingLeft: 20, paddingVertical: 5 },
              tab !== "Community" && {
                paddingLeft: 20,
                paddingVertical: 10,
                gap: 0,
              },
            ]}
          >
            <View style={s.fill}>
              {tab === "Home" ? (
                <Logo />
              ) : (
                <Text
                  accessibilityRole="header"
                  style={[s.title, { fontSize: narrow ? 24 : 28 }]}
                >
                  {tab === "Scan" ? "Pet scan" : tab}
                </Text>
              )}
            </View>
            {tab === "Scan" && (
              <EmergencyLink press={() => startScan("Emergency")} />
            )}
            {store && (
              <Action
                label="Wishlist"
                icon="heart"
                style={{ paddingLeft: 12 }}
                onPress={() => market.go({ page: "Wishlist" })}
              />
            )}
            {(tab === "Home" || tab === "Community") && bell}
            {store && <CartButton m={market} />}
            <Action label="Account" onPress={() => showDrawer(true)}>
              <Avatar name={user.name} photo={user.photo} />
            </Action>
          </View>
        )}
        {signed &&
          !locked &&
          page !== "Feed" &&
          page !== "Create" &&
          page !== "Screening" && (
            <View style={[s.row, s.line, { padding: 6 }]}>
              <Action icon="back" label="Back" onPress={back} />
              <Text accessibilityRole="header" style={[ui.heading, s.fill]}>
                {page === "Profile" && author === "me" ? "My profile" : page}
              </Text>
              {page === "Notifications" && (
                <Action
                  label="Manage notifications"
                  icon="gear"
                  onPress={() => open("Settings")}
                />
              )}
              {page === "Profile" && author === "me" && (
                <>
                  {bell}
                  <Action
                    label="Settings"
                    icon="gear"
                    onPress={() => open("Settings")}
                  />
                </>
              )}
            </View>
          )}
        {carePage && <CareHeader care={care} />}
        {shopPage && (
          <>
            <ShopHeader m={market} />
            <CheckoutSteps m={market} />
          </>
        )}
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
        <View style={s.fill}>
          <ScrollView
            ref={scroll}
            nativeID={tab === "Community" ? "communityContent" : undefined}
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
            contentContainerStyle={{
              flexGrow: 1,
              paddingBottom: clearance + (showCreate ? 80 : 0),
            }}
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
                  if (!name && !seeded) {
                    setPets([milo]);
                    setReminders(examples);
                  }

                  if (name) {
                    setPets([]);
                    setUser(newProfile(name));
                    update([...samplePosts]);
                    setFirst(true);
                    addPet();
                  }
                }}
              />
            )}
          </ScrollView>
          {showCreate && (
            <Action
              label="Create post"
              onPress={create}
              style={[
                s.shadow,
                {
                  position: "absolute",
                  right: 18,
                  bottom: clearance + 12,
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: c.terracotta,
                },
              ]}
            >
              <Icon name="plus" width={28} color={c.surface} />
            </Action>
          )}
          {showDock && (
            <View
              pointerEvents="box-none"
              onLayout={(e) => measureDock(e.nativeEvent.layout.height)}
              style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}
            >
              <Dock
                tab={navigation.findIndex(([, label]) => label === tab)}
                select={(v) => {
                  tell("");
                  market.tell("");
                  select(navigation[v]![1]);
                }}
                reduce={reduce}
              />
            </View>
          )}
        </View>
        {carePage &&
          (care.page === "Clinic details" || care.page === "All reviews") && (
            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderTopWidth: 1,
                borderColor: c.line,
                backgroundColor: c.surface,
              }}
            >
              <Button
                label="Book appointment"
                onPress={() => care.go("Veterinarian")}
              />
            </View>
          )}
        {store && <CheckoutBar m={market} />}
      </View>
      {care.filters && <Filters care={care} />}
      {drawer && (
        <Drawer
          user={user}
          count={pets.length}
          reduce={reduce}
          mode={appearance}
          setMode={setAppearance}
          close={() => showDrawer(false)}
          go={navigate}
        />
      )}
      {selectedPost && (
        <PostSheet
          post={selectedPost}
          startSharing={sharing}
          quote={() => {
            setMenu(undefined);
            compose(undefined, selectedPost.id);
          }}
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
