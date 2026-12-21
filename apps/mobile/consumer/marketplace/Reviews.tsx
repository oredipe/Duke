import { useState } from "react";
import { Text, View, Image } from "react-native";
import { colors as c } from "@duke/design";
import { ui } from "../../ui/Grove";
import { Action, Copy, Toggle, pictures, s } from "../Kit";
import { samples } from "../model";
import type { Market } from "./useMarket";
import {
  aspects,
  average,
  defaults,
  sorts,
  subject,
  visible,
  type Target,
  type Feedback,
} from "./feedback";
import { Choice } from "./ShopKit";
import { sellers } from "./model";

export function Rating({ m, target }: { m: Market; target: Target }) {
  const rows = visible(m.reviews, target);
  return (
    <Text style={[s.small, { color: c.terracotta, fontFamily: "InterBold" }]}>
      {rows.length
        ? "★ " + average(rows.map((r) => r.stars)) + " (" + rows.length + ")"
        : "No ratings yet"}
    </Text>
  );
}

function Card({ m, r }: { m: Market; r: Feedback }) {
  const [report, show] = useState(false),
    [photo, zoom] = useState<number>();
  return (
    <View style={[s.line, { gap: 9, paddingVertical: 12 }]}>
      <View style={s.row}>
        <View
          style={[
            s.center,
            {
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: c.lilac,
            },
          ]}
        >
          <Text style={[ui.label, { color: c.plum }]}>
            {r.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </Text>
        </View>
        <View style={s.fill}>
          <Text style={ui.label}>{r.name}</Text>
          <Text style={s.small}>Verified purchase</Text>
        </View>
        {!r.own && !r.report && (
          <Action
            icon="flag"
            label={"Report review by " + r.name}
            onPress={() => show(!report)}
          />
        )}
      </View>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        <Text
          accessibilityLabel={r.stars + " of 5 stars"}
          style={{ color: c.terracotta, fontSize: 17 }}
        >
          {"★".repeat(r.stars) + "☆".repeat(5 - r.stars)}
        </Text>
        <Text style={s.small}>{r.date}</Text>
      </View>
      {(r.pet || r.variant) && (
        <Copy small>{[r.variant, r.pet].filter(Boolean).join(" · ")}</Copy>
      )}
      {!!r.text && <Copy>{r.text}</Copy>}
      {!!r.photos.length && (
        <View style={[s.row, { flexWrap: "wrap" }]}>
          {r.photos.map((p, i) => (
            <Action
              key={p}
              label={"View photo: " + samples[p]}
              selected={photo === i}
              onPress={() => zoom(photo === i ? undefined : i)}
            >
              <Image
                source={pictures[p]}
                style={{ width: 74, height: 74, borderRadius: 14 }}
              />
            </Action>
          ))}
        </View>
      )}
      {photo !== undefined && (
        <Action label="Close photo" onPress={() => zoom(undefined)}>
          <Image
            source={pictures[r.photos[photo]!]}
            style={{ width: "100%", aspectRatio: 1, borderRadius: 16 }}
          />
        </Action>
      )}
      {r.reply && (
        <View
          style={{
            backgroundColor: c.subtle,
            borderRadius: 14,
            padding: 14,
            gap: 5,
          }}
        >
          <Text style={[ui.label, { color: c.plum }]}>
            {sellers[r.seller]!.name} replied
          </Text>
          <Copy>{r.reply}</Copy>
        </View>
      )}
      {!r.own && (
        <Action
          style={{ alignSelf: "flex-start" }}
          selected={!!r.voted}
          label={(r.voted ? "✓ " : "") + "Helpful (" + r.votes + ")"}
          onPress={() => m.act(r.uid, { type: "helpful" })}
        />
      )}
      {r.report ? (
        <Copy small>Reported in this preview.</Copy>
      ) : (
        report && (
          <View
            style={[
              s.stack,
              { padding: 12, backgroundColor: c.ivory, borderRadius: 16 },
            ]}
          >
            <Text style={ui.label}>Why report this review?</Text>
            {["Spam", "Offensive content", "Personal information"].map(
              (text) => (
                <Action
                  key={text}
                  label={text}
                  onPress={() => m.act(r.uid, { type: "report", text })}
                />
              ),
            )}
            <Action label="Cancel" onPress={() => show(false)} />
          </View>
        )
      )}
    </View>
  );
}
const wrap = [s.row, { flexWrap: "wrap" as const }];
export function Reviews({
  m,
  target,
  all = false,
}: {
  m: Market;
  target: Target;
  all?: boolean;
}) {
  const [filters, set] = useState(defaults),
    [open, expand] = useState(false);
  const rows = visible(m.reviews, target),
    matches = visible(rows, target, filters);
  const pets = [...new Set(rows.flatMap((r) => (r.pet ? [r.pet] : [])))];
  return (
    <View style={s.stack}>
      <Text accessibilityRole="header" style={ui.heading}>
        {all ? subject(target) : "Ratings & reviews"}
      </Text>
      {!rows.length ? (
        <Copy>Be the first to review after delivery.</Copy>
      ) : (
        <>
          <View
            style={[
              s.row,
              {
                padding: 16,
                borderRadius: 20,
                backgroundColor: c.ivory,
                gap: 16,
                flexWrap: "wrap",
              },
            ]}
          >
            <View style={s.center}>
              <Text style={[s.title, { color: c.plum }]}>
                {average(rows.map((r) => r.stars))}
              </Text>
              <Text style={s.small}>out of 5</Text>
              <Text style={s.small}>{rows.length} reviews</Text>
            </View>
            <View style={{ flex: 1, minWidth: 106 }}>
              {[5, 4, 3, 2, 1].map((n) => {
                const count = rows.filter((r) => r.stars === n).length;
                return (
                  <View
                    key={n}
                    style={s.row}
                    accessible
                    accessibilityLabel={n + " stars, " + count + " reviews"}
                  >
                    <Text style={s.small}>{n} ★</Text>
                    <View
                      style={{
                        backgroundColor: c.blush,
                        height: 7,
                        borderRadius: 5,
                        flex: 1,
                      }}
                    >
                      <View
                        style={{
                          height: 7,
                          borderRadius: 5,
                          backgroundColor: c.terracotta,
                          width: `${(100 * count) / rows.length}%`,
                        }}
                      />
                    </View>
                    <Text style={s.small}>{count}</Text>
                  </View>
                );
              })}
            </View>
          </View>
          {target.kind === "Store" &&
            aspects.map((a) => (
              <View style={s.row} key={a}>
                <Text style={[ui.body, s.fill]}>{a}</Text>
                <Text style={[ui.label, { color: c.plum }]}>
                  ★{" "}
                  {average(
                    rows.flatMap((r) => (r.scores[a] ? [r.scores[a]!] : [])),
                  )}
                </Text>
              </View>
            ))}
          <Copy small>Verified purchases · Fictional reviews</Copy>
          {all ? (
            <>
              <Action
                label="Sort and filter"
                style={[s.pill, { justifyContent: "space-between" }]}
                onPress={() => expand(!open)}
              >
                <Text style={ui.label}>Sort & filter</Text>
                <Text style={s.small}>
                  {filters.sort} {open ? "−" : "+"}
                </Text>
              </Action>
              {open && (
                <>
                  <Text style={ui.label}>Sort by</Text>
                  <View style={wrap}>
                    {sorts.map((sort) => (
                      <Choice
                        key={sort}
                        label={sort}
                        active={filters.sort === sort}
                        press={() => set({ ...filters, sort })}
                      />
                    ))}
                  </View>
                  <Text style={ui.label}>Rating</Text>
                  <View style={wrap}>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <Choice
                        key={n}
                        label={n + " ★"}
                        active={filters.stars === n}
                        press={() =>
                          set({
                            ...filters,
                            stars: filters.stars === n ? 0 : n,
                          })
                        }
                      />
                    ))}
                  </View>
                  <Text style={ui.label}>Pet type</Text>
                  <View style={wrap}>
                    {pets.map((pet) => (
                      <Choice
                        key={pet}
                        label={pet}
                        active={filters.pet === pet}
                        press={() =>
                          set({
                            ...filters,
                            pet: filters.pet === pet ? "" : pet,
                          })
                        }
                      />
                    ))}
                  </View>
                  <Toggle
                    label="With photos"
                    on={filters.photos}
                    toggle={() => set({ ...filters, photos: !filters.photos })}
                  />
                </>
              )}
              <View style={s.row}>
                <Text
                  style={[ui.label, s.fill]}
                  accessibilityLiveRegion="polite"
                >
                  {matches.length} {matches.length === 1 ? "review" : "reviews"}
                </Text>
                {filters !== defaults && (
                  <Action label="Clear filters" onPress={() => set(defaults)} />
                )}
              </View>
              {!matches.length && <Copy>No reviews match your filters.</Copy>}
            </>
          ) : (
            <Text style={ui.label}>Recent reviews</Text>
          )}
          {matches.slice(0, all ? undefined : 3).map((r) => (
            <Card key={r.uid} r={r} m={m} />
          ))}
          {!all && (
            <Action
              style={s.pill}
              label={"View all " + rows.length + " reviews"}
              onPress={() => m.go({ page: "All reviews", target })}
            />
          )}
        </>
      )}
    </View>
  );
}
