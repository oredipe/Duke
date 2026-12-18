import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Image, Text, View, StyleSheet } from "react-native";
import { colors as c, type IconName } from "@duke/design";
import { Button, Icon, ui } from "../ui/Grove";
import {
  Action,
  Avatar,
  Copy,
  Picker,
  Title,
  Toggle,
  pictures,
  s,
} from "./Kit";
import type { Pet, Photo } from "./model";
import {
  areas,
  finishScan,
  gate,
  forPet,
  setShared,
  type Report,
  type Outcome,
  type Request,
  type Safety,
  type Quality,
} from "./screening";

export type Start = "Select pet" | "Scan history" | "Emergency";
type Step =
  | Start
  | "Body area"
  | "Safety check"
  | "Photo"
  | "Review"
  | "Processing"
  | "Timeout"
  | "Report"
  | "Share"
  | "Delete"
  | "Find a vet";
const steps: Step[] = [
  "Select pet",
  "Body area",
  "Safety check",
  "Photo",
  "Review",
];
const outcomes: Outcome[] = [
  "Contact a vet",
  "Unable to assess",
  "Monitor with guidance",
  "Urgent care",
];
const disclaimer =
  "AI-assisted screening cannot diagnose your pet. A veterinarian can assess them in person.";
function Row({
  icon,
  label,
  hint,
  press,
  photo,
}: {
  icon: IconName;
  label: string;
  hint?: string;
  press: () => void;
  photo?: Photo;
}) {
  return (
    <Action
      label={label}
      onPress={press}
      style={[s.line, { paddingVertical: 12, gap: 12 }]}
    >
      {photo ? (
        <Avatar photo={photo} name={label} size={48} />
      ) : (
        <View
          style={[
            s.center,
            {
              height: 44,
              width: 44,
              borderRadius: 16,
              backgroundColor: c.subtle,
            },
          ]}
        >
          <Icon name={icon} />
        </View>
      )}
      <View style={[s.fill, { gap: 3 }]}>
        <Text style={ui.label}>{label}</Text>
        {hint && <Copy small>{hint}</Copy>}
      </View>
      <Icon name="next" width={18} />
    </Action>
  );
}
export function EmergencyLink({ press }: { press: () => void }) {
  return (
    <Action label="Emergency help" icon="alert" danger onPress={press}>
      <Text style={[ui.label, { color: c.urgent }]}>Emergency help</Text>
    </Action>
  );
}
function Frame({
  photo,
  blur = false,
  home = false,
}: {
  photo: Photo;
  blur?: boolean;
  home?: boolean;
}) {
  return (
    <View
      style={{
        height: home ? 216 : 226,
        borderRadius: 24,
        overflow: "hidden",
        backgroundColor: c.subtle,
      }}
    >
      <View style={{ width: "100%", aspectRatio: 1, minHeight: "100%" }}>
        <Image
          accessible
          accessibilityLabel={
            home
              ? "Kitten resting on a sofa"
              : blur
                ? "Blurry sample"
                : "Sample pet photo"
          }
          source={pictures[photo]}
          blurRadius={blur ? 14 : 0}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View style={[StyleSheet.absoluteFill, s.center]} pointerEvents="none">
        <View style={{ width: 144, height: 144 }}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                width: 28,
                height: 28,
                borderColor: c.ivory,
                borderTopWidth: 3,
                borderLeftWidth: 3,
                borderTopLeftRadius: 14,
                top: i < 2 ? 0 : 116,
                left: i === 1 || i === 2 ? 116 : 0,
                transform: [{ rotate: i * 90 + "deg" }],
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
export function ScanHome({
  start,
  count,
}: {
  start: (step: Start) => void;
  count: number;
}) {
  return (
    <View style={[s.pad, { gap: 12, paddingTop: 12 }]}>
      <Frame photo="sofa" home />
      <Text style={ui.heading}>What’s worrying you?</Text>
      <Copy>
        Check a visible concern with a photo and get guidance on what to do
        next.
      </Copy>
      <Button label="Start a scan" onPress={() => start("Select pet")} />
      <View
        style={[
          s.row,
          { backgroundColor: c.ivory, borderRadius: 16, padding: 14 },
        ]}
      >
        <Icon name="info" />
        <Text style={[s.small, s.fill]}>
          Sample results only. No photo leaves this preview. {disclaimer}
        </Text>
      </View>
      <Row
        icon="lock"
        label="Scan history"
        hint={
          count
            ? count + " private report" + (count === 1 ? "" : "s")
            : "No scans yet"
        }
        press={() => start("Scan history")}
      />
    </View>
  );
}
const time = (r: Report) =>
  new Date(r.created).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
function Urgent() {
  return (
    <View
      accessibilityRole="alert"
      style={[
        ui.card,
        { backgroundColor: c.errorBg, borderColor: c.error, gap: 12 },
      ]}
    >
      <Icon name="alert" color={c.urgent} width={36} />
      <Text style={[ui.title, { color: c.urgent }]}>
        Get urgent veterinary care now
      </Text>
      <Copy>
        Contact the nearest emergency veterinary clinic and seek in-person care
        immediately. Don’t wait for a scan or an online appointment.
      </Copy>
      <Text style={[ui.label, { color: c.urgent }]}>
        This preview cannot call a clinic or arrange care.
      </Text>
    </View>
  );
}
function Result({ report }: { report: Report }) {
  const uncertain = report.outcome === "Unable to assess";
  return (
    <>
      {report.outcome === "Urgent care" ? (
        <Urgent />
      ) : (
        <View
          style={[ui.card, { backgroundColor: c.warningBg, borderWidth: 0 }]}
        >
          <Text style={[ui.heading, { color: c.warning }]}>
            {report.outcome}
          </Text>
          <Copy>
            {report.outcome === "Monitor with guidance"
              ? "Ask your vet what to watch for and when to follow up. A photo alone cannot rule out a problem."
              : "Contact a veterinarian to discuss this concern and arrange an examination."}
          </Copy>
        </View>
      )}
      <Text style={ui.heading}>What we noticed</Text>
      <Copy>
        {uncertain
          ? "The area is too difficult to assess from this photo."
          : "In this fictional example, the selected area appears different in colour from its surroundings."}
      </Copy>
      {!uncertain && (
        <>
          <Text style={ui.heading}>Possible explanations</Text>
          <Copy>
            Lighting or a change in the area could affect its appearance. A
            photo cannot establish the cause.
          </Copy>
        </>
      )}
      <Copy small>{disclaimer}</Copy>
    </>
  );
}
export function ScanFlow({
  findClinic,
  start,
  pets,
  addPet,
  reports,
  save,
  exit,
  scrollTop,
  reduce,
}: {
  findClinic: () => void;
  start: Start;
  pets: Pet[];
  addPet: () => void;
  reports: Report[];
  save: (r: Report[]) => void;
  exit: () => void;
  scrollTop: () => void;
  reduce: boolean;
}) {
  const [step, setStep] = useState<Step>(start),
    [request, set] = useState<Request>({
      petId: pets[0]?.id ?? 0,
      area: "Skin & coat",
      photo: "jump",
      consent: false,
    }),
    [gallery, showGallery] = useState(false),
    [permission, deny] = useState(false),
    [timeout, fail] = useState(false),
    [options, expand] = useState(false),
    [outcome, pick] = useState<Outcome>("Contact a vet"),
    [id, identify] = useState(0),
    [shareOK, consent] = useState(false);
  const pet = pets.find((p) => p.id === request.petId);
  const history = forPet(reports, pets, request.petId);
  const report = history.find((r) => r.id === id);
  const stage = steps.indexOf(step);
  function go(next: Step) {
    scrollTop();
    setStep(next);
  }
  function choosePet(p: Pet) {
    fail(false);
    expand(false);
    pick("Contact a vet");
    deny(false);
    showGallery(false);
    set({
      ...request,
      petId: p.id,
      photo: p.photo ?? (p.species.toLowerCase() === "cat" ? "sofa" : "jump"),
      consent: false,
      safety: undefined,
      quality: undefined,
    });
    if (step !== "Scan history") go("Body area");
  }
  function safety(answer: Safety) {
    const next = {
      ...request,
      safety: answer,
      consent: false,
      quality: undefined,
    };
    set(next);
    go(gate(next, pets) === "urgent" ? "Emergency" : "Photo");
  }
  function photo(quality: Quality, sample = request.photo) {
    set({ ...request, photo: sample, quality, consent: false });
    showGallery(false);
    deny(false);
    go("Review");
  }
  function retake() {
    set({ ...request, quality: undefined, consent: false });
    go("Photo");
  }
  function back() {
    if (step === "Report") go("Scan history");
    else if (step === "Find a vet" || step === "Delete" || step === "Share")
      go("Report");
    else if (step === "Review") retake();
    else if (stage > 0) go(steps[stage - 1]!);
    else exit();
  }
  useEffect(() => {
    if (step !== "Processing") return;
    const timer = setTimeout(() => {
      if (timeout) {
        setStep("Timeout");
        return;
      }
      const next = finishScan(request, pets, reports, id, outcome);
      if (!next.some((r) => r.id === id)) {
        setStep("Select pet");
        return;
      }
      save(next);
      setStep("Report");
    }, 1400);
    return () => clearTimeout(timer);
  }, [step, request, pets, id, outcome, reports, save, timeout]);
  function petRows() {
    return pets.map((p) => (
      <Row
        key={p.id}
        label={p.name}
        hint={p.species}
        icon="heart"
        photo={p.photo}
        press={() => choosePet(p)}
      />
    ));
  }
  function body(): ReactNode {
    switch (step) {
      case "Select pet":
        return (
          <>
            <Title>Who needs a scan?</Title>
            <Copy>
              Choose a pet. Reports stay separate from their public profile.
            </Copy>
            {!pets.length && (
              <Copy small>Add a pet first to keep your scans together.</Copy>
            )}
            {petRows()}
            <Button label="Add a pet" secondary onPress={addPet} />
          </>
        );
      case "Body area":
        return (
          <>
            <Title>What area concerns you?</Title>
            <Copy>Choose one visible area on {pet?.name}.</Copy>
            <View style={ui.row}>
              {areas.map((area) => (
                <Action
                  key={area}
                  label={area}
                  onPress={() => {
                    set({
                      ...request,
                      area,
                      safety: undefined,
                      consent: false,
                      quality: undefined,
                    });
                    go("Safety check");
                  }}
                  style={{
                    width: "48%",
                    minHeight: 78,
                    borderRadius: 18,
                    backgroundColor: c.subtle,
                  }}
                />
              ))}
            </View>
          </>
        );
      case "Safety check":
        return (
          <>
            <Title>First, a safety check</Title>
            <Copy>
              Is {pet?.name} showing any of these signs, or could this be an
              emergency?
            </Copy>
            <View
              style={[ui.card, { backgroundColor: c.errorBg, borderWidth: 0 }]}
            >
              {[
                "Difficulty breathing",
                "Collapse",
                "Severe bleeding",
                "Suspected poisoning",
              ].map((t) => (
                <View style={s.row} key={t}>
                  <Icon name="alert" color={c.urgent} width={18} />
                  <Text style={[ui.label, s.fill]}>{t}</Text>
                </View>
              ))}
            </View>
            <Button
              label="Yes, get urgent guidance"
              onPress={() => safety("yes")}
            />
            <Button
              label="I’m not sure"
              secondary
              onPress={() => safety("unsure")}
            />
            <Button
              secondary
              label="None of these"
              onPress={() => safety("none")}
            />
          </>
        );
      case "Emergency":
        return (
          <>
            <Urgent />
            <Action label="Exit preview scenario" onPress={exit} />
          </>
        );
      case "Photo":
        return (
          <>
            <Title>Get a clear photo</Title>
            <Copy>
              Use good light and keep the {request.area.toLowerCase()} in focus.
              Don’t restrain or distress your pet.
            </Copy>
            <Frame photo={request.photo} />
            <Copy small>
              Sample photos only. No camera or library access needed.
            </Copy>
            {permission ? (
              <Text
                accessibilityRole="alert"
                style={[ui.label, { color: c.error }]}
              >
                Camera access denied. Try the sample gallery.
              </Text>
            ) : (
              <Button
                label="Take sample photo"
                onPress={() => photo("clear")}
              />
            )}
            <Button
              secondary
              label="Choose from gallery"
              onPress={() => showGallery(!gallery)}
            />
            {gallery && (
              <Picker selected={[]} choose={(p) => photo("clear", p)} />
            )}
            <Text style={s.small}>Preview photo issues</Text>
            <View style={ui.row}>
              <Action
                label="Blurry"
                style={s.pill}
                onPress={() => photo("blurry")}
              />
              <Action
                label="Unsupported"
                style={s.pill}
                onPress={() => photo("unsupported")}
              />
              <Action
                label="Deny camera"
                style={s.pill}
                onPress={() => deny(true)}
              />
            </View>
          </>
        );
      case "Review":
        return (
          <>
            <Title>Review photo</Title>
            {request.quality !== "unsupported" && (
              <Frame
                photo={request.photo}
                blur={request.quality === "blurry"}
              />
            )}
            {request.quality === "clear" ? (
              <>
                <Copy small>
                  Fictional screening. The sample photo is a placeholder. No
                  data is uploaded.
                </Copy>
                <Toggle
                  label="I agree to photo processing for AI-assisted screening"
                  on={request.consent}
                  toggle={() => set({ ...request, consent: !request.consent })}
                />
                <Button
                  label="Start screening"
                  disabled={gate(request, pets) !== "ready"}
                  onPress={() => {
                    if (gate(request, pets) === "ready") {
                      identify(Date.now());
                      go("Processing");
                    }
                  }}
                />
                <Action label="Retake photo" onPress={retake} />
                <View
                  style={[
                    ui.card,
                    { backgroundColor: c.subtle, borderWidth: 0 },
                  ]}
                >
                  <Action
                    label="Preview scenarios"
                    onPress={() => expand(!options)}
                  >
                    <Text style={[ui.label, s.fill]}>Preview scenarios</Text>
                    <Icon name={options ? "close" : "plus"} />
                  </Action>
                  {options && (
                    <>
                      <Toggle
                        label="Simulate timeout"
                        on={timeout}
                        toggle={() => fail(!timeout)}
                      />
                      {outcomes.map((o) => (
                        <Button
                          key={o}
                          selected={o === outcome}
                          label={o}
                          onPress={() => pick(o)}
                        />
                      ))}
                    </>
                  )}
                </View>
              </>
            ) : (
              <>
                <Text
                  accessibilityRole="alert"
                  style={[ui.heading, { color: c.error }]}
                >
                  {request.quality === "blurry"
                    ? "This photo is blurry"
                    : "Unsupported photo format"}
                </Text>
                <Copy>
                  Choose a clearer sample photo from the gallery or retake it in
                  good light.
                </Copy>
                <Button label="Try another photo" onPress={retake} />
              </>
            )}
          </>
        );
      case "Processing":
        return (
          <View style={[s.center, { gap: 20, paddingVertical: 52 }]}>
            {reduce ? (
              <Icon name="scan" width={44} />
            ) : (
              <ActivityIndicator size="large" color={c.plum} />
            )}
            <Title>Reviewing your photo…</Title>
            <Copy small>Simulating a screening for {pet?.name}.</Copy>
            <Action label="Cancel screening" onPress={exit} />
          </View>
        );
      case "Timeout":
        return (
          <>
            <Title>Screening timed out</Title>
            <Copy>
              Your sample is still here. Try again or choose another photo.
            </Copy>
            <Button
              label="Retry screening"
              onPress={() => {
                fail(false);
                go("Processing");
              }}
            />
            <Action
              label="Change photo"
              onPress={() => {
                fail(false);
                retake();
              }}
            />
          </>
        );
      case "Scan history":
        return (
          <>
            <Title>Scan history</Title>
            <Copy small>
              Only you can see these reports in this session. Refreshing clears
              them.
            </Copy>
            <View style={ui.row}>
              {pets.map((p) => (
                <Button
                  label={p.name}
                  key={p.id}
                  selected={p.id === pet?.id}
                  onPress={() => choosePet(p)}
                />
              ))}
            </View>
            {history.length ? (
              history.map((r) => (
                <Row
                  key={r.id}
                  label={r.area}
                  photo={r.photo}
                  hint={time(r) + " · " + r.outcome}
                  icon="lock"
                  press={() => {
                    identify(r.id);
                    go("Report");
                  }}
                />
              ))
            ) : (
              <Text style={ui.heading}>No scans yet</Text>
            )}
            <Button label="Start a scan" onPress={() => go("Select pet")} />
          </>
        );
      case "Report":
        return (
          report && (
            <>
              <Title>Screening report</Title>
              <Copy small>
                Sample · {time(report)} ·{" "}
                {report.shared ? "Sharing simulated" : "Private"}
              </Copy>
              <Result report={report} />
              {report.outcome !== "Urgent care" && (
                <Button label="Find a vet" onPress={() => go("Find a vet")} />
              )}
              {report.shared ? (
                <Button
                  secondary
                  label="Revoke access"
                  onPress={() => save(setShared(reports, pets, id, false))}
                />
              ) : (
                <Button
                  secondary
                  label="Share with vet"
                  onPress={() => {
                    consent(false);
                    go("Share");
                  }}
                />
              )}
              <Button
                secondary
                label="View scan history"
                onPress={() => go("Scan history")}
              />
              <Action
                label="Delete report"
                danger
                onPress={() => go("Delete")}
              />
            </>
          )
        );
      case "Share":
        return (
          report && (
            <>
              <Title>Share one report</Title>
              <Copy>Dr Ada Bello · Fictional assigned veterinarian</Copy>
              <Copy>
                Includes {pet?.name}’s {report.area.toLowerCase()} photo and
                this report from {time(report)}. No other records are included.
              </Copy>
              <Copy small>
                This only previews permission. Nothing is sent. You can revoke
                access from the report.
              </Copy>
              <Toggle
                label="Allow this vet to view this report"
                on={shareOK}
                toggle={() => consent(!shareOK)}
              />
              <Button
                label="Simulate sharing"
                disabled={!shareOK}
                onPress={() => {
                  save(setShared(reports, pets, id, true, shareOK));
                  consent(false);
                  go("Report");
                }}
              />
            </>
          )
        );
      case "Delete":
        return (
          <>
            <Title>Delete this report?</Title>
            <Copy>
              This removes the sample report and its sharing permission from
              this session.
            </Copy>
            <Button
              label="Confirm deletion"
              onPress={() => {
                save(reports.filter((r) => r.id !== id));
                go("Scan history");
              }}
            />
            <Action label="Cancel" onPress={back} />
          </>
        );
      case "Find a vet":
        return (
          <>
            <Title>Find a vet</Title>
            <Copy>
              Contact your veterinary clinic for an examination. If you suspect
              an emergency, seek urgent in-person care now.
            </Copy>
            <Copy small>
              Your report stays private. Browsing sample clinics does not share
              it.
            </Copy>
            <Button label="Browse clinics" onPress={findClinic} />
            <Button secondary label="Return to report" onPress={back} />
          </>
        );
    }
  }
  const display =
    report && ["Report", "Share", "Delete", "Find a vet"].includes(step)
      ? report.area
      : stage > 1
        ? request.area
        : undefined;
  return (
    <>
      <View
        style={[s.row, s.line, { paddingHorizontal: 10, paddingVertical: 5 }]}
      >
        {step !== "Emergency" && step !== "Processing" && (
          <Action label="Back" icon="back" onPress={back} />
        )}
        <View style={s.fill}>
          <Text style={ui.label}>
            {step === "Emergency"
              ? "Urgent care"
              : stage >= 0
                ? "Step " + (stage + 1) + " of 5"
                : step}
          </Text>
          {display && (
            <Copy small>
              {pet?.name} · {display}
            </Copy>
          )}
        </View>
        <Action label="Close scan" icon="close" onPress={exit} />
      </View>
      {stage >= 0 && (
        <View style={{ height: 4, backgroundColor: c.subtle }}>
          <View
            style={{
              width: ((stage + 1) * 20 + "%") as `${number}%`,
              height: 4,
              backgroundColor: c.plum,
            }}
          />
        </View>
      )}
      <View style={s.pad}>
        {body()}
        {!["Emergency", "Report", "Delete", "Safety check"].includes(step) && (
          <EmergencyLink press={() => go("Emergency")} />
        )}
      </View>
    </>
  );
}
