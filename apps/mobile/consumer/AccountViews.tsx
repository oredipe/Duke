import { useState } from "react";
import { View, Text } from "react-native";
import { Button, ui, Icon } from "../ui/Grove";
import { Action, Avatar, Copy, Input, s, Title, Toggle } from "./Kit";
import type { Pet } from "./model";
import {
  fields,
  canShare,
  type Grant,
  type RecordName,
  type Details,
} from "./identity";
import { colors as c } from "@duke/design";

export function DetailsForm({
  data,
  set,
}: {
  data: Details;
  set: (v: Details) => void;
}) {
  return (
    <View style={ui.card}>
      <View style={s.row}>
        <Icon name="lock" />
        <Text style={ui.heading}>Private details</Text>
      </View>
      <Copy small>Optional. These details stay off public profiles.</Copy>
      {["Sex", "Birthday", "Weight", ...fields].map((k) => (
        <View key={k}>
          <Input
            label={k === "Birthday" ? "Birth date (YYYY-MM-DD)" : k}
            value={data[k] ?? ""}
            set={(v) => set({ ...data, [k]: v })}
          />
          {k === "Weight" && (
            <View style={s.row}>
              {["kg", "lb"].map((unit) => (
                <Button
                  key={unit}
                  label={unit}
                  selected={(data.unit ?? "kg") === unit}
                  secondary={(data.unit ?? "kg") !== unit}
                  onPress={() => set({ ...data, unit })}
                />
              ))}
            </View>
          )}
        </View>
      ))}
    </View>
  );
}
export function Records({
  pet,
  data,
  grant,
  share,
  edit,
}: {
  pet: Pet;
  data: Details;
  grant?: Grant;
  share: (grant?: Grant) => void;
  edit: () => void;
}) {
  const [selected, pick] = useState<RecordName[]>([]),
    [days, duration] = useState(1),
    [stage, change] = useState("view"),
    [revoked, revoke] = useState(false);
  const available = fields.filter((k) => data[k]?.trim());
  const active = grant && grant.until > Date.now() ? grant : undefined;
  return (
    <View style={ui.card}>
      <View style={s.row}>
        <Avatar name={pet.name} photo={pet.photo} />
        <View style={s.fill}>
          <Text style={ui.heading}>{pet.name}</Text>
          <Copy small>{pet.species} · Private</Copy>
        </View>
        <Action label="Edit" onPress={edit} />
      </View>
      {stage === "view" ? (
        <>
          {data.Birthday && <Copy>Born {data.Birthday}</Copy>}
          {data.Weight && (
            <Copy>
              {data.Weight} {data.unit ?? "kg"}
            </Copy>
          )}
          {available.map((k) => (
            <View key={k}>
              <Text style={ui.label}>{k}</Text>
              <Copy>{data[k]}</Copy>
            </View>
          ))}
          {!available.length && (
            <Copy>No records yet. Edit your pet to add one.</Copy>
          )}
          {active ? (
            <View style={s.stack}>
              <Text style={ui.label}>Shared with Dr Ada · Grove Clinic</Text>
              <Copy>
                {active.records.join(", ")} · Until{" "}
                {new Date(active.until).toLocaleString()}
              </Copy>
              <Button
                secondary
                label="Revoke access"
                onPress={() => change("revoke")}
              />
            </View>
          ) : (
            <>
              {revoked && (
                <Text accessibilityLiveRegion="polite" style={ui.label}>
                  Access revoked.
                </Text>
              )}
              {pet.id !== 1 ? (
                <Copy small>No vet assigned. Sharing is unavailable.</Copy>
              ) : (
                available.length > 0 && (
                  <Button
                    label="Share with vet"
                    onPress={() => {
                      pick([]);
                      change("choose");
                    }}
                  />
                )
              )}
            </>
          )}
        </>
      ) : (
        <>
          <Text style={ui.heading}>
            {stage === "revoke"
              ? "Revoke access?"
              : stage === "review"
                ? "Review access"
                : "Choose records"}
          </Text>
          <Copy>Dr Ada · Grove Clinic · Sample assignment</Copy>
          {stage === "choose" ? (
            <>
              {available.map((k) => (
                <Toggle
                  key={k}
                  label={k}
                  on={selected.includes(k)}
                  toggle={() =>
                    pick(
                      selected.includes(k)
                        ? selected.filter((x) => x !== k)
                        : [...selected, k],
                    )
                  }
                />
              ))}
              <Text style={ui.label}>Share for</Text>
              <View style={ui.row}>
                {[1, 7].map((d) => (
                  <Button
                    key={d}
                    label={d === 1 ? "24 hours" : "7 days"}
                    selected={d === days}
                    secondary={d !== days}
                    onPress={() => duration(d)}
                  />
                ))}
              </View>
              <Button
                label="Review access"
                disabled={!canShare(pet.id, selected, data)}
                onPress={() => change("review")}
              />
            </>
          ) : stage === "review" ? (
            <>
              <Copy>
                Read-only access to {selected.join(", ")} for{" "}
                {days === 1 ? "24 hours" : "7 days"}. You can revoke access at
                any time.
              </Copy>
              <Button
                label="Confirm sharing"
                onPress={() => {
                  share({
                    records: selected,
                    until: Date.now() + days * 86400000,
                  });
                  revoke(false);
                  change("view");
                }}
              />
            </>
          ) : (
            <>
              <Copy>
                Future access will stop. Previously saved copies cannot be
                recalled.
              </Copy>
              <Button
                label="Confirm revocation"
                onPress={() => {
                  share();
                  revoke(true);
                  change("view");
                }}
              />
            </>
          )}
          <Action label="Cancel" onPress={() => change("view")} />
        </>
      )}
    </View>
  );
}

export function Verification({
  deletion,
  lock,
  done,
  back,
}: {
  deletion: boolean;
  lock: () => void;
  done: () => void;
  back: () => void;
}) {
  const [code, set] = useState(""),
    [error, fail] = useState(false),
    [state, next] = useState(deletion ? "confirm" : "choose");
  if (state === "receipt")
    return (
      <View style={s.pad}>
        <Title>Request received</Title>
        <Copy>
          Sample reference PD-104. Access is locked in this simulation. No
          account data was deleted.
        </Copy>
        <Button label="End preview" onPress={done} />
      </View>
    );
  if (state === "denied" || state === "clinic")
    return (
      <View style={s.pad}>
        <Title>{state === "clinic" ? "Grove Clinic" : "Access denied"}</Title>
        <Copy>
          {state === "clinic"
            ? "Clinic manager · Sample workspace. You can manage appointments here. Patient notes are restricted."
            : "You don’t have access to Lake Clinic."}
        </Copy>
        <Button label="Back to personal account" onPress={back} />
        <Action label="Log out" onPress={done} />
      </View>
    );
  if (state === "choose")
    return (
      <View style={s.pad}>
        <Title>Switch workspace</Title>
        <Copy>Sample memberships for this preview.</Copy>
        <Button secondary label="Personal · Current" onPress={back} />
        <Button label="Grove Clinic · Manager" onPress={() => next("verify")} />
        <Action label="Try restricted clinic" onPress={() => next("denied")} />
      </View>
    );
  return (
    <View style={s.pad}>
      <Title>
        {deletion ? "Request account deletion?" : "Verify your identity"}
      </Title>
      <Copy>
        {deletion
          ? "You’ll lose access on all devices. Some records may be kept where legally required. This example sends no request."
          : "Use your authenticator to continue to Grove Clinic."}
      </Copy>
      <Copy small>Preview code · 123456</Copy>
      <Input label="Verification code" value={code} set={set} />
      {error && (
        <Text accessibilityRole="alert" style={[ui.label, { color: c.error }]}>
          Check the six-digit code and try again.
        </Text>
      )}
      <Button
        label={deletion ? "Confirm deletion request" : "Verify and continue"}
        onPress={() => {
          if (code !== "123456") return fail(true);
          if (deletion) lock();
          next(deletion ? "receipt" : "clinic");
        }}
      />
      <Action label="Cancel" onPress={back} />
    </View>
  );
}
