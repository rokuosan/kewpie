import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

import { setImmediate } from "node:timers/promises";

async function visit(path: string, settings: { rules?: string } = {}) {
  const location = new URL(path, "https://example.org");
  const state = { page: 1 };
  const replacements: string[] = [];
  const history = {
    state,
    replaceState(nextState: unknown, _title: string, url: string) {
      assert.equal(nextState, state);
      replacements.push(new URL(url, location).href);
    },
  };
  const local = { get: async (defaults: { rules: string }) => ({ ...defaults, ...settings }) };
  const context = { chrome: { storage: { local } }, location, history, URL, URLSearchParams };
  const read = (file: string) =>
    readFileSync(new URL(`../extension/${file}`, import.meta.url), "utf8");
  const [script] = JSON.parse(read("manifest.json")).content_scripts;
  runInNewContext(script.js.map(read).join("\n"), context);
  // The bundled content script starts asynchronously and has no return value.
  await setImmediate();
  return replacements;
}

test("remove repeated UTM keys without re-encoding other fields or the fragment", async () => {
  assert.deepEqual(
    await visit("/?q=a%20b~&utm_source=x&flag&utm_source&%75tm_medium=y&q=utm_#?utm_id=z"),
    ["https://example.org/?q=a%20b~&flag&q=utm_#?utm_id=z"],
  );
});

test("match decoded names with custom expressions and drop the empty query", async () => {
  assert.deepEqual(await visit("/p?ad+id=1&ref2=a#here", { rules: "^ad id$\n\n^ref\\d$" }), [
    "https://example.org/p#here",
  ]);
});

test("leave history untouched if no name matches or rules are disabled", async () => {
  assert.deepEqual(await visit("/?x=utm_source#utm_source"), []);
  assert.deepEqual(await visit("/?utm_source=x", { rules: "  \n" }), []);
});
