export const fields = ["Allergies", "Medications", "Vaccinations"] as const;
export type RecordName = (typeof fields)[number];
export type Details = Record<string, string | undefined>;
export type Grant = { records: RecordName[]; until: number };
export function canShare(id: number, records: RecordName[], data: Details) {
  return (
    id === 1 && records.length > 0 && records.every((k) => !!data[k]?.trim())
  );
}
export function detailsError(data: Details) {
  const date = data.Birthday?.trim(),
    weight = data.Weight?.trim();
  if (
    date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      Date.parse(date) > Date.now())
  )
    return "Enter a valid birth date in YYYY-MM-DD format, up to today.";
  if (weight && (!/^\d+(\.\d+)?$/.test(weight) || Number(weight) <= 0))
    return "Enter a weight greater than zero.";
  return "";
}
