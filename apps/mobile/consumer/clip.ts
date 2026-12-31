// Session-only attachment. Never serialise files or device paths into shared posts.
export type Clip = {
  source: File | string;
  seconds: number;
  bytes: number;
  description: string;
};

export function clipError(clip: Clip) {
  const local =
    typeof clip.source === "string"
      ? /^(file|content):\/\//.test(clip.source)
      : typeof File !== "undefined" &&
        clip.source instanceof File &&
        clip.source.type.startsWith("video/");
  if (
    !local ||
    !Number.isFinite(clip.seconds) ||
    clip.seconds <= 0 ||
    !Number.isSafeInteger(clip.bytes) ||
    clip.bytes <= 0
  )
    return "We couldn’t read this video. Try another clip.";
  if (clip.seconds > 60 || clip.bytes > 50_000_000)
    return "Choose a video up to 60 seconds and 50 MB.";
}
