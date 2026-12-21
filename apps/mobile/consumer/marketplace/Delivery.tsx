import { useState, type ReactNode } from "react";
import { Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { Action, Copy, Input, SearchField, Title, s } from "../Kit";
import {
  addressLabel,
  findAddresses,
  makeAddress,
  type Address,
} from "./model";
import type { Market } from "./useMarket";

export function Delivery({
  m,
  children,
  book = false,
  onNotice,
}: {
  m: Market;
  children?: ReactNode;
  book?: boolean;
  onNotice?: (text: string) => void;
}) {
  const [query, search] = useState("");
  const [adding, edit] = useState(false);
  const [street, setStreet] = useState("");
  const [area, setArea] = useState("");
  const [error, warn] = useState(false);
  function choose(a: Address) {
    const existing = m.selectAddress(a);
    onNotice?.(
      existing
        ? "Selected for checkout."
        : "Address saved and selected for checkout.",
    );
    search("");
    edit(false);
    warn(false);
    setStreet("");
    setArea("");
  }
  if (adding)
    return (
      <View style={s.pad}>
        <Title>Add address</Title>
        <Copy small>
          Use a fictional Lagos address. It’s saved only for this preview
          session.
        </Copy>
        <Input label="House number and street" value={street} set={setStreet} />
        <Input label="Area in Lagos" value={area} set={setArea} />
        {error && !makeAddress(street, area) && (
          <Text accessibilityRole="alert" style={[ui.body, { color: c.error }]}>
            Enter a street address and an area in Lagos.
          </Text>
        )}
        <Button
          label="Save and use address"
          onPress={() => {
            const next = makeAddress(street, area);
            if (next) choose(next);
            else warn(true);
          }}
        />
        <Action
          label="Cancel"
          onPress={() => {
            edit(false);
            warn(false);
          }}
        />
      </View>
    );
  const searching = !!query.trim();
  const results = findAddresses(m.savedAddresses, query, book);
  return (
    <View style={s.pad}>
      {book ? (
        <Copy>
          Choose a delivery address for checkout. Saved addresses last for this
          preview session.
        </Copy>
      ) : (
        <Title>Where should it go?</Title>
      )}
      <SearchField
        label={book ? "Search saved addresses" : "Search by street or area"}
        value={query}
        onChangeText={search}
      />
      <View
        style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}
      >
        <Text style={ui.label}>
          {searching ? "Results" : "Saved addresses"}
        </Text>
        <Action
          icon="plus"
          label="Add address"
          onPress={() => {
            setStreet(query.trim());
            setArea("");
            edit(true);
          }}
        >
          <Text style={[ui.label, { color: c.plum }]}>Add address</Text>
        </Action>
      </View>
      {searching && !book && (
        <Copy small>
          Searching saved addresses and sample locations in Lagos.
        </Copy>
      )}
      {!results.length && (
        <Copy>No matches. Try another area or add the address above.</Copy>
      )}
      {results.map((a) => {
        const selected = m.address === a;
        const label = addressLabel(a);
        return (
          <Action
            key={label}
            label={label}
            selected={selected}
            onPress={() => choose(a)}
            style={{
              padding: 14,
              borderRadius: 16,
              borderWidth: 1,
              backgroundColor: selected ? c.ivory : c.surface,
              borderColor: selected ? c.terracotta : c.line,
            }}
          >
            <View style={s.fill}>
              <Text style={ui.label}>{a.street}</Text>
              <Copy small>{a.area}, Lagos</Copy>
              {selected && book && (
                <Text
                  style={[
                    s.small,
                    { color: c.plum, fontWeight: "700", marginTop: 5 },
                  ]}
                >
                  Selected for checkout
                </Text>
              )}
            </View>
            {selected && <Icon name="check" />}
          </Action>
        );
      })}
      {!searching && children}
    </View>
  );
}
