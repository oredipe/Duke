// Only prepare a dashboard transaction for the reviewed development project.
import { readFileSync } from "node:fs";
const [target, mode] = process.argv.slice(2);
if (
  target !== "https://supabase.com/dashboard/project/zqgihlevwthjjyykpkbh" ||
  !["check", "apply", "test"].includes(mode)
) {
  throw Error("Refused unknown environment or mode");
}
const read = (file) =>
  readFileSync(new URL("../supabase/" + file, import.meta.url), "utf8");
const setup = read("migrations/20261220000100_identity.sql");
const tests = read("tests/identity.sql");
if (!tests.startsWith("begin;\n") || !tests.endsWith("rollback;\n")) {
  throw Error("Expected a rollback-only test transaction");
}
console.log("begin;");
if (mode !== "test") {
  console.log(
    "do $$begin if exists(select from pg_tables where schemaname='public') or exists(select from auth.users) or exists(select from storage.buckets) then raise exception 'Expected empty project'; end if; end$$;",
  );
  console.log(setup);
}
if (mode !== "apply") console.log(tests.slice(7, -10));
console.log(mode === "apply" ? "commit;" : "rollback;");
console.log("select 'M1.2 " + mode + " passed' as result;");
