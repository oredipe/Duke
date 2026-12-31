import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { colors } from "@duke/design";
import { Copy } from "./Kit";
import type { Clip } from "./clip";
export function ClipPlayer({ clip }: { clip: Clip }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video || typeof clip.source === "string") return;
    const url = URL.createObjectURL(clip.source);
    video.src = url;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
      video.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [clip.source]);
  return (
    <View style={{ gap: 6 }}>
      <video
        controls
        muted
        playsInline
        preload="metadata"
        ref={ref}
        aria-label={clip.description || "Video preview"}
        onError={() => fail(true)}
        onPlay={(e) => {
          for (const v of Array.from(
            document.querySelectorAll("video[data-pendoya]"),
          ))
            if (v instanceof HTMLVideoElement && v !== e.currentTarget)
              v.pause();
        }}
        data-pendoya=""
        style={{
          width: "100%",
          aspectRatio: "16 / 10",
          borderRadius: 16,
          backgroundColor: colors.ink,
        }}
      />
      {failed && <Copy>Video unavailable. Try a different clip.</Copy>}
      <Copy small>
        Video · {clip.description || "Add a description below."}
      </Copy>
    </View>
  );
}
