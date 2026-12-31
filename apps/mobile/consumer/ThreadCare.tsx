import { useState } from "react";
import { View, Text } from "react-native";
import { colors as c } from "@duke/design";
import { Icon, ui } from "../ui/Grove";
import { Action, Copy, s } from "./Kit";
import { EmergencyLink } from "./Scan";

export function ThreadCare({
  emergency,
  clinics,
  scan,
}: {
  emergency: () => void;
  clinics: () => void;
  scan: () => void;
}) {
  const [expanded, show] = useState(false);
  return (
    <View
      style={[
        s.line,
        { backgroundColor: c.ivory, paddingHorizontal: 18, paddingTop: 12 },
      ]}
    >
      <Copy small>
        Replies are personal experiences. For medical advice, speak to a vet.
      </Copy>
      <View
        style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}
      >
        <EmergencyLink press={emergency} />
        <Action
          expanded={expanded}
          label={expanded ? "Hide care options" : "Care options"}
          onPress={() => show(!expanded)}
        >
          <Text style={[ui.label, { color: c.plum }]}>
            {expanded ? "Hide care options" : "Care options"}
          </Text>
          <Icon name="next" width={16} color={c.plum} />
        </Action>
      </View>
      {expanded && (
        <View style={{ paddingBottom: 14, gap: 6 }}>
          <Copy small>
            For non-urgent concerns, explore clinics or try a sample photo
            screening. A scan can’t diagnose your pet. Your post stays here.
          </Copy>
          <View style={[s.row, { flexWrap: "wrap" }]}>
            <Action label="Find a clinic" onPress={clinics} style={s.pill} />
            <Action label="Try pet scan" onPress={scan} style={s.pill} />
          </View>
        </View>
      )}
    </View>
  );
}
