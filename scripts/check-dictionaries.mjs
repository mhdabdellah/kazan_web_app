// Verifies every dictionary has exactly the same key structure (and array lengths) as en.json.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "dictionaries");
const locales = ["en", "tr", "fr", "ar", "sw", "am", "so", "ln"];
const only = process.argv.slice(2);

const load = (l) => JSON.parse(readFileSync(join(dir, `${l}.json`), "utf8"));
const base = load("en");
let failed = false;

function compare(a, b, path, out) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) {
      out.push(`${path}: array length mismatch`);
      return;
    }
    a.forEach((v, i) => compare(v, b[i], `${path}[${i}]`, out));
  } else if (a && typeof a === "object") {
    if (!b || typeof b !== "object") {
      out.push(`${path}: expected object`);
      return;
    }
    for (const k of Object.keys(a)) {
      if (!(k in b)) out.push(`${path}.${k}: missing`);
      else compare(a[k], b[k], `${path}.${k}`, out);
    }
    for (const k of Object.keys(b)) if (!(k in a)) out.push(`${path}.${k}: extra`);
  } else if (typeof a !== typeof b) {
    out.push(`${path}: type mismatch`);
  } else if (typeof a === "string" && b.trim() === "") {
    out.push(`${path}: empty string`);
  }
}

for (const l of locales.filter((x) => x !== "en" && (only.length === 0 || only.includes(x)))) {
  const out = [];
  try {
    const d = load(l);
    compare(base, d, l, out);
    // placeholders must survive translation
    const rb = d.rfq?.readyBetween ?? "";
    if (!rb.includes("{from}") || !rb.includes("{to}")) out.push(`${l}.rfq.readyBetween: placeholders {from}/{to} missing`);
  } catch (e) {
    out.push(`${l}: ${e.message}`);
  }
  if (out.length) {
    failed = true;
    console.error(`✗ ${l}\n  ` + out.join("\n  "));
  } else console.log(`✓ ${l}`);
}
process.exit(failed ? 1 : 0);
