import { expect, it } from "vitest";
import {
  startBoard,
  update,
  job,
  filters,
  type Board,
  type Operation,
} from "./logistics";
function change(b: Board, id: string, op: Operation, rider = "", due = "") {
  const result = update(
    b,
    "Super admin",
    id,
    op,
    "Sample evidence checked",
    rider,
    due,
  );
  if ("error" in result) throw Error(result.error);
  expect(result.entry).toMatchObject({
    id,
    decision: op,
    role: "Super admin",
    reason: "Sample evidence checked",
  });
  return result.board;
}
it("restricts operations to super admins with reasons", () => {
  for (const role of ["Reviewer", "View only"] as const) {
    expect(
      update(
        startBoard,
        role,
        "PP-1046",
        "Assign rider",
        "Test assignment",
        "TA",
      ),
    ).toHaveProperty("error");
    expect(
      update(startBoard, role, "TA", "Pause rider", "Off duty"),
    ).toHaveProperty("error");
  }
  expect(
    update(startBoard, "Super admin", "NN-2071", "Resolve dispute", " "),
  ).toHaveProperty("error");
});
it("blocks busy, paused and cross-store riders and protects parcels after pickup", () => {
  const b = change(startBoard, "TA", "Pause rider");
  for (const rider of ["TA", "KB", "EO", "JO", "unknown"])
    expect(
      update(
        b,
        "Super admin",
        "PP-1046",
        "Assign rider",
        "Test selection",
        rider,
      ),
    ).toHaveProperty("error");
  expect(
    update(b, "Super admin", "KB", "Pause rider", "Test availability"),
  ).toHaveProperty("error");
  expect(
    update(
      b,
      "Super admin",
      "PP-1044",
      "Reassign rider",
      "Test reassignment",
      "AS",
    ),
  ).toHaveProperty("error");
  const assigned = change(
    change(b, "TA", "Resume rider"),
    "PP-1046",
    "Assign rider",
    "TA",
  );
  expect(job(assigned, "TA")?.id).toBe("PP-1046");
  const moved = change(assigned, "PP-1046", "Reassign rider", "AS");
  expect(job(moved, "TA")).toBeUndefined();
  expect(job(moved, "AS")?.id).toBe("PP-1046");
});
it("preserves delays while settling disputes and validates retry deadlines", () => {
  const b = change(
    change(startBoard, "PP-1044", "Report dispute"),
    "PP-1044",
    "Resolve dispute",
  );
  expect(job(b, "KB")?.issue).toBe("Delayed");
  expect(
    update(
      b,
      "Super admin",
      "NN-2073",
      "Schedule retry",
      "New deadline",
      "",
      "11:30",
    ),
  ).toHaveProperty("error");
  const retried = change(b, "NN-2073", "Schedule retry", "", "15:00");
  expect(retried.parcels.find((p) => p.id === "NN-2073")).toMatchObject({
    stage: "Packed",
    due: "15:00",
    rider: "",
  });
  const cleared = change(
    change(retried, "PP-1044", "Clear delay", "", "14:00"),
    "NN-2071",
    "Resolve dispute",
  );
  expect(cleared.parcels.filter(filters["Needs attention"])).toHaveLength(0);
  expect(startBoard.parcels.filter(filters["Needs attention"])).toHaveLength(3);
});
