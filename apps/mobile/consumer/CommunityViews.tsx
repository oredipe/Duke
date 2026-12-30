import { useState } from "react";
import { Image, Text, View } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import { Action, Copy, Input, pictures, s, SearchField } from "./Kit";
import {
  directory,
  searchGroups,
  suggestionError,
  type GroupName,
  type Suggestion,
} from "./communities";

type Group = (typeof directory)[number];
export function BrowseGroups({
  joined,
  query,
  search,
  choose,
  suggest,
  ideas,
}: {
  joined: GroupName[];
  query: string;
  search: (q: string) => void;
  choose: (g: Group) => void;
  suggest: () => void;
  ideas: Suggestion[];
}) {
  const groups = searchGroups(query, joined);
  return (
    <View style={s.pad}>
      <SearchField
        label="Search communities"
        value={query}
        onChangeText={search}
      />
      <Copy small>
        Public communities managed by Pendoya. Join to start a discussion.
      </Copy>
      {groups.map((group) => (
        <Action
          key={group.name}
          label={group.name + (joined.includes(group.name) ? ", joined" : "")}
          onPress={() => choose(group)}
          style={[s.line, { paddingBottom: 16, gap: 14 }]}
        >
          <Image
            source={pictures[group.photo]}
            style={{ width: 64, height: 72, borderRadius: 16 }}
          />
          <View style={s.fill}>
            <Text style={[ui.label, { color: c.plum }]}>{group.name}</Text>
            <Copy small>{group.description}</Copy>
            {joined.includes(group.name) && (
              <Text style={[ui.label, { color: c.terracotta }]}>Joined</Text>
            )}
          </View>
          <Icon name="next" color={c.plum} />
        </Action>
      ))}
      {!groups.length && (
        <>
          <Text style={ui.heading}>No matching communities</Text>
          <Action label="Clear search" onPress={() => search("")} />
        </>
      )}
      <Button secondary label="Suggest a community" onPress={suggest} />
      {ideas.length > 0 && (
        <View style={s.stack}>
          <Text style={ui.label}>Your suggestions · preview only</Text>
          {ideas.map((i) => (
            <Copy key={i.name}>{i.name}</Copy>
          ))}
          <Copy small>
            Saved for this session only. Nothing was sent or published.
          </Copy>
        </View>
      )}
    </View>
  );
}
export function GroupHeader({
  group,
  joined,
  toggle,
  create,
}: {
  group: Group;
  joined: boolean;
  toggle: () => void;
  create: () => void;
}) {
  const [confirm, ask] = useState(false);
  return (
    <View style={[s.pad, s.line]}>
      <View style={s.row}>
        <Image
          source={pictures[group.photo]}
          style={{ width: 76, height: 76, borderRadius: 20 }}
        />
        <View style={s.fill}>
          <Copy small>Public · Managed by Pendoya</Copy>
          <Text accessibilityRole="header" style={ui.heading}>
            {group.name}
          </Text>
        </View>
      </View>
      <Copy>{group.description}</Copy>
      <View
        style={{
          backgroundColor: c.ivory,
          padding: 14,
          borderRadius: 14,
          gap: 4,
        }}
      >
        <Text style={ui.label}>Community rules</Text>
        <Copy small>
          Be kind. {group.rule} Leave diagnosis and treatment to vets.
        </Copy>
      </View>
      {confirm ? (
        <>
          <Text style={ui.label}>
            Leave this community? Your public posts will stay visible.
          </Text>
          <Button
            secondary
            label="Leave community"
            onPress={() => {
              ask(false);
              toggle();
            }}
          />
          <Action label="Stay" onPress={() => ask(false)} />
        </>
      ) : joined ? (
        <>
          <Button label="Start a discussion" onPress={create} />
          <Action label="Joined · Leave community" onPress={() => ask(true)} />
        </>
      ) : (
        <Button label="Join community" onPress={toggle} />
      )}
      <Text accessibilityRole="header" style={ui.heading}>
        Discussions
      </Text>
    </View>
  );
}
export function SuggestGroup({
  ideas,
  save,
}: {
  ideas: Suggestion[];
  save: (idea: Suggestion) => void;
}) {
  const [name, setName] = useState(""),
    [reason, setReason] = useState(""),
    [attempted, attempt] = useState(false);
  const error = suggestionError({ name, reason }, ideas);
  return (
    <View style={s.pad}>
      <Copy>What would you like to talk about with other pet lovers?</Copy>
      <Input label="Community name" value={name} set={setName} />
      <Input
        label="Who is it for and why?"
        lines={4}
        value={reason}
        set={setReason}
      />
      <Copy small>
        Preview only. Suggestions stay in this session. Only Pendoya can open
        new communities.
      </Copy>
      {attempted && error && (
        <Text accessibilityRole="alert" style={[ui.body, { color: c.error }]}>
          {error}
        </Text>
      )}
      <Button
        label="Save suggestion"
        onPress={() =>
          error
            ? attempt(true)
            : save({ name: name.trim(), reason: reason.trim() })
        }
      />
    </View>
  );
}
