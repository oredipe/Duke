import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { ui } from "../../ui/Grove";
import { s } from "../Kit";
import { sellers, stages, type Shipment } from "./model";
import { estimate, visibleCode } from "./tracking";

export function ParcelProgress({
  shipment: g,
  orderId,
  compact = false,
}: {
  shipment: Shipment;
  orderId: number;
  compact?: boolean;
}) {
  const stage = stages[g.stage];
  const done = stage === "Delivered";
  const [now, tick] = useState(Date.now);
  const expires = g.handoff?.expires;
  useEffect(() => {
    if (!expires) return;
    const timer = setTimeout(
      () => tick(Date.now()),
      Math.max(0, expires - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [expires]);
  const code = visibleCode(g, orderId, now);
  return (
    <View style={{ gap: 9 }}>
      {!compact && (
        <View
          style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}
        >
          <Text style={ui.label}>{sellers[g.seller]!.name}</Text>
          {!done && <Text style={s.small}>{estimate(g)}</Text>}
        </View>
      )}
      {code ? (
        <View
          style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}
        >
          <Text style={[s.small, { color: c.plum, fontWeight: "600" }]}>
            Delivery code
          </Text>
          <View
            accessible
            accessibilityLabel={"Delivery code " + code.split("").join(" ")}
            style={{ flexDirection: "row", gap: 5 }}
          >
            {code.split("").map((digit, i) => (
              <View
                key={i}
                style={[
                  s.center,
                  {
                    width: 31,
                    minHeight: 37,
                    borderRadius: 9,
                    backgroundColor: c.lilac,
                  },
                ]}
              >
                <Text style={[ui.label, { fontSize: 19, color: c.plum }]}>
                  {digit}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        !done && (
          <Text style={[s.small, { color: c.error }]}>
            Code unavailable. Request a new one in parcel tracking.
          </Text>
        )
      )}
      {!done && (
        <View style={{ flexDirection: "row", gap: 4 }}>
          {stages.map((name, i) => (
            <View
              key={name}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 4,
                backgroundColor:
                  i < g.stage ? c.plum : i === g.stage ? c.peach : c.line,
              }}
            />
          ))}
        </View>
      )}
      <Text
        style={[ui.label, { color: done ? c.success : c.plum, fontSize: 14 }]}
      >
        {compact ? "Share only when you receive your parcel." : stage}
      </Text>
    </View>
  );
}
