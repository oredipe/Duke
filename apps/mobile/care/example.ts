import {
  type careStore,
  type CareFile,
  type PrivatePet,
  petFields,
  photoFormat,
  CareError,
} from "@duke/domain";
export type Store = Omit<
  ReturnType<typeof careStore>,
  "get" | "read" | "inbox"
>;
export function example(): Store {
  if (!__DEV__ && process.env.EXPO_PUBLIC_PENDOYA_STAGE !== "1") throw Error();
  let pets: PrivatePet[] = [
    {
      id: "milo",
      name: "Milo",
      species: "Dog",
      breed: "Border Collie",
      birth_date: "2023-02-12",
      revision: 1,
      weight: 12,
      unit: "kg",
      archived_at: null,
      photo_path: "jump",
    },
    {
      id: "luna",
      name: "Luna",
      species: "Cat",
      breed: "Tabby",
      birth_date: "2024-05-06",
      revision: 1,
      weight: 4,
      unit: "kg",
      archived_at: null,
      photo_path: "kitten",
    },
  ];
  const now = () => new Date().toISOString();
  const files: Record<string, CareFile> = {
    milo: {
      team: [{ id: "a", vet: "Dr Teni Cole", clinic: "Grove Animal Clinic" }],
      shares: [],
      records: [
        {
          id: "v",
          kind: "vaccination",
          details: "Rabies booster",
          created_at: now(),
        },
        { id: "a", kind: "allergy", details: "Chicken", created_at: now() },
      ],
    },
  };
  const photos = new Map<string, Blob>();
  function file(id: string) {
    return (files[id] ??= { team: [], shares: [], records: [] });
  }
  function change(id: string, revision: number, patch: Partial<PrivatePet>) {
    const pet = pets.find(
      (p) => p.id === id && p.revision === revision && !p.archived_at,
    );
    if (!pet) throw new CareError("Reload your pets and try again.");
    const updated = { ...pet, ...patch, revision: revision + 1 };
    pets = pets.map((p) => (p === pet ? updated : p));
    return updated;
  }
  return {
    async list() {
      return pets;
    },
    async create(fields, id) {
      const pet = {
        ...petFields(fields),
        id,
        revision: 1,
        archived_at: null,
        photo_path: null,
      };
      pets = [...pets, pet];
      return pet;
    },
    async edit(id, rev, fields) {
      return change(id, rev, petFields(fields));
    },
    async archive(id, rev) {
      files[id] = { ...file(id), team: [], shares: [] };
      return change(id, rev, { archived_at: now() });
    },
    async file(id) {
      return file(id);
    },
    async add(id, kind, details) {
      const f = file(id);
      files[id] = {
        ...f,
        records: [
          { id: now(), created_at: now(), kind, details },
          ...f.records,
        ],
      };
    },
    async share(id, assignment_id, items, days) {
      const f = file(id),
        ref = now();
      files[id] = {
        ...f,
        shares: [
          ...f.shares,
          {
            id: ref,
            assignment_id,
            consent_items: items.map((record_id) => ({ record_id })),
            expires_at: new Date(Date.now() + days * 86400000).toISOString(),
          },
        ],
      };
      return ref;
    },
    async revoke(id, ref) {
      const f = file(id);
      files[id] = { ...f, shares: f.shares.filter((a) => a.id !== ref) };
    },
    async upload(p, bytes, key) {
      photos.set(
        key,
        new Blob([bytes], { type: "image/" + photoFormat(bytes) }),
      );
      return change(p.id, p.revision, { photo_path: key });
    },
    async photo(key) {
      return photos.get(key) ?? null;
    },
    async depart() {
      return { ref: "DEMO-104", signOutPending: false };
    },
  };
}
