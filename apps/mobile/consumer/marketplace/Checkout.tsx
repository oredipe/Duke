import { useState } from "react";
import { Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { Action, Copy, Input, Title, Toggle, s } from "../Kit";
import {
  addresses,
  key,
  product,
  price,
  sellers,
  stages,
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
      {m.summary.groups.map((g) => {
        const seller = sellers[g.seller]!;
        return (
          <View key={g.seller} style={ui.card}>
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
function Review({ m, line }: { m: Market; line: Line }) {
  const [open, show] = useState(false),
    [text, set] = useState("");
  if (m.reviews[line.id])
    return <Copy small>Your review · {m.reviews[line.id]}</Copy>;
  return open ? (
    <>
      <Input label="Sample review" value={text} set={set} lines={2} />
      <Button
        disabled={!text.trim()}
        label="Save review"
        onPress={() => m.review({ ...m.reviews, [line.id]: text.trim() })}
      />
    </>
  ) : (
    <Action label="Write a review" onPress={() => show(true)} />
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
  const seller = sellers[g.seller]!,
    delivered = stages[g.stage] === "Delivered";
  function update(next: Shipment) {
    m.updateGroup(order, index, next);
  }
  return (
    <View style={ui.card}>
      <Text style={ui.heading}>{seller.name}</Text>
      <View style={s.row}>
        {stages.map((stage, i) => (
          <View
            key={stage}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 4,
              backgroundColor: i <= g.stage ? c.plum : c.line,
            }}
          />
        ))}
      </View>
      <Text style={ui.label}>{stages[g.stage]}</Text>
      {!delivered && (
        <Button
          secondary
          label={"Simulate " + stages[g.stage + 1]}
          onPress={() => update({ ...g, stage: g.stage + 1 })}
        />
      )}
      {g.lines.map((l) => {
        const request = g.returns[key(l)];
        return (
          <View key={key(l)} style={s.stack}>
            <Item line={l} changed={order.changed} />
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
                  <Review m={m} line={l} />
                </>
              ))}
          </View>
        );
      })}
      <MoneyRow label="Delivery" amount={g.fee} />
    </View>
  );
}
export function Checkout({ m }: { m: Market }) {
  const r = m.route,
    total = money(m.summary.total);
  switch (r.page) {
    case "Cart":
      return (
        <View style={s.pad}>
          {m.count ? (
            <>
              <Copy small>
                Delivery estimate for {addresses[m.address]}. Each merchant
                sends a separate parcel.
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
        <View style={s.pad}>
          <Title>Where should it go?</Title>
          <Copy>Choose a fictional Lagos address.</Copy>
          {addresses.map((a, i) => (
            <Action
              key={a}
              label={a}
              selected={m.address === i}
              onPress={() => m.selectAddress(i)}
              style={[
                ui.card,
                {
                  backgroundColor: m.address === i ? c.subtle : c.surface,
                  borderColor: m.address === i ? c.plum : c.line,
                },
              ]}
            >
              <Text style={[ui.body, s.fill]}>{a}</Text>
              {m.address === i && <Icon name="check" />}
            </Action>
          ))}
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
        </View>
      );
    case "Checkout":
      return (
        <View style={s.pad}>
          <Text style={ui.heading}>Delivery address</Text>
          <Copy>{addresses[m.address]}</Copy>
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
                : "Sample payment"}
          </Title>
          <MoneyRow label="Total" amount={m.summary.total} strong />
          <Copy small>
            Preview only. No card details, charges or real orders.
          </Copy>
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
            <>
              <Button
                label={"Simulate payment · " + total}
                onPress={() => m.pay("pending")}
              />
              <Action label="Cancel payment" onPress={m.back} />
            </>
          )}
        </View>
      );
    case "Confirmation":
      return (
        <View style={s.pad}>
          <Icon name="check" width={54} />
          <Title>Payment confirmed</Title>
          <Copy>
            Sample order #{m.orders[0]!.id} · {money(m.orders[0]!.total)}
          </Copy>
          <Copy>
            Each seller updates their own delivery. No products will be shipped.
          </Copy>
          <Button
            label="Track order"
            onPress={() => m.go({ page: "Order details", id: m.orders[0]!.id })}
          />
          <Action label="Continue shopping" onPress={m.home} />
        </View>
      );
    case "My orders":
      return (
        <View style={s.pad}>
          {!m.orders.length && (
            <>
              <Title>No orders yet</Title>
              <Button label="Browse products" onPress={m.home} />
            </>
          )}
          {m.orders.map((o) => (
            <Action
              key={o.id}
              label={"Order " + o.id}
              style={ui.card}
              onPress={() => m.go({ page: "Order details", id: o.id })}
            >
              <View style={[s.fill, s.stack]}>
                <Text style={ui.heading}>Order #{o.id}</Text>
                <Copy>{money(o.total)}</Copy>
                {o.groups.map((g) => (
                  <Copy small key={g.seller}>
                    {sellers[g.seller]!.name} · {stages[g.stage]}
                  </Copy>
                ))}
              </View>
              <Icon name="next" />
            </Action>
          ))}
        </View>
      );
    case "Order details":
    case "Request return": {
      const o = m.orders.find((o) => o.id === r.id);
      if (!o) return <Copy>Order unavailable.</Copy>;
      if (r.page === "Request return")
        return <ReturnForm m={m} order={o} group={r.group} line={r.line} />;
      return (
        <View style={s.pad}>
          <Title>Order #{o.id}</Title>
          <Copy>{addresses[o.address]}</Copy>
          <Copy small>Sample seller updates. No live tracking.</Copy>
          {o.groups.map((g, i) => (
            <Tracking key={g.seller} m={m} order={o} shipment={g} index={i} />
          ))}
          <MoneyRow label="Originally paid" amount={o.total} strong />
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
  if (!m.count || (page !== "Cart" && page !== "Checkout")) return null;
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
        label={cart ? "Choose delivery" : "Continue to payment"}
        disabled={!valid(m.cart)}
        onPress={() => m.go({ page: cart ? "Delivery" : "Payment" })}
      />
    </View>
  );
}
