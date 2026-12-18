import assert from "node:assert/strict";
const production = process.argv.includes("--production");
const origin =
  "http://127.0.0.1:" + (production ? "3100" : process.env.PORT || "3000");
async function read(path, status = 200) {
  const response = await fetch(origin + path, { redirect: "manual" });
  assert.equal(response.status, status, path);
  return response.text();
}
const home = await read("/");
assert.match(home, /Welcome to Pendoya/);
if (production) {
  assert.doesNotMatch(
    await read("/system", 404),
    /Grove design system|Save changes/,
  );
  assert.doesNotMatch(home, /View sample pet/);
  assert.doesNotMatch(await read("/brand", 404), /Try Grove|Brand studio/);
  assert.doesNotMatch(await read("/preview", 404), /Milo/);
} else {
  assert.match(home, /href="\/preview"/);
  assert.match(await read("/brand"), /Brand directions/);
  assert.match(await read("/system"), /Grove design system/);
  const preview = await read("/preview");
  assert.match(preview, /Milo/);
  assert.match(preview, /href="\/"/);
}
console.log("Web routes verified at " + origin);
