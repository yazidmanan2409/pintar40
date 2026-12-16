import { cache } from "react";
import { supabaseServer } from "@/lib/supabase/server";
import { tahapPembelajar, type PembacaTahap } from "@/lib/tahap-belajar";
import type { Stage } from "@/lib/hle";

/**
 * AR-79 · K1 · THE REGISTER OF THIS REQUEST'S LEARNER (KEPUTUSAN-KAMU-SD, ruling 117). «SD» when the learner's own placement and school say so with affirmative
 * evidence (src/lib/tahap-belajar.ts), otherwise `undefined`, which is the text every learner screen had before: «Anda». Read once per request under the learner's own
 * row security, never stored, never sent to the client except as the words it chooses; a failed or empty read is `undefined`, never an error.
 * A page passes it as `{ locale, stage }` to the lookup; the lookup gives it to the learner persona only (src/lib/hle.ts), so a teacher or staff page that
 * forgot to leave it out would still read the base text. Sign-in, recovery, card, certificate, e-mail and print surfaces never call this (K1-G01).
 */
export const tahapSaya = cache(async (): Promise<Stage | undefined> => {
  try {
    const db = (await supabaseServer()) as unknown as PembacaTahap;
    return (await tahapPembelajar(db)) ?? undefined;
  } catch {
    return undefined;
  }
});
