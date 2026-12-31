import { useEvent } from "expo";
import { VideoView, useVideoPlayer } from "expo-video";
import { View } from "react-native";
import { colors } from "@duke/design";
import { Copy } from "./Kit";
import type { Clip } from "./clip";

export function ClipPlayer({ clip }: { clip: Clip }) {
  const player = useVideoPlayer(
    typeof clip.source === "string" ? clip.source : null,
    (p) => {
      p.muted = true;
    },
  );
  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });
  return (
    <View style={{ gap: 6 }}>
      {status === "error" ? (
        <Copy>Video unavailable. Try a different clip.</Copy>
      ) : (
        <VideoView
          player={player}
          accessibilityLabel={clip.description || "Video preview"}
          nativeControls
          contentFit="contain"
          style={{
            width: "100%",
            aspectRatio: 16 / 10,
            borderRadius: 16,
            backgroundColor: colors.ink,
          }}
        />
      )}
      <Copy small>
        Video · {clip.description || "Add a description below."}
      </Copy>
    </View>
  );
}
