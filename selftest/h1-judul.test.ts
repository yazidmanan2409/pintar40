/**
 * AR-79 · H1 · COMMIT 8, THE DOCUMENT TITLE IN THE READER'S LANGUAGE (Sharon's condition 5 on H1 step 0): `metadata` at module scope drew the product's
 * name with the default language; it is now `generateMetadata`, which passes the locale the page already reads.
 *
 *   H1-JUDUL  the title template and default are digest-equal in Indonesian and English to what they were (the product's name is the same word in both),
 *             `layout.tsx` takes the name through `t("app.name", "public", { locale })` from `currentLocale()` and reads nothing else new (no cookies(),
 *             headers() or fetch of its own), has no module-scope `metadata`, and the ratchet no longer lists the file. Plants: the locale dropped,
 *             a module-scope metadata back, a new read.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { Checks, type SelfTest } from "./lib";
import { t } from "../src/lib/hle";
import { MASIH_ADA } from "./arc-lokal.test";

const digest = (locale: "id" | "en") => createHash("sha256").update(JSON.stringify({ template: `%s · ${t("app.name", "public", { locale })}`, default: t("app.name", "public", { locale }) })).digest("hex");
const sebelum = (locale: "id" | "en") => createHash("sha256").update(JSON.stringify({ template: `%s · ${t("app.name", "public")}`, default: t("app.name", "public") })).digest("hex");

export function periksaLayout(src: string): string[] {
  const salah: string[] = [];
  if (/export const metadata\b/.test(src)) salah.push("a module-scope `metadata` is back");
  if (!/export async function generateMetadata\(\)/.test(src)) salah.push("generateMetadata is missing");
  if (!/const locale = await currentLocale\(\);\s*const nama = t\("app\.name", "public", \{ locale \}\);/.test(src)) salah.push("the name is not taken through the page's own locale");
  const badan = /export async function generateMetadata\(\)[\s\S]*?\n\}\n/.exec(src)?.[0] ?? "";
  if (/\b(cookies|headers|fetch|supabase)\w*\(/.test(badan)) salah.push("generateMetadata makes a read of its own");
  return salah;
}

export const h1JudulTests: SelfTest[] = [
  {
    id: "H1-JUDUL",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      c.expect(digest("id") === sebelum("id") && digest("en") === sebelum("en") && digest("id") === digest("en"), "the title template and default differ from what they were, or between languages");
      const src = readFileSync(join(repoRoot, "src/app/layout.tsx"), "utf8");
      const nyata = periksaLayout(src);
      c.expect(nyata.length === 0, nyata.join("; "));
      c.expect(!("src/app/layout.tsx" in MASIH_ADA), "the ratchet still lists src/app/layout.tsx");
      if (nyata.length > 0 || "src/app/layout.tsx" in MASIH_ADA) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the locale is dropped", 't("app.name", "public", { locale })', 't("app.name", "public")'],
        ["a module-scope metadata is back", "export async function generateMetadata(): Promise<Metadata> {", "export const metadata = {};\nexport async function generateMetadata(): Promise<Metadata> {"],
        ["a read of its own", "  const nama = t(", "  const k = await cookies();\n  const nama = t("],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaLayout(src.replace(dari, ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the title template and default are digest-equal in Indonesian and English to what they were; layout.tsx takes the product's name through the locale the page already reads, with no module-scope metadata and no read of its own, and the ratchet no longer lists the file; three plants (the locale dropped, a module-scope metadata, a new read) each turn it red");
    },
  },
];
