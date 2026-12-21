import { Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Icon, ui } from "../../ui/Grove";
import { Action, Copy, s } from "../Kit";
import { methods } from "./model";
import type { Market } from "./useMarket";

const steps = ["Cart", "Delivery", "Checkout", "Payment", "Confirmation"];
const labels = ["Cart", "Delivery", "Review", "Payment", "Done"];
export function CheckoutSteps({ m }: { m: Market }) {
  const current = steps.indexOf(m.route.page);
  if (current < 0 || (!current && !m.count)) return null;
  return (
    <View
      accessible
      accessibilityLabel={`Step ${current + 1} of 5, ${labels[current]}`}
      style={{
        flexDirection: "row",
        paddingHorizontal: 6,
        paddingVertical: 12,
        backgroundColor: c.surface,
      }}
    >
      {steps.map((page, i) => {
        const complete = i < current || current === steps.length - 1;
        const active = current === i;
        return (
          <View key={page} style={{ flex: 1, alignItems: "center", gap: 5 }}>
            {i > 0 && (
              <View
                style={{
                  position: "absolute",
                  top: 12,
                  height: 2,
                  left: "-25%",
                  width: "50%",
                  backgroundColor: i <= current ? c.plum : c.line,
                }}
              />
            )}
            <View
              style={[
                s.center,
                {
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: complete
                    ? c.plum
                    : active
                      ? c.peach
                      : c.surface,
                  borderWidth: 1,
                  borderColor: i <= current ? c.plum : c.line,
                },
              ]}
            >
              {complete ? (
                <Icon name="check" width={16} color={c.surface} />
              ) : (
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: active ? c.ink : c.muted,
                  }}
                >
                  {i + 1}
                </Text>
              )}
            </View>
            <Text
              style={{
                fontSize: 12,
                fontWeight: active ? "700" : "500",
                color: i <= current ? c.plum : c.muted,
              }}
            >
              {labels[i]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const details = {
  Card: ["card", "Mastercard or Visa"],
  USSD: ["wallet", "Use a bank code on your phone"],
  "Bank transfer": ["bank", "Pay from your bank app"],
} as const;
export function PaymentOptions({ m }: { m: Market }) {
  return (
    <View style={{ gap: 10 }}>
      {methods.map((method) => {
        const selected = m.method === method;
        const [icon, hint] = details[method];
        return (
          <Action
            key={method}
            label={method}
            selected={selected}
            onPress={() => m.selectMethod(method)}
            style={{
              borderWidth: 1,
              borderColor: selected ? c.terracotta : c.line,
              backgroundColor: selected ? c.ivory : c.surface,
              borderRadius: 16,
              padding: 14,
              gap: 12,
            }}
          >
            <Icon name={icon} width={23} />
            <View style={s.fill}>
              <Text style={ui.label}>{method}</Text>
              <Copy small>{hint}</Copy>
            </View>
            <View
              style={[
                s.center,
                {
                  width: 21,
                  height: 21,
                  borderRadius: 11,
                  borderWidth: 1,
                  borderColor: selected ? c.plum : c.muted,
                  backgroundColor: selected ? c.plum : c.surface,
                },
              ]}
            >
              {selected && <Icon name="check" width={15} color={c.surface} />}
            </View>
          </Action>
        );
      })}
    </View>
  );
}
