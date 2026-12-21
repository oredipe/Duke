import { Image } from "react-native";
import { pictures } from "../Kit";
import { useState } from "react";
import { Text, View, ScrollView } from "react-native";
import { colors as c } from "@duke/design";
import { Button, ui } from "../../ui/Grove";
import { Action, Copy, Input, s } from "../Kit";
import type { Market } from "./useMarket";
import { subject, type Feedback } from "./feedback";
import { sellers } from "./model";
import { Choice } from "./ShopKit";

export function DemoRoles({ m }: { m: Market }) {
  return (
    <View
      style={[
        s.row,
        { justifyContent: "space-evenly", backgroundColor: c.subtle, gap: 3 },
      ]}
    >
      <Text style={s.small}>Demo</Text>
      {(["Buyer", 0, "Admin"] as const).map((role) => {
        const active =
          typeof role === "number"
            ? typeof m.role === "number"
            : m.role === role;
        const label = typeof role === "number" ? "Merchant" : role;
        return (
          <Action
            key={role}
            label={"Preview as " + label}
            selected={active}
            onPress={() => m.assume(role)}
            style={{
              borderBottomWidth: 3,
              borderColor: active ? c.terracotta : "transparent",
            }}
          >
            <Text
              style={[
                s.small,
                { fontFamily: active ? "InterBold" : "Inter", color: c.plum },
              ]}
            >
              {label}
            </Text>
          </Action>
        );
      })}
    </View>
  );
}
function DeskItem({ m, r }: { m: Market; r: Feedback }) {
  const [text, set] = useState("");
  return (
    <View style={ui.card}>
      <Text style={ui.label}>
        {subject(r)} · {r.stars} ★
      </Text>
      <Copy small>
        {r.name} · Verified purchase · {r.date}
      </Copy>
      {!!r.text && <Copy>{r.text}</Copy>}
      {r.photos.length > 0 && (
        <View style={[s.row, { flexWrap: "wrap" }]}>
          {r.photos.map((photo) => (
            <Image
              key={photo}
              source={pictures[photo]}
              style={{ width: 62, height: 62, borderRadius: 12 }}
            />
          ))}
        </View>
      )}
      {r.reply && <Copy small>Store reply · {r.reply}</Copy>}
      {m.role === "Admin" ? (
        <>
          <Text style={[ui.label, { color: c.error }]}>
            Reported for {r.report}
          </Text>
          {r.decision ? (
            <Copy>
              Decision · {r.decision === "Hide" ? "Hidden" : "Kept visible"}
            </Copy>
          ) : (
            <View style={[s.row, { flexWrap: "wrap" }]}>
              <Action
                label="Keep visible"
                onPress={() => m.act(r.uid, { type: "Keep" })}
              />
              <Action
                danger
                label="Hide review"
                onPress={() => m.act(r.uid, { type: "Hide" })}
              />
            </View>
          )}
        </>
      ) : (
        !r.reply && (
          <>
            <Input label="Public reply" value={text} set={set} lines={2} />
            <Button
              label="Post reply"
              disabled={!text.trim()}
              onPress={() => m.act(r.uid, { type: "reply", text })}
            />
          </>
        )
      )}
    </View>
  );
}
export function ReviewDesk({ m }: { m: Market }) {
  const admin = m.role === "Admin";
  const rows = m.reviews.filter((r) =>
    admin ? !!r.report : r.seller === m.role && r.decision !== "Hide",
  );
  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={ui.heading}>
        {admin ? "Reported reviews" : "Customer reviews"}
      </Text>
      <Copy small>Fictional data · Changes apply only in this preview.</Copy>
      {m.portals.available && (
        <Button
          label={admin ? "Open admin dashboard" : "Open merchant portal"}
          onPress={() =>
            m.portals.launch(
              admin ? "admin" : m.role === 1 ? "merchant:1" : "merchant",
            )
          }
        />
      )}
      {m.portals.blocked && (
        <Copy>Allow pop-ups for this local preview to open the portal.</Copy>
      )}
      {!admin && (
        <View style={[s.row, { flexWrap: "wrap" }]}>
          {sellers.map((x, i) => (
            <Choice
              key={i}
              label={x.name}
              active={m.role === i}
              press={() => m.assume(i === 0 ? 0 : 1)}
            />
          ))}
        </View>
      )}
      {!rows.length && (
        <Copy>
          Nothing to moderate. Report a review as a buyer to try this queue.
        </Copy>
      )}
      {rows.map((r) => (
        <DeskItem key={r.uid} r={r} m={m} />
      ))}
    </ScrollView>
  );
}
