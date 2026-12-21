import { canCreate, accountPaths } from "./index";
import { expect, it } from "vitest";
import {
  colors,
  examples,
  feedback,
  fieldError,
  navigation,
  target,
  toneStyles,
} from "./index";
function luminance(hex: string) {
  const linear = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5);
}
function ratio(a: string, b: string) {
  const l = [luminance(a), luminance(b)];
  return (Math.max(...l) + 0.05) / (Math.min(...l) + 0.05);
}
it("checks text contrast of all feedback pairs and Grove actions", () => {
  for (const [a, b] of Object.values(toneStyles))
    expect(ratio(a, b)).toBeGreaterThanOrEqual(4.5);
  for (const [a, b] of [
    [colors.plum, colors.surface],
    [colors.plum, colors.ivory],
    [colors.ink, colors.peach],
    [colors.ink, colors.blush],
    [colors.plum, colors.peach],
    [colors.terracotta, colors.ivory],
    [colors.plum, colors.lilac],
    [colors.muted, colors.disabled],
    [colors.muted, colors.subtle],
  ] as const)
    expect(ratio(a, b)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(colors.border, colors.surface)).toBeGreaterThanOrEqual(3);
  expect(ratio(colors.focus, colors.ivory)).toBeGreaterThanOrEqual(3);
});
it("keeps peach controls distinct on light surfaces", () => {
  for (const fill of [
    colors.peach,
    colors.ivory,
    colors.surface,
    colors.subtle,
  ])
    expect(ratio(colors.terracotta, fill)).toBeGreaterThanOrEqual(3);
  expect(ratio(colors.surface, colors.peach)).toBeLessThan(4.5);
});
it("limits the dock to destinations and sizes controls for touch", () => {
  expect(navigation.map(([, label]) => label)).toEqual([
    "Home",
    "Scan",
    "Community",
    "Store",
    "Clinics",
  ]);
  expect(target).toBeGreaterThanOrEqual(48);
});
it("requires a name and accepts non-English letters", () => {
  expect(fieldError("  ")).toBeTruthy();
  expect(fieldError("Ayọ̀")).toBe("");
});
it("keeps denied access and urgent guidance distinct", () => {
  expect(examples).toContain("Permission");
  expect(feedback.Permission[1]).toMatch(/off/);
  expect(feedback.Urgent[2]).toMatch(/Do not wait/);
  expect(feedback.Urgent.join(" ")).not.toMatch(/store|buy|shop/i);
});

it("only shows Create in Community", () => {
  for (const [, tab] of navigation)
    expect(canCreate(tab)).toBe(tab === "Community");
});
it("separates profile and general settings", () =>
  expect(accountPaths).toEqual(["Edit profile", "Settings"]));
