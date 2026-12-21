import { ParcelProgress } from "./ParcelProgress";
import { StyleSheet, Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { Action, Copy, Title, s } from "../Kit";
import { ongoing, deliveryProgress, type Order } from "./model";
import { Photo, money } from "./ShopKit";
import type { Market } from "./useMarket";

function OrderCard({ order, open }: { order: Order; open: () => void }) {
  const active = ongoing(order);
  const progress = deliveryProgress(order);
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: c.line,
        borderRadius: 20,
        padding: 15,
        backgroundColor: c.surface,
      }}
    >
      <View style={{ gap: 14 }}>
        <View style={s.row}>
          <View
            style={{
              width: 50,
              height: 50,
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <Photo id={order.groups[0]!.lines[0]!.id} />
          </View>
          <View style={s.fill}>
            <Text style={ui.label}>Order #{order.id}</Text>
            <Copy small>
              {money(order.total)} · {order.method}
            </Copy>
          </View>
          <Icon name="next" width={18} />
        </View>
        {order.groups.map((g) => (
          <View
            key={g.seller}
            style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 14 }}
          >
            <ParcelProgress shipment={g} orderId={order.id} />
          </View>
        ))}
        {active && (
          <Copy small>Share each code only when you receive that parcel.</Copy>
        )}
        <View
          style={[
            s.row,
            {
              borderTopWidth: 1,
              borderColor: c.line,
              justifyContent: "flex-end",
              paddingTop: 10,
              flexWrap: "wrap",
            },
          ]}
        >
          {progress && <Text style={[s.small, s.fill]}>{progress}</Text>}
          <Text style={[ui.label, { color: c.plum }]}>
            {active ? "Track order" : "View details"}
          </Text>
        </View>
      </View>
      <Action
        label={"Order " + order.id}
        style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
        onPress={open}
      >
        <View />
      </Action>
    </View>
  );
}
export function HomeOrders({
  orders,
  open,
  all,
}: {
  orders: Order[];
  open: (id: number) => void;
  all: () => void;
}) {
  const current = orders.filter(ongoing);
  if (!current.length) return null;
  return (
    <View style={{ gap: 6 }}>
      <View
        style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}
      >
        <Text style={ui.heading}>Ongoing orders</Text>
        <Action label={"View all (" + current.length + ")"} onPress={all} />
      </View>
      <OrderCard order={current[0]!} open={() => open(current[0]!.id)} />
    </View>
  );
}
export function MyOrders({ m }: { m: Market }) {
  const active = m.orderTab === "Ongoing";
  const orders = m.orders.filter((o) => ongoing(o) === active);
  return (
    <View style={s.pad}>
      <View style={{ flexDirection: "row" }}>
        {(["Ongoing", "Past orders"] as const).map((tab) => {
          const selected = tab === m.orderTab;
          return (
            <Action
              key={tab}
              label={tab}
              selected={selected}
              onPress={() => m.setOrderTab(tab)}
              style={{
                flex: 1,
                borderBottomWidth: selected ? 3 : 1,
                borderColor: selected ? c.plum : c.line,
              }}
            >
              <Text style={[ui.label, { color: selected ? c.plum : c.muted }]}>
                {tab}
              </Text>
            </Action>
          );
        })}
      </View>
      {!orders.length && (
        <View style={[s.center, { gap: 14, paddingVertical: 36 }]}>
          <Icon name="parcel" width={42} />
          <Title>{active ? "No ongoing orders" : "No past orders"}</Title>
          <Copy small>
            {active
              ? "New orders will appear here after payment."
              : "Orders move here once every parcel arrives."}
          </Copy>
          <Button label="Browse products" onPress={m.home} />
        </View>
      )}
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          open={() => m.go({ page: "Order details", id: order.id })}
        />
      ))}
    </View>
  );
}
