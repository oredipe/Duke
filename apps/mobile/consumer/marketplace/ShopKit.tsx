import { Image, Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Icon, ui } from "../../ui/Grove";
import { Action, s } from "../Kit";
import { product } from "./model";
import type { Market } from "./useMarket";

/* eslint-disable @typescript-eslint/no-require-imports */
const photos: [number, number, number][] = [
  [require("./0.jpg"), require("./0-top.jpg"), require("./0-low.jpg")],
  [require("./1.jpg"), require("./1-top.jpg"), require("./1-low.jpg")],
  [require("./2.jpg"), require("./2-top.jpg"), require("./2-low.jpg")],
  [require("./3.jpg"), require("./3-top.jpg"), require("./3-low.jpg")],
  [require("./4.jpg"), require("./4-top.jpg"), require("./4-low.jpg")],
  [require("./5.jpg"), require("./5-top.jpg"), require("./5-low.jpg")],
  [require("./6.jpg"), require("./6-top.jpg"), require("./6-low.jpg")],
  [require("./7.jpg"), require("./7-top.jpg"), require("./7-low.jpg")],
  [require("./8.jpg"), require("./8-top.jpg"), require("./8-low.jpg")],
];
/* eslint-enable @typescript-eslint/no-require-imports */
export const money = (n: number) => "₦" + n.toLocaleString("en-US");
export function gallery(id: number) {
  const low = [0, 3, 5, 6, 8].includes(id) ? "Front view" : "Side view";
  return ["Original view", "Overhead view", low];
}
export function Photo({ id, view = 0 }: { id: number; view?: number }) {
  const images = photos[id]!;
  return (
    <Image
      accessible
      accessibilityLabel={
        product(id).name + (view ? " · " + gallery(id)[view] : "")
      }
      source={images[view] ?? images[0]}
      resizeMode="contain"
      style={{ width: "100%", height: "100%" }}
    />
  );
}
export function Wish({ m, id }: { m: Market; id: number }) {
  const saved = m.wishlist.includes(id);
  return (
    <Action
      label={(saved ? "Remove from wishlist " : "Save ") + product(id).name}
      selected={saved}
      onPress={() => m.toggle(id)}
    >
      <View
        style={[
          s.center,
          {
            backgroundColor: c.surface,
            width: 34,
            height: 34,
            borderRadius: 22,
          },
        ]}
      >
        <Icon
          name={saved ? "heartFilled" : "heart"}
          color={saved ? c.error : c.plum}
          width={19}
        />
      </View>
    </Action>
  );
}
export function CartButton({ m }: { m: Market }) {
  const filled = m.count > 0;
  return (
    <Action
      label={"Cart, " + m.count + (m.count === 1 ? " item" : " items")}
      onPress={() => m.go({ page: "Cart" })}
    >
      <View style={{ alignItems: "center", paddingTop: 6 }}>
        {[false, true].map((right) => (
          <View
            key={String(right)}
            style={{
              position: "absolute",
              top: 0,
              ...(right ? { right: 7 } : { left: 7 }),
              width: 2,
              height: 9,
              borderRadius: 2,
              backgroundColor: c.plum,
              transform: [{ rotate: right ? "-34deg" : "34deg" }],
            }}
          />
        ))}
        <View
          style={{
            height: 2.5,
            width: 26,
            backgroundColor: c.plum,
            borderRadius: 2,
          }}
        />
        <View
          style={[
            s.center,
            {
              width: 21,
              minHeight: 15,
              borderWidth: 2,
              borderTopWidth: 0,
              borderBottomLeftRadius: 5,
              borderBottomRightRadius: 5,
              borderColor: c.plum,
              backgroundColor: filled ? c.plum : "transparent",
            },
          ]}
        >
          {filled ? (
            <Text
              style={{
                fontFamily: "InterBold",
                fontSize: 11,
                lineHeight: 13,
                color: c.surface,
                includeFontPadding: false,
              }}
            >
              {m.count}
            </Text>
          ) : (
            <View style={{ flexDirection: "row", gap: 3 }}>
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={{
                    width: 1.5,
                    height: 6,
                    borderRadius: 1,
                    backgroundColor: c.plum,
                  }}
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </Action>
  );
}
export function ShopHeader({ m }: { m: Market }) {
  const page = m.route.page;
  const browsing = ["Search", "Product", "Merchant", "Wishlist"].includes(page);
  return (
    <View
      style={[
        s.row,
        s.line,
        {
          paddingVertical: 5,
          paddingHorizontal: 8,
          paddingRight: page === "Product" ? 20 : 8,
        },
      ]}
    >
      {m.status !== "pending" && (
        <Action
          icon="back"
          label="Back"
          onPress={() => {
            m.setStatus("ready");
            m.back();
          }}
        />
      )}
      <Text accessibilityRole="header" style={[ui.heading, s.fill]}>
        {page === "Merchant" ? "Store profile" : page}
      </Text>
      {browsing && <CartButton m={m} />}
    </View>
  );
}
export function Choice({
  label,
  active,
  press,
}: {
  label: string;
  active: boolean;
  press: () => void;
}) {
  return (
    <Action
      label={label}
      selected={active}
      onPress={press}
      style={{
        paddingHorizontal: 12,
        borderRadius: 24,
        backgroundColor: active ? c.peach : c.subtle,
        borderWidth: 1,
        borderColor: active ? c.terracotta : "transparent",
      }}
    >
      <Text
        style={[ui.label, { color: active ? c.ink : c.plum, fontSize: 13 }]}
      >
        {label}
      </Text>
    </Action>
  );
}
export function MoneyRow({
  label,
  amount,
  strong = false,
}: {
  label: string;
  amount: number;
  strong?: boolean;
}) {
  return (
    <View style={s.row}>
      <Text style={[strong ? ui.heading : s.small, s.fill]}>{label}</Text>
      <Text style={strong ? ui.heading : ui.label}>{money(amount)}</Text>
    </View>
  );
}
