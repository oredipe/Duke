import { expect, it, vi } from "vitest";
import {
  petAge,
  careStore,
  petFields,
  photoFormat,
  type PrivatePet,
} from "./care";
import type { SupabaseClient } from "@supabase/supabase-js";
const id = "11111111-1111-4111-8111-111111111111";
const pet: PrivatePet = {
  ...petFields({ name: "Milo", species: "Dog" }),
  revision: 1,
  archived_at: null,
  photo_path: null,
  id,
};
const jpeg = new Uint8Array([255, 216, 255, ...Array(20).fill(1)]).buffer;
it("allows only editable fields and strips owner and archive overrides", () => {
  expect(petFields({ ...pet, name: "  Milo  " })).toEqual({
    name: "Milo",
    species: "Dog",
    weight: null,
    unit: null,
    breed: null,
    birth_date: null,
  });
});
it.each([
  { name: " " },
  { species: "" },
  { birth_date: "2026-02-29" },
  { birth_date: "3000-01-01" },
  { weight: -2 },
  { weight: 3, unit: null },
  { weight: 0.0001 },
])("rejects bad pet fields %j", (patch) =>
  expect(() => petFields({ ...pet, ...patch })).toThrow(),
);
it("rejects disguised or oversized images", () => {
  expect(photoFormat(jpeg)).toBe("jpeg");
  expect(() => photoFormat(new ArrayBuffer(500))).toThrow();
  expect(() => photoFormat(new ArrayBuffer(5242881))).toThrow();
});
function setup() {
  const from = {
    eq: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
  };
  const bucket = {
    remove: vi.fn(),
    upload: vi.fn().mockResolvedValue({ data: {} }),
  };
  const auth = {
    getUser: async () => ({
      data: { user: { id, email: "test@example.test" } },
    }),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
  };
  const rpc = vi.fn();
  const store = careStore({
    auth,
    from: () => from,
    rpc,
    storage: { from: () => bucket },
  } as unknown as SupabaseClient);
  return { store, rpc, from, bucket, auth };
}
it("recovers the original create only if the retry payload matches", async () => {
  const { store, from } = setup();
  from.single
    .mockResolvedValueOnce({ error: { code: "23505" } })
    .mockResolvedValueOnce({ data: pet });
  expect(await store.create(pet, id)).toEqual(pet);
  expect(from.eq).toHaveBeenCalledWith("request_id", id);
  from.single
    .mockResolvedValueOnce({ error: { code: "23505" } })
    .mockResolvedValueOnce({ data: pet });
  await expect(store.create({ ...pet, name: "New" }, id)).rejects.toMatchObject(
    { status: 409 },
  );
});
it("cleans up a photo if a later edit wins", async () => {
  const { store, from, bucket } = setup();
  from.maybeSingle.mockResolvedValue({ data: null });
  await expect(store.upload(pet, jpeg, id)).rejects.toMatchObject({
    status: 409,
  });
  expect(from.eq).toHaveBeenCalledWith("revision", 1);
  expect(bucket.remove).toHaveBeenCalledWith([
    [id, id, id].join("/") + ".jpeg",
  ]);
});
it("retains the pet on upload rejection", async () => {
  const { store, bucket, from } = setup();
  bucket.upload.mockResolvedValue({ error: { code: "42501" } });
  await expect(store.upload(pet, jpeg, id)).rejects.toMatchObject({
    status: 403,
  });
  expect(from.update).not.toHaveBeenCalled();
});
it("requires an explicit scope and checks permission at read time", async () => {
  const { store, rpc } = setup();
  await expect(store.share(id, id, [], 7)).rejects.toThrow();
  expect(rpc).not.toHaveBeenCalled();
  rpc
    .mockResolvedValueOnce({ data: [{ record_id: id }] })
    .mockResolvedValueOnce({ data: [] });
  await expect(store.read(id, id)).rejects.toMatchObject({ status: 403 });
});
it("does not request deletion after a failed password check", async () => {
  const { store, auth, rpc } = setup();
  auth.signInWithPassword.mockResolvedValue({ error: true });
  await expect(store.depart("test")).rejects.toThrow();
  expect(rpc).not.toHaveBeenCalled();
});
it("returns a receipt and requests global signout after locking", async () => {
  const { store, auth, rpc } = setup();
  auth.signInWithPassword.mockResolvedValue({ data: { user: { id } } });
  rpc.mockResolvedValue({ data: id });
  auth.signOut.mockResolvedValue({ error: null });
  expect(await store.depart("test")).toEqual({
    ref: id,
    signOutPending: false,
  });
  expect(auth.signOut).toHaveBeenCalledWith({ scope: "global" });
});
it("calculates age at the birthday boundary", () => {
  expect(petAge("2025-02-20", new Date(2026, 1, 19))).toBe("11 months");
  expect(petAge("2025-02-20", new Date(2026, 1, 20))).toBe("1 year");
});
