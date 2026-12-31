import { useState } from "react";
import { View, Text } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import { Action, Copy, Input, s } from "./Kit";
import { reasons, type Reason, type Flag } from "./reporting";
export function ReportForm({
  kind,
  author,
  excerpt,
  reported,
  submit,
  history,
}: {
  kind: string;
  author: string;
  excerpt: string;
  reported: boolean;
  submit: (reason: Reason) => void;
  history: () => void;
}) {
  const [choice, select] = useState<Reason>();
  return (
    <View style={s.pad}>
      <View
        style={{
          backgroundColor: c.ivory,
          padding: 16,
          borderRadius: 16,
          gap: 6,
        }}
      >
        <Text style={ui.label}>
          {kind} by {author}
        </Text>
        <Text style={s.small} numberOfLines={3}>
          {excerpt || "Photo post"}
        </Text>
      </View>
      {reported ? (
        <>
          <Text accessibilityRole="header" style={ui.heading}>
            Report saved
          </Text>
          <Copy>
            This item is already in your sample reports. Nothing was sent.
          </Copy>
          <Button label="View community reports" onPress={history} />
        </>
      ) : (
        <>
          <Text accessibilityRole="header" style={ui.heading}>
            What’s wrong?
          </Text>
          <View>
            {reasons.map((r) => (
              <Action
                key={r}
                label={r}
                selected={choice === r}
                onPress={() => select(r)}
                style={[
                  s.line,
                  {
                    paddingHorizontal: 10,
                    backgroundColor: r === choice ? c.lilac : c.surface,
                  },
                ]}
              >
                <Text style={[ui.label, s.fill]}>{r}</Text>
                {choice === r && <Icon name="check" color={c.plum} />}
              </Action>
            ))}
          </View>
          <Copy small>
            Preview only. This report stays in your session. It won’t remove
            content or alert a moderator.
          </Copy>
          <Button
            label="Save report"
            disabled={!choice}
            onPress={() => choice && submit(choice)}
          />
        </>
      )}
    </View>
  );
}
export function CommunityReports({
  flags,
  appealed,
  appeal,
}: {
  flags: Flag[];
  appealed: boolean;
  appeal: () => void;
}) {
  const [writing, write] = useState(false),
    [reason, set] = useState("");
  return (
    <View style={s.pad}>
      <Copy small>
        Sample activity only. Reports and appeals disappear when you restart. No
        information is sent.
      </Copy>
      <Text accessibilityRole="header" style={ui.heading}>
        Your reports
      </Text>
      {!flags.length && (
        <Copy>
          Use the menu on a post or Report on a reply to flag a concern.
        </Copy>
      )}
      {flags.map((f) => (
        <View
          key={f.postId + "-" + f.replyId}
          style={[s.line, { paddingBottom: 12 }]}
        >
          <Text style={ui.label}>{f.reason}</Text>
          <Copy small>
            {f.replyId === undefined ? "Post" : "Reply"} · Saved in preview
          </Copy>
        </View>
      ))}
      <Text accessibilityRole="header" style={ui.heading}>
        Decisions on your posts
      </Text>
      <View
        style={[
          s.stack,
          { padding: 16, borderRadius: 16, backgroundColor: c.ivory },
        ]}
      >
        <Text style={ui.label}>Sample removal · Cat life</Text>
        <Copy>
          A post about a lost cat was removed as spam because the same notice
          appeared several times.
        </Copy>
        {appealed ? (
          <Text accessibilityRole="alert" style={ui.label}>
            Appeal saved in this preview
          </Text>
        ) : writing ? (
          <>
            <Input
              lines={3}
              label="Why should we reconsider?"
              value={reason}
              set={set}
            />
            <Copy small>Use 10–500 characters. Omit personal details.</Copy>
            <Button
              label="Save appeal"
              disabled={reason.trim().length < 10 || reason.length > 500}
              onPress={appeal}
            />
            <Action label="Cancel" onPress={() => write(false)} />
          </>
        ) : (
          <Button
            secondary
            label="Appeal decision"
            onPress={() => write(true)}
          />
        )}
      </View>
    </View>
  );
}
