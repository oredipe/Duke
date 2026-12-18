import { expect, it } from "vitest";
import { validateInterest } from "./interest";
it("lets a consenting visitor try the fictional form", () => {
  expect(validateInterest(" milo@example.com ", true)).toBe("");
});
it("requires consent even for sample addresses", () => {
  expect(validateInterest("milo@example.com", false)).toMatch(/confirm/);
});
it("rejects empty, malformed and non-sample contact information", () => {
  for (const email of [
    "",
    "bad address@example.com",
    "a..b@example.com",
    "@example.com",
    "test@other.invalid",
    "test@example.com.invalid",
  ])
    expect(validateInterest(email, true)).toMatch(/example.com/);
});
