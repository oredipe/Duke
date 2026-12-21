import { useState } from "react";
import { View, Text } from "react-native";
import { colors as c } from "@duke/design";
import { Button, ui } from "../../ui/Grove";
import { Action, Copy, Input, Picker, s } from "../Kit";
import { Choice, Photo } from "./ShopKit";
import { product, sellers, stages } from "./model";
import { aspects, purchaseKey, type Purchase, type Entry } from "./feedback";
import type { Market } from "./useMarket";
export function Prompt({ m, purchase }: { m: Market; purchase: Purchase }) {
  const r = m.reviews.find((r) => r.uid === purchaseKey(purchase));
  const label = purchase.line ? "product" : "store";
  if (r?.decision === "Hide")
    return <Copy small>Your {label} review was hidden in this preview.</Copy>;
  if (r)
    return (
      <Action
        label={"Your " + label + " review · " + r.stars + "/5"}
        onPress={() =>
          m.go({ page: "All reviews", target: { id: r.id, kind: r.kind } })
        }
      />
    );
  return (
    <Action
      style={s.pill}
      label={"Rate " + label}
      onPress={() => m.go({ page: "Rate purchase", purchase })}
    />
  );
}
function Stars({
  label,
  value,
  set,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
}) {
  return (
    <View>
      <Text style={ui.label}>{label}</Text>
      <View
        style={[
          s.row,
          { gap: 0, justifyContent: "space-between", flexWrap: "wrap" },
        ]}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <Action
            key={n}
            label={label + ", " + n + " stars"}
            selected={value === n}
            onPress={() => set(n === value ? 0 : n)}
          >
            <Text
              style={{
                fontSize: 30,
                color: n <= value ? c.terracotta : c.muted,
              }}
            >
              {n <= value ? "★" : "☆"}
            </Text>
          </Action>
        ))}
      </View>
    </View>
  );
}
export function Rate({ m, purchase }: { m: Market; purchase: Purchase }) {
  const [e, set] = useState<Entry>({
    stars: 0,
    text: "",
    scores: {},
    photos: [],
  });
  const g = m.orders.find((o) => o.id === purchase.order)?.groups[
      purchase.group
    ],
    l = purchase.line,
    p = l ? product(l.id) : undefined;
  if (!g || stages[g.stage] !== "Delivered")
    return <Copy>This purchase isn’t ready for review.</Copy>;
  return (
    <View style={s.pad}>
      <View style={s.row}>
        {l && (
          <View
            style={{
              width: 66,
              height: 66,
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            <Photo id={l.id} />
          </View>
        )}
        <View style={s.fill}>
          <Text style={ui.heading}>{p?.name ?? sellers[g.seller]!.name}</Text>
          <Copy small>
            {l ? p?.variants[l.variant]?.name + " · " : ""}Verified purchase
          </Copy>
        </View>
      </View>
      <Stars
        label={l ? "Product rating" : "Overall store rating"}
        value={e.stars}
        set={(stars) => set({ ...e, stars })}
      />
      {p ? (
        <>
          <Text style={ui.label}>Pet type (optional)</Text>
          <View style={[s.row, { flexWrap: "wrap" }]}>
            {p.pets.map((pet) => (
              <Choice
                key={pet}
                label={pet}
                active={e.pet === pet}
                press={() =>
                  set({ ...e, pet: e.pet === pet ? undefined : pet })
                }
              />
            ))}
          </View>
        </>
      ) : (
        <>
          <Copy small>Rate any of these separately (optional)</Copy>
          {aspects.map((a) => (
            <Stars
              key={a}
              label={a}
              value={e.scores[a] ?? 0}
              set={(v) => {
                const scores = { ...e.scores };
                if (v) scores[a] = v;
                else delete scores[a];
                set({ ...e, scores });
              }}
            />
          ))}
        </>
      )}
      <Input
        label="Your review (optional)"
        lines={3}
        value={e.text}
        set={(text) => set({ ...e, text })}
      />
      <Text style={ui.label}>Add sample photos (optional)</Text>
      <Picker
        selected={e.photos}
        choose={(photo) =>
          set({
            ...e,
            photos: e.photos.includes(photo)
              ? e.photos.filter((p) => p !== photo)
              : [...e.photos, photo],
          })
        }
      />
      <Copy small>
        Visible in this preview only. Leave out personal details. You can rate
        the product and store independently.
      </Copy>
      <Button
        label="Submit review"
        disabled={!e.stars}
        onPress={() => m.publish(purchase, e)}
      />
      <Action label="Skip for now" onPress={m.back} />
    </View>
  );
}
