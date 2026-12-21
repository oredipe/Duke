import type { SupabaseClient } from "@supabase/supabase-js";
export type PetFields = {
  name: string;
  species: string;
  breed: string | null;
  birth_date: string | null;
  weight: number | null;
  unit: "kg" | "lb" | null;
};
export type PrivatePet = PetFields & {
  id: string;
  revision: number;
  archived_at: string | null;
  photo_path: string | null;
};
export const kinds = ["allergy", "medication", "vaccination", "note"] as const;
export type Entry = {
  id: string;
  kind: (typeof kinds)[number];
  details: string;
  created_at: string;
};
export type CareTeam = { id: string; vet: string; clinic: string };
export type Share = {
  id: string;
  assignment_id: string;
  expires_at: string;
  consent_items: { record_id: string }[];
};
export type CareFile = { records: Entry[]; team: CareTeam[]; shares: Share[] };
export class CareError extends Error {
  constructor(
    message: string,
    readonly status = 422,
  ) {
    super(message);
  }
}
function requireValue(
  ok: unknown,
  message = "Check your details and try again.",
): asserts ok {
  if (!ok) throw new CareError(message);
}
export function careId(id: unknown): string {
  requireValue(
    typeof id === "string" &&
      /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id),
  );
  return id;
}
export function petFields(input: Partial<PetFields>): PetFields {
  const { name, species, breed, birth_date, weight, unit } = input;
  requireValue(
    typeof name === "string" && name.trim() && name.trim().length <= 80,
    "Enter a pet name up to 80 characters.",
  );
  requireValue(
    typeof species === "string" &&
      species.trim() &&
      species.trim().length <= 60,
    "Enter a species, such as dog or cat.",
  );
  requireValue(
    breed == null || (typeof breed === "string" && breed.length <= 100),
    "Use up to 100 characters for the breed.",
  );
  requireValue(
    !birth_date ||
      (typeof birth_date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(birth_date) &&
        Number.isFinite(Date.parse(birth_date)) &&
        new Date(birth_date).toISOString().startsWith(birth_date) &&
        Date.parse(birth_date) <= Date.now()),
    "Use a valid birth date in YYYY-MM-DD format, up to today.",
  );
  requireValue(
    weight == null ||
      (typeof weight === "number" &&
        weight >= 0.001 &&
        weight < 1e6 &&
        Number(weight.toFixed(3)) === weight &&
        (unit === "lb" || unit === "kg")),
    "Enter a positive weight with up to three decimal places and a unit.",
  );
  return {
    name: name.trim(),
    species: species.trim(),
    breed: breed?.trim() || null,
    birth_date: birth_date || null,
    weight: weight ?? null,
    unit: weight == null ? null : unit!,
  };
}
export function photoFormat(buffer: ArrayBuffer) {
  const a = new Uint8Array(buffer);
  requireValue(
    a.length > 12 && a.length <= 5242880,
    "Choose an image up to 5 MB.",
  );
  if (a[0] === 255 && a[1] === 216 && a[2] === 255) return "jpeg";
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => v === a[i]))
    return "png";
  if (
    String.fromCharCode(...a.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...a.slice(8, 12)) === "WEBP"
  )
    return "webp";
  throw new CareError("Choose a JPEG, PNG or WebP photo.");
}
function checked<T>(result: {
  data: T;
  error: { code?: string; message: string } | null;
}) {
  if (result.error) {
    if (result.error.code === "42501")
      throw new CareError("Access unavailable. Check your permissions.", 403);
    throw new CareError(
      "Couldn’t complete that request. Check your connection and retry.",
      503,
    );
  }
  return result.data;
}
export function careStore(db: SupabaseClient) {
  const collection = () => db.from("pets");
  const storage = db.storage.from("pet-photos");
  async function update(
    id: string,
    revision: number,
    patch: Partial<PrivatePet>,
  ) {
    requireValue(Number.isSafeInteger(revision) && revision > 0);
    const saved = checked(
      await collection()
        .update(patch)
        .eq("id", careId(id))
        .eq("revision", revision)
        .is("archived_at", null)
        .select()
        .maybeSingle(),
    );
    if (!saved)
      throw new CareError(
        "This profile has changed. Reload your pets before saving again.",
        409,
      );
    return saved as PrivatePet;
  }
  return {
    async list() {
      return checked(
        await collection().select("*").order("name"),
      ) as PrivatePet[];
    },
    async get(id: string) {
      const result = checked(
        await collection().select("*").eq("id", careId(id)).maybeSingle(),
      );
      if (!result) throw new CareError("Pet unavailable.", 404);
      return result as PrivatePet;
    },
    async create(fields: PetFields, key: string) {
      const row = { ...petFields(fields), request_id: careId(key) };
      const result = await collection().insert(row).select().single();
      if (result.error?.code === "23505") {
        const prior = checked(
          await collection().select("*").eq("request_id", key).single(),
        ) as PrivatePet;
        if (
          Object.entries(petFields(fields)).some(
            ([k, v]) => prior[k as keyof PetFields] !== v,
          )
        )
          throw new CareError(
            "A previous save succeeded. Reload your pets to edit it.",
            409,
          );
        return prior;
      }
      return checked(result) as PrivatePet;
    },
    edit: (id: string, revision: number, fields: PetFields) =>
      update(id, revision, petFields(fields)),
    archive: (id: string, revision: number) =>
      update(id, revision, { archived_at: new Date().toISOString() }),
    async file(id: string): Promise<CareFile> {
      const pet = careId(id);
      const [records, team, shares] = await Promise.all([
        db
          .from("pet_records")
          .select("*")
          .eq("pet_id", pet)
          .order("created_at", { ascending: false }),
        db.rpc("care_team", { pet }),
        db
          .from("consents")
          .select("id,assignment_id,expires_at,consent_items(record_id)")
          .eq("pet_id", pet)
          .is("revoked_at", null)
          .gt("expires_at", new Date().toISOString()),
      ]);
      return {
        records: checked(records) as Entry[],
        team: checked(team) as CareTeam[],
        shares: checked(shares) as Share[],
      };
    },
    async add(id: string, kind: Entry["kind"], details: string) {
      requireValue(
        kinds.includes(kind) &&
          typeof details === "string" &&
          details.trim() &&
          details.length <= 4000,
        "Choose a record type and enter up to 4,000 characters.",
      );
      checked(
        await db
          .from("pet_records")
          .insert({ pet_id: careId(id), kind, details: details.trim() }),
      );
    },
    async share(id: string, assignment: string, items: string[], days: number) {
      requireValue(
        Array.isArray(items) &&
          items.length &&
          new Set(items).size === items.length &&
          [1, 7, 30].includes(days),
        "Choose records, a vet and a duration.",
      );
      return checked(
        await db.rpc("share_care", {
          pet: careId(id),
          assigned: careId(assignment),
          items: items.map(careId),
          days,
        }),
      ) as string;
    },
    async revoke(id: string, ref: string) {
      checked(
        await db.rpc("stop_sharing", { pet: careId(id), ref: careId(ref) }),
      );
    },
    async inbox(org: string) {
      return checked(await db.rpc("vet_inbox", { org: careId(org) })) as {
        record_id: string;
        pet_name: string;
        category: string;
      }[];
    },
    async read(org: string, id: string) {
      if (!(await this.inbox(org)).some((r) => r.record_id === careId(id)))
        throw new CareError("Record unavailable.", 403);
      const rows = checked(
        await db.rpc("read_shared_record", { requested: id }),
      ) as Entry[];
      if (!rows.length) throw new CareError("Record unavailable.", 403);
      return rows[0];
    },
    async upload(pet: PrivatePet, bytes: ArrayBuffer, key: string) {
      const ext = photoFormat(bytes);
      const user = (await db.auth.getUser()).data.user;
      if (!user) throw new CareError("Sign in again.", 401);
      const path =
        user.id + "/" + careId(pet.id) + "/" + careId(key) + "." + ext;
      checked(
        await storage.upload(path, bytes, {
          contentType: "image/" + ext,
          upsert: false,
        }),
      );
      let saved: PrivatePet;
      try {
        saved = await update(pet.id, pet.revision, { photo_path: path });
      } catch (e) {
        await storage.remove([path]);
        throw e;
      }
      if (pet.photo_path) await storage.remove([pet.photo_path]);
      return saved;
    },
    async photo(path: string) {
      return checked(await storage.download(path));
    },
    async depart(password: string) {
      const user = (await db.auth.getUser()).data.user;
      if (
        !user?.email ||
        typeof password !== "string" ||
        !password ||
        password.length > 128
      )
        throw new CareError("Confirm your password.");
      const fresh = await db.auth.signInWithPassword({
        email: user.email,
        password,
      });
      if (fresh.error || fresh.data.user?.id !== user.id)
        throw new CareError("Couldn’t confirm your identity.", 403);
      const ref = checked(await db.rpc("request_departure")) as string;
      // The database lock remains authoritative if provider sign-out fails.
      const result = await db.auth
        .signOut({ scope: "global" })
        .catch(() => ({ error: true }));
      return { ref, signOutPending: !!result.error };
    },
  };
}

export function petAge(birthDate: string, today = new Date()) {
  const birthday = new Date(birthDate);
  const months =
    12 * (today.getFullYear() - birthday.getUTCFullYear()) +
    today.getMonth() -
    birthday.getUTCMonth() -
    (today.getDate() < birthday.getUTCDate() ? 1 : 0);
  if (months < 1) return "Under 1 month";
  if (months < 12) return months === 1 ? "1 month" : months + " months";
  const years = Math.floor(months / 12);
  return years === 1 ? "1 year" : years + " years";
}
