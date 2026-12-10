import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const LOCALES_DIR = "src/i18n/locales";
const LANDING_DIR = "src/components/landing";
const BANNED = ["10,000+", "50,000+", "thousands of players", "real-time", "realtime", "SUPERCELL SERVERS", "DECRYPTING", "Threat detected", "ClashMaster99", "ArenaKnight", "ProGamer_TR"];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("marketing copy compliance", () => {
  const files = [...readdirSync(LOCALES_DIR).filter((f) => f.endsWith(".json")).map((f) => join(LOCALES_DIR, f)), ...walk(LANDING_DIR)];

  it.each(files)("%s has no banned phrases", (file) => {
    const text = readFileSync(file, "utf8").toLowerCase();
    const found = BANNED.filter((b) => text.includes(b.toLowerCase()));
    expect(found).toEqual([]);
  });

  it.each(["en", "tr", "es", "fr", "pt"])("%s disclaimer links the Fan Content Policy", (lng) => {
    const json = JSON.parse(readFileSync(join(LOCALES_DIR, `${lng}.json`), "utf8"));
    expect(json.legal.supercellDisclaimer).toContain("www.supercell.com/fan-content-policy");
  });
});
