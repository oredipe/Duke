import { Parcel } from "./Parcel";
import { ParcelProgress } from "./ParcelProgress";
import { MyOrders } from "./Orders";
import { Delivery } from "./Delivery";
import { PaymentOptions } from "./Payment";
import { Prompt, Rate } from "./Rate";
import { useState } from "react";
import { Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { Action, Copy, Title, Toggle, s } from "../Kit";
import {
  addressLabel,
  key,
  product,
  price,
  sellers,
  stages,
  deliveryProgress,
  returnLine,
  valid,
  type Line,
  type Shipment,
  type Order,
} from "./model";
import { Choice, Photo, MoneyRow, money } from "./ShopKit";
import type { Market } from "./useMarket";

function Item({ line, changed }: { line: Line; changed: boolean }) {
  const p = product(line.id);
  return (
    <View style={s.row}>
      <View
        style={{ width: 58, height: 58, borderRadius: 14, overflow: "hidden" }}
      >
        <Photo id={p.id} />
      </View>
      <View style={s.fill}>
        <Text style={ui.label}>{p.name}</Text>
        <Copy small>
          {p.variants[line.variant]!.name} × {line.qty}
        </Copy>
      </View>
      <Text style={ui.label}>{money(price(line, changed) * line.qty)}</Text>
    </View>
  );
}
function Summary({ m, edit = false }: { m: Market; edit?: boolean }) {
  return (
    <>
      {m.summary.groups.length > 1 && (
        <Copy>
          One payment, {m.summary.groups.length} separate deliveries. Each store
          sends its own parcel.
        </Copy>
      )}
      {m.summary.groups.map((g, i) => {
        const seller = sellers[g.seller]!;
        return (
          <View key={g.seller} style={ui.card}>
            <Copy small>
              Parcel {i + 1} of {m.summary.groups.length} · {seller.area}
            </Copy>
            <Text style={ui.heading}>{seller.name}</Text>
            {g.lines.map((l) => {
              const p = product(l.id);
              return (
                <View key={key(l)} style={s.stack}>
                  <Item line={l} changed={m.changed} />
                  {edit && (
                    <View style={[s.row, { justifyContent: "space-between" }]}>
                      <View
                        style={[
                          s.row,
                          { backgroundColor: c.subtle, borderRadius: 24 },
                        ]}
                      >
                        <Action
                          label={"Decrease " + p.name}
                          icon="minus"
                          onPress={() => m.adjust(l, -1)}
                        />
                        <Text style={ui.label}>{l.qty}</Text>
                        <Action
                          label={"Increase " + p.name}
                          icon="plus"
                          onPress={() => m.adjust(l, 1)}
                        />
                      </View>
                      <Action
                        danger
                        icon="trash"
                        label={"Remove " + p.name}
                        onPress={() => m.adjust(l, -l.qty)}
                      />
                    </View>
                  )}
                </View>
              );
            })}
            <MoneyRow label={"Delivery · " + seller.eta} amount={g.fee} />
            <MoneyRow label="Parcel total" amount={g.subtotal + g.fee} strong />
          </View>
        );
      })}
      <View style={[ui.card, { backgroundColor: c.ivory, borderWidth: 0 }]}>
        <MoneyRow label="Items" amount={m.summary.items} />
        <MoneyRow label="Delivery" amount={m.summary.delivery} />
        <MoneyRow label="Discount" amount={0} />
        <MoneyRow label="Additional taxes" amount={0} />
      </View>
    </>
  );
}
function ReturnForm({
  m,
  order,
  group,
  line,
}: {
  m: Market;
  order: Order;
  group: number;
  line: Line;
}) {
  const [reason, pick] = useState(""),
    [proof, attach] = useState(false);
  const shipment = order.groups[group]!;
  return (
    <View style={s.pad}>
      <Item line={line} changed={order.changed} />
      <Copy>
        Return the full quantity of this item to{" "}
        {sellers[shipment.seller]!.name}. Other items stay in your order.
      </Copy>
      <Text style={ui.heading}>What went wrong?</Text>
      {["Arrived damaged", "Wrong item", "Doesn’t fit"].map((r) => (
        <Choice key={r} label={r} active={reason === r} press={() => pick(r)} />
      ))}
      <Toggle
        label="Attach sample photo"
        on={proof}
        toggle={() => attach(!proof)}
      />
      {proof && (
        <View
          style={{
            width: 92,
            height: 92,
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <Photo id={line.id} />
        </View>
      )}
      <Copy small>No real photo or request is sent.</Copy>
      <Button
        label="Submit return"
        disabled={!reason}
        onPress={() => {
          const next = returnLine(shipment, line, reason, proof);
          if (next !== shipment) {
            m.updateGroup(order, group, next);
            m.back();
            m.tell("Return requested in this preview.");
          }
        }}
      />
    </View>
  );
}
function Tracking({
  m,
  order,
  shipment: g,
  index,
}: {
  m: Market;
  order: Order;
  shipment: Shipment;
  index: number;
}) {
  const delivered = stages[g.stage] === "Delivered";
  function update(next: Shipment) {
    m.updateGroup(order, index, next);
  }
  return (
    <View style={ui.card}>
      <ParcelProgress shipment={g} orderId={order.id} />
      <Button
        secondary={delivered}
        label={
          (delivered ? "Delivery timeline" : "Track parcel") + " " + (index + 1)
        }
        onPress={() =>
          m.go({ page: "Track parcel", id: order.id, group: index })
        }
      />
      {g.lines.map((l) => {
        const request = g.returns[key(l)];
        return (
          <View key={key(l)} style={s.stack}>
            <Item line={l} changed={order.changed} />
            {delivered && (
              <Prompt
                m={m}
                purchase={{ order: order.id, group: index, line: l }}
              />
            )}
            {delivered &&
              (request ? (
                <View
                  style={[
                    s.stack,
                    {
                      backgroundColor: c.subtle,
                      borderRadius: 12,
                      padding: 12,
                    },
                  ]}
                >
                  <Text style={ui.label}>{request.status}</Text>
                  <Copy small>
                    {request.reason}
                    {request.evidence ? " · Photo attached" : ""}
                  </Copy>
                  <MoneyRow
                    label="Item refund"
                    amount={price(l, order.changed) * l.qty}
                  />
                  {request.status !== "Refunded" && (
                    <Button
                      secondary
                      label={
                        request.status === "Return requested"
                          ? "Simulate approval"
                          : "Simulate refund"
                      }
                      onPress={() =>
                        update({
                          ...g,
                          returns: {
                            ...g.returns,
                            [key(l)]: {
                              ...request,
                              status:
                                request.status === "Return requested"
                                  ? "Refund pending"
                                  : "Refunded",
                            },
                          },
                        })
                      }
                    />
                  )}
                </View>
              ) : (
                <>
                  <Button
                    secondary
                    label="Request return"
                    onPress={() =>
                      m.go({
                        page: "Request return",
                        id: order.id,
                        group: index,
                        line: l,
                      })
                    }
                  />
                </>
              ))}
          </View>
        );
      })}
      {delivered && (
        <Prompt m={m} purchase={{ order: order.id, group: index }} />
      )}
      <MoneyRow label="Delivery" amount={g.fee} />
      <MoneyRow label="Parcel total" amount={g.subtotal + g.fee} strong />
    </View>
  );
}
export function Checkout({ m }: { m: Market }) {
  const r = m.route;
  switch (r.page) {
    case "Rate purchase":
      return <Rate m={m} purchase={r.purchase} />;
    case "Cart":
      return (
        <View style={s.pad}>
          {m.count ? (
            <>
              <Copy small>
                Delivery estimate for {addressLabel(m.address)}.
              </Copy>
              <Summary m={m} edit />

              <Action label="Continue shopping" onPress={m.home} />
            </>
          ) : (
            <>
              <Title>Your cart is empty</Title>
              <Copy>Find something for your pet and add it here.</Copy>
              <Button label="Continue shopping" onPress={m.home} />
            </>
          )}
        </View>
      );
    case "Delivery":
      return (
        <Delivery m={m}>
          {m.summary.groups.length > 1 && (
            <Text style={ui.label}>
              {m.summary.groups.length} separate deliveries
            </Text>
          )}
          {m.summary.groups.map((g) => (
            <MoneyRow
              key={g.seller}
              label={sellers[g.seller]!.name + " · " + sellers[g.seller]!.eta}
              amount={g.fee}
            />
          ))}
          <MoneyRow label="Delivery total" amount={m.summary.delivery} strong />
          <Button
            label="Review order"
            onPress={() => m.go({ page: "Checkout" })}
          />
        </Delivery>
      );
    case "Checkout":
      return (
        <View style={s.pad}>
          <Text style={ui.heading}>Delivery address</Text>
          <Copy>{addressLabel(m.address)}</Copy>
          <Action label="Change address" onPress={m.back} />
          <Summary m={m} />

          {!m.changed && (
            <Action label="Simulate price change" onPress={m.reprice} />
          )}
        </View>
      );
    case "Payment":
      return (
        <View style={s.pad}>
          <Title>
            {m.status === "pending"
              ? "Confirming payment"
              : m.status === "failed"
                ? "Payment incomplete"
                : "Payment method"}
          </Title>
          {m.status === "ready" ? (
            <PaymentOptions m={m} />
          ) : (
            <MoneyRow label={m.method} amount={m.summary.total} strong />
          )}
          <Copy small>Paystack preview only. No real payments or orders.</Copy>
          {m.status === "pending" ? (
            <>
              <Text accessibilityLiveRegion="polite" style={ui.body}>
                We’re confirming your payment. Please don’t pay again.
              </Text>
              <Button
                label="Simulate confirmation"
                onPress={() => m.pay("confirmed")}
              />
              <Button
                secondary
                label="Simulate failure"
                onPress={() => m.pay("failed")}
              />
            </>
          ) : m.status === "failed" ? (
            <>
              <Text
                accessibilityRole="alert"
                style={[ui.body, { color: c.error }]}
              >
                Payment was not completed. Your cart is saved.
              </Text>
              <Button label="Try again" onPress={() => m.setStatus("ready")} />
            </>
          ) : (
            <View style={s.stack}>
              <MoneyRow label="Items" amount={m.summary.items} />
              <MoneyRow label="Delivery" amount={m.summary.delivery} />
            </View>
          )}
        </View>
      );
    case "Confirmation": {
      const order = m.orders[0]!;
      return (
        <View style={s.pad}>
          <View style={[s.center, { gap: 10 }]}>
            <View
              style={[
                s.center,
                {
                  width: 76,
                  height: 76,
                  borderRadius: 38,
                  backgroundColor: c.blush,
                },
              ]}
            >
              <Icon name="check" width={40} />
            </View>
            <Title>Order placed</Title>
            <Copy>Sample order #{order.id}</Copy>
          </View>
          <View style={ui.card}>
            <Text style={ui.label}>{order.method}</Text>
            <MoneyRow label={"Payment confirmed"} amount={order.total} strong />
            <Copy>{addressLabel(order.address)}</Copy>
            {order.groups.map((g) => (
              <MoneyRow
                key={g.seller}
                label={sellers[g.seller]!.name + " · " + sellers[g.seller]!.eta}
                amount={g.subtotal + g.fee}
              />
            ))}
          </View>
          <Copy small>
            Preview only. No charges or deliveries will be made.
          </Copy>
          <Button
            label="Track order"
            onPress={() => m.go({ page: "Order details", id: order.id })}
          />
          <Action label="Continue shopping" onPress={m.home} />
        </View>
      );
    }
    case "My orders":
      return <MyOrders m={m} />;
    case "Track parcel": {
      const o = m.orders.find((o) => o.id === r.id);
      return o ? (
        <Parcel key={o.id + "-" + r.group} m={m} order={o} index={r.group} />
      ) : (
        <Copy>Parcel unavailable.</Copy>
      );
    }
    case "Order details":
    case "Request return": {
      const o = m.orders.find((o) => o.id === r.id);
      if (!o) return <Copy>Order unavailable.</Copy>;
      const progress = deliveryProgress(o);
      if (r.page === "Request return")
        return <ReturnForm m={m} order={o} group={r.group} line={r.line} />;
      return (
        <View style={s.pad}>
          <Title>Order #{o.id}</Title>
          {progress && <Text style={ui.label}>{progress}</Text>}
          <Copy>{addressLabel(o.address)}</Copy>
          <Copy small>
            Preview only. Share a code only when you receive its parcel.
          </Copy>
          {o.groups.map((g, i) => (
            <Tracking key={g.seller} m={m} order={o} shipment={g} index={i} />
          ))}
          <Copy>Paid · {o.method} · Paystack preview</Copy>
          <MoneyRow label="Order total" amount={o.total} strong />
          <Button label="Back to store" onPress={m.home} />
        </View>
      );
    }
    default:
      return null;
  }
}

export function CheckoutBar({ m }: { m: Market }) {
  const page = m.route.page;
  const paying = page === "Payment" && m.status === "ready";

  if (!m.count || (!paying && page !== "Cart" && page !== "Checkout"))
    return null;
  const cart = page === "Cart";
  return (
    <View
      style={[
        s.row,
        {
          padding: 16,
          borderTopWidth: 1,
          borderColor: c.line,
          backgroundColor: c.surface,
          flexWrap: "wrap",
          justifyContent: "space-between",
        },
      ]}
    >
      <View>
        <Text style={s.small}>Total</Text>
        <Text style={ui.heading}>{money(m.summary.total)}</Text>
      </View>
      <Button
        label={
          paying
            ? "Simulate payment"
            : cart
              ? "Choose delivery"
              : "Continue to payment"
        }
        disabled={!valid(m.cart)}
        onPress={() =>
          paying
            ? m.pay("pending")
            : m.go({ page: cart ? "Delivery" : "Payment" })
        }
      />
    </View>
  );
}
