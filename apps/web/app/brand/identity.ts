/// <reference types="next/image-types/global" />
import { colors } from "@duke/design";
import garden from "./assets/garden.webp";
import jump from "./assets/jump.webp";
import sofa from "./assets/sofa.webp";

export const concepts = [
  {
    id: "grove",
    name: "Grove",
    photo: garden,
    alt: "A woman hugging a happy golden retriever in a garden",
    font: "Plus Jakarta Sans",
    personality: "Warm, grounded, reassuring",
    line: "A better life together.",
    note: "A paw with a heart at its centre. Peach highlights the next action. Deep plum anchors headings and navigation.",
    colors: [colors.plum, colors.lilac, colors.peach, colors.ivory, colors.ink],
    owner: "Ada",
    pet: "Milo",
    caption: "He stayed still for exactly one photo.",
  },
  {
    id: "play",
    name: "Bounce",
    photo: jump,
    alt: "A black and white puppy leaping against a bright blue sky",
    font: "Nunito",
    personality: "Bright, playful, sociable",
    line: "Good days. Great company.",
    note: "A floppy-eared smile makes the app easy to spot. Rounded letters, sky blue and a flash of lime put the community first.",
    colors: ["#243CC3", "#C5E5FF", "#E0FA73", "#F4FAFF", "#122054"],
    owner: "Tobi",
    pet: "Ollie",
    caption: "Four paws off the ground. Still missed the ball.",
  },
  {
    id: "clay",
    name: "Hearth",
    photo: sofa,
    alt: "A brown tabby kitten enjoying a chin scratch on a terracotta sofa",
    font: "Fraunces",
    personality: "Quiet, intimate, editorial",
    line: "Because they’re family.",
    note: "A curled tail draws a letter P. A soft serif, terracotta and blush give pet stories the feel of a family album.",
    colors: ["#86361F", "#F6D0BB", "#E99B72", "#FFF6EC", "#43251C"],
    owner: "Sade",
    pet: "Kiki",
    caption: "One more minute before I get up. She insists.",
  },
] as const;
export type Concept = (typeof concepts)[number];
