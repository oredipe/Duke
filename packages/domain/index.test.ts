import { expect, it } from "vitest";
import { getSamplePet } from "./index";
it("returns a synthetic pet in development", () => {
  expect(getSamplePet("development")).toEqual({ name: "Milo", species: "Dog" });
});
it.each(["production", "test", undefined, "", "Development"])(
  "withholds the fixture for %s",
  (mode) => {
    expect(getSamplePet(mode)).toBeNull();
  },
);
