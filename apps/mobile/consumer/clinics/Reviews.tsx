import { useState } from "react";
import { View, Text } from "react-native";
import { colors as c } from "@duke/design";
import { ui, Icon } from "../../ui/Grove";
import { Action, Copy, s } from "../Kit";
import { score, type Clinic } from "./model";
import {
  publicReviews,
  selectReviews,
  sorts,
  type Sort,
  type Review,
} from "./reviewData";

function Summary({ x }: { x: Clinic }) {
  const { count, average } = score(x);
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: c.ivory,
          padding: 14,
          borderRadius: 20,
          gap: 16,
          flexWrap: "wrap",
        },
      ]}
    >
      <View style={s.center}>
        <Text
          style={[s.title, { color: c.plum, fontSize: 38, lineHeight: 48 }]}
        >
          {average.toFixed(1)}
        </Text>
        <Text
          style={{ color: c.terracotta, fontSize: 16 }}
          accessibilityLabel={average + " out of 5"}
        >
          ★★★★★
        </Text>
        <Text style={s.small}>{count} visits</Text>
      </View>
      <View style={{ flex: 1, minWidth: 120 }}>
        {x.ratings.map((n, i) => (
          <View
            key={i}
            accessible
            accessibilityLabel={5 - i + " stars, " + n + " reviews"}
            style={s.row}
          >
            <Text style={s.small}>{5 - i} ★</Text>
            <View
              style={{
                flex: 1,
                backgroundColor: c.blush,
                height: 7,
                borderRadius: 5,
              }}
            >
              <View
                style={{
                  width: ((100 * n) / count + "%") as `${number}%`,
                  backgroundColor: c.terracotta,
                  height: 7,
                  borderRadius: 5,
                }}
              />
            </View>
            <Text style={[s.small, { width: 24, textAlign: "right" }]}>
              {n}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
function Card({
  r,
  reported,
  report,
}: {
  r: Review;
  reported: boolean;
  report: () => void;
}) {
  const [confirm, set] = useState(false);
  return (
    <View style={[s.line, { paddingBottom: 16, gap: 9 }]}>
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
            {r.owner
              .split(" ")
              .map((w) => w[0])
              .join("")}
          </Text>
        </View>
        <View style={s.fill}>
          <Text style={ui.label}>{r.owner}</Text>
          <Text style={s.small}>Verified visit · {r.pet}</Text>
        </View>
        {!reported && (
          <Action
            label={"Report review by " + r.owner}
            icon="flag"
            onPress={() => set(!confirm)}
          />
        )}
      </View>
      <View style={s.row}>
        <Text
          accessibilityLabel={r.stars + " out of 5 stars"}
          style={{ color: c.terracotta, fontSize: 17 }}
        >
          {"★".repeat(r.stars) + "☆".repeat(5 - r.stars)}
        </Text>
        <Text style={s.small}>
          {r.days === 7 ? "1 week" : r.days + " days"} ago
        </Text>
      </View>
      <Copy>{r.text}</Copy>
      {r.reply && (
        <View
          style={{
            backgroundColor: c.subtle,
            padding: 14,
            borderRadius: 14,
            gap: 4,
          }}
        >
          <Text style={[ui.label, { color: c.plum }]}>Clinic response</Text>
          <Copy>{r.reply}</Copy>
        </View>
      )}
      {reported ? (
        <Text accessibilityLiveRegion="polite" style={s.small}>
          Flagged in this preview. No report was sent.
        </Text>
      ) : (
        confirm && (
          <View
            style={{ backgroundColor: c.ivory, padding: 12, borderRadius: 14 }}
          >
            <Text style={ui.label}>Report this review?</Text>
            <Copy small>
              Flag inappropriate content or private information. This is a
              preview only.
            </Copy>
            <View
              style={[
                s.row,
                { flexWrap: "wrap", justifyContent: "space-between" },
              ]}
            >
              <Action label="Cancel" onPress={() => set(false)} />
              <Action label="Report review" danger onPress={report} />
            </View>
          </View>
        )
      )}
    </View>
  );
}
export function Reviews({
  x,
  all,
  open,
  reports,
  report,
}: {
  x: Clinic;
  all: boolean;
  open: () => void;
  reports: string[];
  report: (id: string) => void;
}) {
  const [stars, rate] = useState(0),
    [pet, choose] = useState(""),
    [sort, order] = useState<Sort>("Most recent"),
    [limit, show] = useState(10),
    [expanded, toggle] = useState(false);
  const reviews = publicReviews(x);
  const matches = selectReviews(reviews, stars, pet, sort);
  function chip(label: string, active: boolean, press: () => void) {
    return (
      <Action
        key={label}
        label={label}
        selected={active}
        onPress={() => {
          press();
          show(10);
        }}
        style={{
          backgroundColor: active ? c.plum : c.subtle,
          borderRadius: 24,
          paddingHorizontal: 10,
        }}
      >
        <Text
          style={[
            ui.label,
            { fontSize: 14, color: active ? c.surface : c.plum },
          ]}
        >
          {label}
        </Text>
      </Action>
    );
  }
  return (
    <View style={s.stack}>
      <Text accessibilityRole="header" style={ui.heading}>
        {all ? x.name : "Ratings & reviews"}
      </Text>
      {!reviews.length ? (
        <Copy>No reviews yet.</Copy>
      ) : (
        <>
          <Summary x={x} />
          <Copy small>Clinic ratings from verified visits · Sample data</Copy>
          {all ? (
            <>
              <Action
                label="Sort and filter reviews"
                onPress={() => toggle(!expanded)}
                style={[s.pill, { justifyContent: "space-between" }]}
              >
                <Text style={[ui.label, { color: c.plum }]}>Sort & filter</Text>
                <Text style={s.small}>{sort}</Text>
                <Icon name={expanded ? "close" : "next"} width={16} />
              </Action>
              {expanded && (
                <>
                  <Text style={ui.label}>Sort by</Text>
                  <View style={[s.row, { flexWrap: "wrap" }]}>
                    {sorts.map((v) => chip(v, sort === v, () => order(v)))}
                  </View>
                  <Text style={ui.label}>Star rating</Text>
                  <View style={[s.row, { flexWrap: "wrap" }]}>
                    {[5, 4, 3, 2, 1].map((n) =>
                      chip(n + " ★", stars === n, () =>
                        rate(n === stars ? 0 : n),
                      ),
                    )}
                  </View>
                  <Text style={ui.label}>Pet type</Text>
                  <View style={[s.row, { flexWrap: "wrap" }]}>
                    {x.species.map((p) =>
                      chip(p, pet === p, () => choose(p === pet ? "" : p)),
                    )}
                  </View>
                </>
              )}
              <View style={[s.row, { flexWrap: "wrap" }]}>
                <Text
                  accessibilityLiveRegion="polite"
                  style={[ui.label, s.fill]}
                >
                  {matches.length} {matches.length === 1 ? "review" : "reviews"}
                  {stars ? " · " + stars + " ★" : ""}
                  {pet ? " · " + pet : ""}
                </Text>
                {(stars > 0 || pet !== "") && (
                  <Action
                    label="Clear filters"
                    onPress={() => {
                      choose("");
                      rate(0);
                      show(10);
                    }}
                  />
                )}
              </View>
              {!matches.length && <Copy>No reviews match these filters.</Copy>}
            </>
          ) : (
            <Text style={ui.label}>Recent reviews</Text>
          )}
          {matches.slice(0, all ? limit : 3).map((r) => (
            <Card
              key={r.id}
              r={r}
              reported={reports.includes(r.id)}
              report={() => report(r.id)}
            />
          ))}
          {!all ? (
            <Action
              style={s.pill}
              label={"View all " + reviews.length + " reviews"}
              onPress={open}
            />
          ) : (
            matches.length > limit && (
              <Action
                label="Show more reviews"
                style={s.pill}
                onPress={() => show(limit + 10)}
              />
            )
          )}
        </>
      )}
    </View>
  );
}
