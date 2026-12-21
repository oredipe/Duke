// This fixture contains no private data. It is never an authorization source.
export function getSamplePet(mode: string | undefined) {
  return mode === "development"
    ? ({ name: "Milo", species: "Dog" } as const)
    : null;
}
export * from "./session";
export * from "./care";
