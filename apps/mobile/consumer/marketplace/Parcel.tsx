import { ParcelProgress } from "./ParcelProgress";
import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { Action, Copy, s } from "../Kit";
import {
  addressLabel,
  sellers,
  stages,
  type Order,
  type Shipment,
} from "./model";
import { assignedRider, estimate, simulate, type Event } from "./tracking";
import type { Market } from "./useMarket";

function Handoff({ g, send }: { g: Shipment; send: (event: Event) => void }) {
  const h = g.handoff;
  const [revealed, reveal] = useState(true);
  const [input, write] = useState("");
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil(((h?.expires ?? 0) - now) / 1000));
  const locked = h && h.attempts >= 3;
  const valid = h && seconds > 0 && !locked;
  return (
    <View style={ui.card}>
      <View style={s.row}>
        <Icon name="lock" width={20} />
        <Text style={ui.label}>Delivery code</Text>
      </View>
      <Copy small>
        Share this code with the assigned rider only when you have this parcel
        in hand.
      </Copy>
      {valid ? (
        <>
          {revealed ? (
            <View
              style={[
                s.center,
                {
                  padding: 12,
                  gap: 6,
                  backgroundColor: c.ivory,
                  borderRadius: 14,
                },
              ]}
            >
              <Text
                accessibilityLabel={
                  "Delivery code " + h.code.split("").join(" ")
                }
                style={[ui.title, { letterSpacing: 8 }]}
              >
                {h.code}
              </Text>
              <Text style={s.small}>
                Expires in {Math.floor(seconds / 60)}:
                {String(seconds % 60).padStart(2, "0")}
              </Text>
            </View>
          ) : null}
          <Button
            secondary
            label={revealed ? "Hide code" : "Show delivery code"}
            onPress={() => reveal(!revealed)}
          />
          <Text style={ui.label}>Rider simulation</Text>
          <Copy small>
            Try entering the four digits as the rider. No SMS is sent.
          </Copy>
          <TextInput
            accessibilityLabel="Rider code entry"
            placeholder="4-digit code"
            placeholderTextColor={c.muted}
            keyboardType="number-pad"
            maxLength={4}
            autoComplete="off"
            value={input}
            onChangeText={(v) => write(v.replace(/[^0-9]/g, ""))}
            style={[
              ui.body,
              {
                padding: 12,
                borderWidth: 1,
                borderRadius: 12,
                borderColor: c.border,
                minHeight: 48,
              },
            ]}
          />
          {h.attempts > 0 && !input && (
            <Text
              accessibilityRole="alert"
              style={[s.small, { color: c.error }]}
            >
              Code didn’t match. Attempts left: {3 - h.attempts}.
            </Text>
          )}
          <Button
            label="Confirm delivery"
            disabled={input.length !== 4}
            onPress={() => {
              send({ type: "verify", code: input });
              write("");
              tick(Date.now());
            }}
          />
        </>
      ) : (
        <Text accessibilityRole="alert" style={[ui.body, { color: c.error }]}>
          {locked
            ? "Too many attempts. Request a new code."
            : "Code expired. Request a new code."}
        </Text>
      )}
      <Action
        label="Get a new code"
        onPress={() => {
          reveal(true);
          write("");
          tick(Date.now());
          send({ type: "replace" });
        }}
      />
    </View>
  );
}
function Timeline({ g }: { g: Shipment }) {
  return (
    <View style={{ gap: 12 }}>
      <Text style={ui.heading}>Delivery timeline</Text>
      <View>
        {stages.map((label, i) => {
          const done = i < g.stage || stages[g.stage] === "Delivered";
          const current = i === g.stage;
          return (
            <View
              key={label}
              style={{ flexDirection: "row", gap: 12, minHeight: 38 }}
            >
              <View style={{ alignItems: "center", width: 24 }}>
                {i < stages.length - 1 && (
                  <View
                    style={{
                      position: "absolute",
                      top: 18,
                      bottom: 0,
                      width: 2,
                      backgroundColor: done ? c.plum : c.line,
                    }}
                  />
                )}
                <View
                  style={[
                    s.center,
                    {
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: done
                        ? c.plum
                        : current
                          ? c.peach
                          : c.surface,
                      borderColor: done || current ? c.plum : c.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  {done ? (
                    <Icon name="check" width={14} color={c.surface} />
                  ) : current ? (
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: c.plum,
                      }}
                    />
                  ) : null}
                </View>
              </View>
              <Text
                style={[
                  current ? ui.label : ui.body,
                  s.fill,
                  { color: current ? c.plum : done ? c.ink : c.muted },
                ]}
                accessibilityLabel={
                  label +
                  (done ? ", complete" : current ? ", current" : ", upcoming")
                }
              >
                {label}
              </Text>
              {current && !done && <Text style={s.small}>Now</Text>}
            </View>
          );
        })}
      </View>
    </View>
  );
}
export function Parcel({
  m,
  order,
  index,
}: {
  m: Market;
  order: Order;
  index: number;
}) {
  const g = order.groups[index];
  const [contact, show] = useState(false);
  if (!g || m.role !== "Buyer")
    return (
      <View style={s.pad}>
        <Copy>Parcel unavailable.</Copy>
      </View>
    );
  const seller = sellers[g.seller]!;
  const stage = stages[g.stage];
  const delivered = stage === "Delivered";
  const rider = assignedRider(g);
  const remaining = order.groups.findIndex(
    (parcel, i) => i !== index && stages[parcel.stage] !== "Delivered",
  );
  function send(event: Event) {
    if (!g) return;
    const next = simulate(g, order.id, event, Date.now());
    if (next === g) return;
    m.updateGroup(order, index, next);
    if (event.type === "replace")
      m.tell("New preview code ready. The old code has expired.");
    if (stages[next.stage] === "Delivered")
      m.tell("Delivery confirmed for " + seller.name + ".");
  }
  return (
    <View style={s.pad}>
      <View style={{ gap: 4 }}>
        <Text style={s.small}>
          Order #{order.id} · Parcel {index + 1} of {order.groups.length}
        </Text>
        <Text style={ui.heading}>{seller.name}</Text>
      </View>
      <View
        style={{
          backgroundColor: c.plum,
          borderRadius: 22,
          padding: 18,
          gap: 10,
        }}
      >
        <Text
          accessibilityLiveRegion="polite"
          style={[ui.label, { color: c.peach }]}
        >
          {stage}
        </Text>
        <Text style={[ui.heading, { color: c.surface, fontSize: 24 }]}>
          {delivered
            ? g.confirmedAt
              ? "Code verified"
              : "Parcel received"
            : estimate(g)}
        </Text>
        <View style={s.row}>
          <Icon name="home" color={c.peach} width={18} />
          <Text style={[s.small, s.fill, { color: c.surface }]}>
            {addressLabel(order.address)}
          </Text>
        </View>
      </View>
      {rider ? (
        <View style={ui.card}>
          <View style={s.row}>
            <View
              style={[
                s.center,
                {
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  backgroundColor: c.blush,
                },
              ]}
            >
              <Text style={[ui.label, { color: c.plum }]}>
                {rider.initials}
              </Text>
            </View>
            <View style={s.fill}>
              <Text style={ui.label}>{rider.name}</Text>
              <Copy small>
                {rider.vehicle} · {rider.plate}
              </Copy>
            </View>
            {!delivered && (
              <Action
                label="Contact rider"
                icon="chat"
                onPress={() => show(!contact)}
              />
            )}
          </View>
          {contact && !delivered && (
            <View style={s.stack}>
              <Copy small>
                Preview a message to {rider.name}. No message will be sent.
              </Copy>
              {["I’m at the gate", "Please call on arrival"].map((text) => (
                <Action
                  key={text}
                  label={text}
                  onPress={() => {
                    show(false);
                    m.tell("Message preview · " + text);
                  }}
                />
              ))}
            </View>
          )}
        </View>
      ) : (
        <Copy>A rider’s details will appear here after assignment.</Copy>
      )}
      {!delivered && stage !== "Rider arrived" && (
        <ParcelProgress shipment={g} orderId={order.id} compact />
      )}
      {stage === "Rider arrived" ? (
        <Handoff g={g} send={send} />
      ) : (
        !delivered && (
          <Button
            label={
              stage === "Out for delivery"
                ? "Simulate rider arrival"
                : "Simulate next update"
            }
            onPress={() => send({ type: "advance" })}
          />
        )
      )}
      {delivered && remaining !== -1 && (
        <Button
          label={"Track parcel " + (remaining + 1)}
          onPress={() => m.openOrder(order.id, remaining)}
        />
      )}
      <Copy small>
        Delivery preview · Fictional rider and estimated times. No live GPS.
      </Copy>
      <Timeline g={g} />
      <Button secondary label="Back to order" onPress={m.back} />
    </View>
  );
}
