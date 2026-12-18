import { Image, Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Icon, ui } from "../../ui/Grove";
import { Action, s } from "../Kit";
import { product } from "./model";
import type { Market } from "./useMarket";

/* eslint-disable @typescript-eslint/no-require-imports */
const photos: number[] = [
  require("./0.jpg"),
  require("./1.jpg"),
  require("./2.jpg"),
  require("./3.jpg"),
  require("./4.jpg"),
  require("./5.jpg"),
  require("./6.jpg"),
  require("./7.jpg"),
  require("./8.jpg"),
];
/* eslint-enable @typescript-eslint/no-require-imports */
export const money = (n: number) => "₦" + n.toLocaleString("en-US");
export function Photo({ id, zoom = false }: { id: number; zoom?: boolean }) {
  return (
    <Image
      accessible
      accessibilityLabel={product(id).name + (zoom ? " detail" : "")}
      source={photos[id]}
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        transform: [{ scale: zoom ? 1.8 : 1 }],
      }}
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
  return (
    <Action
      label={"Cart, " + m.count + (m.count === 1 ? " item" : " items")}
      icon="cart"
      onPress={() => m.go({ page: "Cart" })}
    >
      {m.count > 0 && (
        <View
          style={[
            s.center,
            {
              position: "absolute",
              right: 0,
              top: 0,
              minWidth: 19,
              height: 19,
              borderRadius: 14,
              backgroundColor: c.peach,
            },
          ]}
        >
          <Text style={[ui.label, { fontSize: 12 }]}>{m.count}</Text>
        </View>
      )}
    </Action>
  );
}
export function ShopHeader({ m }: { m: Market }) {
  const page = m.route.page;
  const browsing = ["Search", "Product", "Merchant", "Wishlist"].includes(page);
  return (
    <View style={[s.row, s.line, { paddingVertical: 5, paddingHorizontal: 8 }]}>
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
        {page}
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
