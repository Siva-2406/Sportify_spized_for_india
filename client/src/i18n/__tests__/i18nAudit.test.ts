import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const LOCALES_DIR = path.resolve(process.cwd(), "src/i18n/locales");
const LANGUAGES = ["en", "ta", "hi", "bn", "mr", "te"];

function flattenKeys(obj, prefix = "") {
  const out = {};
  for (const [key, val] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(out, flattenKeys(val, nextKey));
    } else {
      out[nextKey] = val;
    }
  }
  return out;
}

test("all 6 language JSON files exist and match English key completeness", () => {
  const enRaw = JSON.parse(
    fs.readFileSync(path.join(LOCALES_DIR, "en/translation.json"), "utf8")
  );
  const enFlat = flattenKeys(enRaw);
  const enKeys = Object.keys(enFlat);

  assert.ok(enKeys.length > 100, "English dictionary should contain full UI translations");

  for (const lang of LANGUAGES) {
    const filePath = path.join(LOCALES_DIR, lang, "translation.json");
    assert.equal(fs.existsSync(filePath), true, `Missing translation file for ${lang}`);
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const flat = flattenKeys(parsed);

    for (const key of enKeys) {
      assert.equal(
        typeof flat[key],
        "string",
        `Missing or non-string key "${key}" in locale "${lang}"`
      );
      assert.ok(
        flat[key].trim().length > 0,
        `Empty translation value for "${key}" in locale "${lang}"`
      );
    }
  }
});

test("non-English locales provide localized script translations for key brand & navigation labels", () => {
  const scriptChecks = {
    ta: /[\u0B80-\u0BFF]/,
    hi: /[\u0900-\u097F]/,
    bn: /[\u0980-\u09FF]/,
    mr: /[\u0900-\u097F]/,
    te: /[\u0C00-\u0C7F]/
  };

  for (const [lang, regex] of Object.entries(scriptChecks)) {
    const parsed = JSON.parse(
      fs.readFileSync(path.join(LOCALES_DIR, lang, "translation.json"), "utf8")
    );
    assert.match(parsed.nav.home, regex, `nav.home not localized in ${lang}`);
    assert.match(parsed.hero.title, regex, `hero.title not localized in ${lang}`);
    assert.match(parsed.reviews.pageTitle, regex, `reviews.pageTitle not localized in ${lang}`);
    assert.match(parsed.sports.names.cricket, regex, `sports.names.cricket not localized in ${lang}`);
  }
});
