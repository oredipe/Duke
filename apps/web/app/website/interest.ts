export const audiences = [
  "Pet lover",
  "Pet store",
  "Veterinary clinic",
] as const;
export type Audience = (typeof audiences)[number];
export function validateInterest(email: string, consent: boolean) {
  if (!/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@example\.com$/i.test(email.trim()))
    return "Use an example.com address for this preview.";
  if (!consent) return "Please confirm you want launch updates to continue.";
  return "";
}
