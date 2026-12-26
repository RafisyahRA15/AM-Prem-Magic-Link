import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { Script } from "node:vm";
import { setBlueTheme } from "../theme/theme.js";

const require = createRequire(import.meta.url);
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const tokens = JSON.parse(await read("theme/tokens.json"));

test("generated server palette matches the source", () => {
  assert.deepEqual(require("../integrations/server/theme-data.cjs"), tokens);
});
test("CSS contains both palettes", async () => {
  const css = await read("theme/theme.css");
  for (const palette of [tokens.dark, tokens.light]) {
    for (const color of Object.values(palette)) assert.ok(css.includes(color), color);
  }
});
test("mode selection validates input", () => {
  const element = { dataset: {} };
  assert.equal(setBlueTheme(element, "light"), "light");
  assert.equal(element.dataset.blueTheme, "light");
  assert.equal(setBlueTheme(element, "dark"), "dark");
  assert.throws(() => setBlueTheme(element, "unknown"), RangeError);
});
test("existing inline scripts compile", async () => {
  const html = await read("index.html");
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (match[1].trim()) new Script(match[1]);
  }
  assert.ok(html.includes("./theme/theme.css"));
});
