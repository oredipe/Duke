export const colors = {
  peach: "#FFAD8C",
  plum: "#593A62",
  lilac: "#F0E6F4",
  blush: "#FFE5D9",
  terracotta: "#974024",
  ivory: "#FFF8F3",
  ink: "#202D34",
  surface: "#FFFFFF",
  muted: "#52636A",
  line: "#E3DEDB",
  border: "#788287",
  subtle: "#F9F5F2",
  success: "#155636",
  successBg: "#E2F6E9",
  warning: "#794007",
  warningBg: "#FFF0D8",
  error: "#9A2635",
  errorBg: "#FFF0EF",
  info: "#174F83",
  infoBg: "#EAF3FF",
  urgent: "#801529",
  focus: "#235DA3",
  disabled: "#EBE8E6",
} as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { input: 12, card: 20, pill: 999 } as const;
export const target = 48;
export const type = {
  display: 36,
  title: 24,
  heading: 20,
  body: 16,
  label: 14,
  caption: 13,
} as const;
export const fonts = { heading: "Plus Jakarta Sans", body: "Inter" } as const;
export const icons = {
  community:
    "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20v-1a8 5 0 0 1 16 0v1M17 4a4 4 0 0 1 0 8m2 3q3 1 3 5",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0",
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15h2m4 0h2",
  records:
    "M8 5H5Q3 5 3 7V20Q3 22 5 22H19Q21 22 21 20V7Q21 5 19 5H16M8 3H16V7H8ZM8 14h8m-4-4v8",
  bank: "M2 8l10-5 10 5H2ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20",
  wallet: "M19 7V4L5 6Q2 6 2 9v9q0 2 2 2h16q2 0 2-2V9q0-2-2-2H4M22 11h-5a2.5 2.5 0 0 0 0 5h5M18 13.5h.2",
  card: "M5 5h14q3 0 3 3v9q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM2 10h20M6 15h4",
  gear: "M9 4l1-2h4l1 2 2 1 2-.3 2 3.6-1.6 2.2v3L21 16l-2 3.4-2-.4-2 1-1 2h-4l-1-2-2-1-2 .4L3 16l1.6-2.5v-3L3 8.3l2-3.6L7 5ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.2",
  moon: "M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z",
  exit: "M10 3h8q2 0 2 2v14q0 2-2 2h-8M3 12h12M8 7l-5 5 5 5",
  down: "M5 9l7 7 7-7",
  search: "M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0ZM15 15l6 6",
  cart: "M2 4h3l3 12h11l3-9H6M11 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0",
  parcel: "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 4l9 5",
  minus: "M5 12h14",
  bookmark: "M5 4Q5 3 6 3H18Q19 3 19 4V21L12 16L5 21Z",
  share: "M12 15V2M7 7L12 2L17 7M5 11H3V21H21V11H19",
  link: "M10 14L14 10M9 8L12 5A5 5 0 0 1 19 12L16 15M8 9L5 12A5 5 0 0 0 12 19L15 16",
  hide: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 12H16",
  unfollow:
    "M12 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M2 20v-2a6 5 0 0 1 12 0v2M16 10h6",
  flag: "M5 21V4Q9 2 13 4T21 4V14Q17 16 13 14T5 14",
  block: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M6 6L18 18",
  pencil: "M3 21L4 16L17 3L21 7L8 20ZM14 6L18 10",
  trash: "M3 6H21M6 6L7 21H17L18 6M9 6V3H15V6M10 10V17M14 10V17",
  back: "M14 5l-7 7 7 7",
  next: "M10 5l7 7-7 7",
  bell: "M4 17h16l-2-4v-3a6 6 0 0 0-12 0v3ZM10 20q2 2 4 0M12 2v2",
  chat: "M21 11a9 9 0 0 1-12 8l-6 2 1.6-5A9 9 0 1 1 21 11Z",
  more: "M5 12h.3M12 12h.3M19 12h.3",
  photo: "M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M16 8h.2",
  home: "M3 10 12 3l9 7v10H15v-7H9v7H3Z",
  scan: "M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M3 12h18",
  plus: "M12 4v16M4 12h16",
  store: "M5 8h14l2 13H3L5 8ZM9 9V6a3 3 0 0 1 6 0v3",
  clinic: "M4 21V3h16v18H4ZM9 10h6m-3-3v6m-2 8v-5h4v5",
  heart: "M12 21C9 18 2 14 2 8a5 5 0 0 1 10 0 5 5 0 0 1 10 0c0 6-7 10-10 13Z",
  check: "m4 12 5 5L20 6",
  alert: "M12 3 2 21h20ZM12 10v4m0 3v.2",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2",
  close: "M5 5l14 14M19 5 5 19",
  reset: "M3 5v6h6M3 11a9 9 0 1 1 2 7",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3",
} as const;
export type IconName = keyof typeof icons;
export const navigation = [
  ["home", "Home"],
  ["scan", "Scan"],
  ["community", "Community"],
  ["store", "Store"],
  ["clinic", "Clinics"],
] as const;
export const feedback = {
  Empty: ["info", "Nothing here yet", "Add a pet to see their profile here."],
  Loading: ["info", "Loading profile…", "This may take a moment."],
  Success: [
    "success",
    "Profile saved",
    "Your changes are visible in this preview.",
  ],
  Error: ["error", "Couldn’t save changes", "Your draft is safe. Try again."],
  Warning: ["warning", "You’re offline", "Reconnect before trying again."],
  Permission: [
    "info",
    "Camera access is off",
    "Allow camera access or choose a saved photo.",
  ],
  Urgent: [
    "urgent",
    "Your pet may need urgent care",
    "Contact an emergency veterinary clinic now. Do not wait for a scan.",
  ],
} as const;
export type Example = keyof typeof feedback;
export const examples = Object.keys(feedback) as Example[];
export const toneStyles = {
  success: [colors.success, colors.successBg, "check"],
  warning: [colors.warning, colors.warningBg, "alert"],
  error: [colors.error, colors.errorBg, "alert"],
  info: [colors.info, colors.infoBg, "info"],
  urgent: [colors.surface, colors.urgent, "alert"],
} as const;
export type Tone = keyof typeof toneStyles;
export const paw =
  "M32 25C22 25 21 32 13 40C2 53 14 64 25 59Q32 56 39 59C50 64 62 53 51 40C43 32 42 25 32 25ZM32 51C15 39 28 34 32 40C36 34 49 39 32 51Z";
export const fieldError = (value: string) =>
  value.trim() ? "" : "Enter your pet’s name.";

export type Destination = (typeof navigation)[number][1];
export const navStyles = ["Glide", "Ripple"] as const;
export const accountPaths = ["Edit profile", "Settings"] as const;
export const settings = [
  "Notifications",
  "Privacy",
  "Security",
  "Accessibility",
] as const;
export function canCreate(destination: Destination) {
  return destination === "Community";
}
