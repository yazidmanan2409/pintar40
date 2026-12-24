import Link from "next/link";
import { notFound } from "next/navigation";
import { t, type HleEvent } from "@/lib/hle";
import { tahapSaya } from "@/lib/tahap-saya";
import { supabaseServer } from "@/lib/supabase/server";
import { currentLocale } from "@/lib/locale";
import * as engine from "@/lib/assessment-engine";
import { tugasSaya } from "@/lib/tugas-saya";
import { lessonRead } from "@/lib/siklus";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import Kosong from "@/components/Kosong";
import { BlokPemetaan, BlokPenguasaan } from "@/components/siklus/BlokSaran";
import { bacaLagiHasil, judulSaranPenguasaan, kartuPemetaan } from "@/lib/saran-bab";
import { judulHalaman } from "@/lib/judul-halaman";

export const generateMetadata = judulHalaman("/belajar/[tugas]/peta");

export const dynamic = "force-dynamic";

/**
 * The reading map on its own — where the mapping hands off to the reading.
 *
 * NOT A RESULTS PAGE (§2): no score, no percentage, no count of what was
 * wrong. A learner arrives here straight from the Initial Mapping, and the
 * first thing they should meet is what to read, not how they did. The map
 * itself also sits on the assignment screen; this route is the landing, and
 * both render the same component so the two can never say different things.
 */
export default async function Peta({ params }: { params: Promise<{ tugas: string }> }) {
  const { tugas } = await params;
  const locale = await currentLocale();
  const db = (await supabaseServer()) as unknown as engine.EngineClient;
  // K1: the learner's register for this request («kamu» in an SD school, otherwise «Anda»); the lookup gives it to the learner persona only
  const stage = await tahapSaya();
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });

  // R-8 (X-2): an id that is not one of the learner's answers «not found», as every page of this assignment does
  await tugasSaya(db, tugas);
  const state = await engine.cycleState(db, tugas);
  if (!state.pre_in_force) notFound();

  // AR-C row 5 (C-5 cond. 1): the Pemetaan Awal block reads its own sitting only
  const petaAwal = await engine.readingMap(db, state.pre_in_force);
  // AR-C row 5 (C-5, L-59; D5-1): the Uji Penguasaan block reads the sitting in force only, so it lists exactly what the
  // result page lists; Daisy: /peta counts as «beside a certifying result» once one is in force
  const [hasilUji, petaUji] = state.post_in_force ? await Promise.all([engine.outcome(db, state.post_in_force).catch(() => null), engine.readingMap(db, state.post_in_force).catch(() => [])]) : ([null, []] as [null, never[]]);
  const [lessons, dihitungUlang] = await Promise.all([
    engine.lessons(db, tugas),
    // O-B3: the map reads the answers by today's key; a recalculated sitting says the map may differ from its sealed result
    engine.sesiDihitungUlang(db, state.pre_in_force).catch(() => false),
  ]);
  const berikutnya = lessons.find((l) => !lessonRead(l));
  // whether the Pemetaan Awal block draws anything (its own rule), so its note is never left above nothing
  const adaPetaAwal = kartuPemetaan(petaAwal, hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI", hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI" && hasilUji?.lulus === true).length > 0;
  // Daisy (after R5-B and R5-C): whether the Uji Penguasaan block draws anything (the chapter page's own rule), so a page
  // with neither block says map.kosong rather than an h1 over nothing
  const adaSaranUji = bacaLagiHasil(hasilUji, petaUji, lessons).length > 0 && judulSaranPenguasaan(hasilUji?.percobaan_ke, locale) !== null;

  return (
    <>
      <CangkangPengalaman locale={locale} current="belajar" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href={`/belajar/${tugas}`}>
          ← {s("cycle.title")}
        </Link>
        <div className="pin-head">
          {/* AR-C row 5, Daisy R5-B: the eyebrow and the intro speak of the Pemetaan Awal's cards, so they are drawn only while
              its block draws some; the h1 stays */}
          {adaPetaAwal ? <p className="pin-eyebrow">{s("pretest.done")}</p> : null}
          <h1 className="pin-h1">{s("map.title")}</h1>
          {adaPetaAwal ? <p className="pin-intro">{s("map.intro")}</p> : null}
        </div>

        <BlokPenguasaan outcome={hasilUji} peta={petaUji} pelajaran={lessons} tugas={tugas} locale={locale} stage={stage} tingkat={2} />
        {/* O-B3: the note about the corrected key belongs to the Pemetaan Awal's map, so it sits directly beside it, and only
            while that block is drawn (AR-C row 5: beside a certifying result an all-KUAT block is not drawn) */}
        {dihitungUlang && adaPetaAwal ? <p className="pin-banner pin-neutral" role="note" data-kunci-terkini="">{s("map.kunci_terkini")}</p> : null}
        <BlokPemetaan kartu={petaAwal} disampingSertifikasi={hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI"} disampingLulus={hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI" && hasilUji?.lulus === true} locale={locale} stage={stage} tingkat={2} />

        {/* R2-KOSONG-01: an empty state is the shared Empty state (Kosong, «belum»), never a bare line */}
        {!adaPetaAwal && !adaSaranUji ? <Kosong jenis="belum" kalimat={s("map.kosong")} /> : null}

        {berikutnya ? (
          <div className="pin-actions">
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/pelajaran/${berikutnya.lesson_id}`}>
              {s("map.to_lesson")}
            </Link>
          </div>
        ) : null}

        <KakiPintar />
      </main>
    </>
  );
}
