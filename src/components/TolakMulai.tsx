import HalamanPenolakan from "@/components/HalamanPenolakan";
import * as engine from "@/lib/assessment-engine";
import type { HleEvent, Locale, Stage } from "@/lib/hle";
import { personaPembelajaran } from "@/lib/pembelajaran";
import { PERAN_SEKOLAH } from "@/lib/staf-kontrak";
import { supabaseServer } from "@/lib/supabase/server";
import { kunciTolakMulai } from "@/lib/tolak-mulai";
import { peranSaya } from "@/lib/tur-negara";

/**
 * What a learner reads after a refused «Mulai», in place of the screen that drew it.
 *
 * `milik` is the assignment ONLY where the caller has shown it is the reader's own (their list, or a sitting of theirs);
 * null otherwise. Without it nothing is asked and nothing is named: one heading, no second line, the way back to
 * /belajar, the same for every reader and every id. With it, the database's reason is named where it has a heading; a
 * staff reader (a professional-learning participant is one) reads no second line under it.
 */
export default async function TolakMulai({ milik, locale, stage, kembali }: {
  milik: string | null;
  locale: Locale;
  stage?: Stage;
  /** the screen's own way back, used under a named reason */
  kembali: { href: string; key: HleEvent };
}) {
  const peran = await peranSaya();
  const persona = personaPembelajaran(peran);
  const jawab = milik ? await engine.mayStart((await supabaseServer()) as unknown as engine.EngineClient, milik).catch(() => null) : null;
  const kunci = jawab && !jawab.ok ? kunciTolakMulai(jawab.reason) : null;
  if (!kunci) return <HalamanPenolakan locale={locale} stage={stage} persona={persona} messageKey="mulai.tolak.lain" tanpaArti />;
  const staf = (peran ?? []).some((p) => p === "SYSTEM_ADMIN" || (PERAN_SEKOLAH as readonly string[]).includes(p));
  return <HalamanPenolakan locale={locale} stage={stage} persona={persona} messageKey={kunci} backHref={kembali.href} backKey={kembali.key} tanpaArti={staf} />;
}
