import Link from "next/link";
import { t, format, type HleEvent } from "@/lib/hle";
import { tahapSaya } from "@/lib/tahap-saya";
import { supabaseServer } from "@/lib/supabase/server";
import { currentLocale } from "@/lib/locale";
import * as engine from "@/lib/assessment-engine";
import { tugasSaya } from "@/lib/tugas-saya";
import { posisi, putusan, statusKey, artiKey, barisLangkah, kalimatKesempatan, teksKesempatan, lessonRead, tanpaPemetaan, penguasaanTerbuka, sesiTerbuka, perluCekTawaran, tanpaMulai } from "@/lib/siklus";
import { catatanBab, ulangDalamBatas } from "@/lib/pengerjaan";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import Bagian from "@/components/blok/Bagian";
import BarisTautan from "@/components/blok/BarisTautan";
import JejakSiklus from "@/components/siklus/JejakSiklus";
import { BlokPemetaan, BlokPenguasaan } from "@/components/siklus/BlokSaran";
import { bacaLagiHasil, judulSaranPenguasaan, kartuPemetaan } from "@/lib/saran-bab";
import { labelTujuan } from "@/components/siklus/aksi";
import { judulHalaman } from "@/lib/judul-halaman";
import { isi } from "@/lib/isi";

export const generateMetadata = judulHalaman("/belajar/[tugas]");

export const dynamic = "force-dynamic";

/**
 * SCREEN B — ONE ASSIGNMENT, AS A POSITION IN A JOURNEY.
 *
 * The trail says where the learner is in the five steps. The panel under it
 * says what the step actually is and offers the one action that continues it.
 * The reading map below is the personal ordering the engine derived from this
 * learner's own mapping evidence — it appears once the mapping is finished and
 * not before, because before that there is nothing to order.
 */
export default async function Tugas({ params }: { params: Promise<{ tugas: string }> }) {
  const { tugas } = await params;
  const locale = await currentLocale();
  const db = (await supabaseServer()) as unknown as engine.EngineClient;
  // K1: the learner's register for this request («kamu» in an SD school, otherwise «Anda»); the lookup gives it to the learner persona only
  const stage = await tahapSaya();
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });

  // R-8 (X-2): the one guard every page of this assignment shares
  const mine = await tugasSaya(db, tugas);

  const [state, lessons] = await Promise.all([
    engine.cycleState(db, tugas),
    engine.lessons(db, tugas),
  ]);
  // AR-C row 3 (C-2): the approved retake (catatanBab asks percobaan_saya only once the latest sitting has ended), as the home reads it
  const cat = await catatanBab(state).catch(() => null);
  const sekaliLagi = cat?.jenis === "sekali_lagi" && cat.instrumen === "POST_TEST";
  // rule 5's «on offer» is assessment_orientation, asked only in its own state (Sharon 08:59Z)
  const ditawarkan = perluCekTawaran(state, { sekaliLagi }) ? (await engine.orientation(db, state.post_assignment as string).catch(() => null)) !== null : undefined;
  // AR-C row 5 (C-5, L-59; D5-1): the Uji Penguasaan block reads the sitting in force only (C-1), its outcome and its
  // map, so it lists exactly what the result page lists; a failed read draws nothing rather than a different state
  const [hasilUji, petaUji] = state.post_in_force ? await Promise.all([engine.outcome(db, state.post_in_force).catch(() => null), engine.readingMap(db, state.post_in_force).catch(() => [])]) : ([null, []] as [null, never[]]);
  // AR-C, L-166 (Sharon (A)): an attempt left under the limit, offered only on the database's own answer (ulangDalamBatas)
  const kesempatan = await ulangDalamBatas(state, { sekaliLagi, putusan: hasilUji ? putusan(hasilUji) : null }).catch(() => null);
  const p = posisi(state, lessons, { sekaliLagi, ditawarkan, ulang: kesempatan !== null, lewatTenggat: cat?.jenis === "lewat_tenggat" && cat.instrumen === "POST_TEST" });
  // L-46 (ARC-KATA §7): with every lesson read, siklus.siap.arti gives the map's intro way
  const semuaDibaca = p.pelajaranTotal > 0 && p.pelajaranSelesai >= p.pelajaranTotal;
  const baris = barisLangkah(p, semuaDibaca);
  // the line's words: the approved retake names its instrument; Daisy (ARC-KATA): the attempt left says its number, and
  // with no number from the database there is no line
  const teksBaris = !baris ? null
    : baris === "siklus.kartu.sekali_lagi" ? isi(s(baris as HleEvent), { instrumen: s("jenis.mode.POST_TEST") })
    : baris === "siklus.kartu.kesempatan_tersedia" ? kalimatKesempatan(teksKesempatan(s), kesempatan, (x) => format.number(x, locale))
    : s(baris as HleEvent);

  // The map is derived from the MAPPING session's evidence, so it exists only
  // once that session is finalized. AR-C row 5 (C-5 cond. 1): the Pemetaan Awal block reads its own sitting only.
  const petaAwal = state.pre_in_force ? await engine.readingMap(db, state.pre_in_force) : [];
  // the section is drawn only when one of its blocks has something to say (each decides by its own pure rule)
  const adaSaranAwal = kartuPemetaan(petaAwal, hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI", hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI" && hasilUji?.lulus === true).length > 0;
  const adaSaranUji = bacaLagiHasil(hasilUji, petaUji, lessons).length > 0 && judulSaranPenguasaan(hasilUji?.percobaan_ke, locale) !== null;

  // The next unread lesson, which is what "continue" means here. The reading
  // map set the order; this follows it rather than inventing a second one.
  const berikutnya = lessons.find((l) => !lessonRead(l));

  // DAISY-26 (UX-21): the button says the step it opens (`labelTujuan`), and
  // «Lanjutkan» only when that step's session is already open.
  const aksi: { href: string; labelKey: HleEvent } | null = (() => {
    switch (p.langkah) {
      // W2.12 (RV-7): a chapter without a Pemetaan Awal offers none; its status line says it is not ready yet
      case "PEMETAAN":
        return tanpaPemetaan(p) ? null : {
          href: `/belajar/${tugas}/pemetaan`,
          labelKey: labelTujuan("PEMETAAN", { berjalan: Boolean(state.pre_session && sesiTerbuka(state.pre_status)) }),
        };
      case "PETA":
      case "PELAJARAN":
        return berikutnya
          ? {
              href: `/belajar/${tugas}/pelajaran/${berikutnya.lesson_id}`,
              labelKey: labelTujuan("PELAJARAN", { belumMembaca: p.pelajaranSelesai === 0 }),
            }
          : null;
      // AR-C row 3 (Sharon 08:44Z): handed in (its result being prepared) or ended and no longer offered: no start
      case "PENGUASAAN":
        return tanpaMulai(p) ? null : {
          href: `/belajar/${tugas}/penguasaan`,
          labelKey: labelTujuan("PENGUASAAN", { berjalan: p.penguasaan === "berjalan" }),
        };
      case "HASIL": return { href: `/belajar/${tugas}/hasil`, labelKey: labelTujuan("HASIL") };
    }
  })();

  return (
    <>
      <CangkangPengalaman locale={locale} current="belajar" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href="/belajar">
          ← {s("siklus.beranda")}
        </Link>
        <div className="pin-head">
          <p className="pin-eyebrow">
            {mine.subject} · {mine.grade_label}
          </p>
          <h1 className="pin-h1">{mine.title}</h1>
          <p className="pin-intro">{s("siklus.langkah_dari")}</p>
        </div>

        <JejakSiklus posisi={p} locale={locale} />

        <section className="pin-lanjut">
          <p className="pin-eyebrow">{s("siklus.sekarang")}</p>
          <h2>
            {s(statusKey(p) as HleEvent)}
            {p.langkah === "PELAJARAN" && p.pelajaranTotal > 0
              ? ` — ${format.number(p.pelajaranSelesai, locale)} ${s("siklus.dari")} ${format.number(p.pelajaranTotal, locale)} ${s("siklus.selesai_n")}`
              : ""}
          </h2>
          {artiKey(p) ? <p className="pin-sub" data-arti-langkah="">{s(artiKey(p) as HleEvent)}</p> : null}
          {/* Daisy R3-A (02dfed5f): the step's own line only; the map's intro belongs to the reading steps, and (AR-C row 5)
              speaks of the map's cards only while the Pemetaan Awal block draws them */}
          {teksBaris && (p.langkah === "PENGUASAAN" || adaSaranAwal) ? (
            <p className="pin-sub" data-baris-langkah="">{teksBaris}</p>
          ) : null}
          {aksi ? (
            <div className="pin-actions">
              <Link className="pin-btn pin-primary" href={aksi.href}>
                {s(aksi.labelKey)}
              </Link>
            </div>
          ) : null}
          {/* D2-R R-g (O-6, Daisy §2): after Pemetaan Awal, Uji Penguasaan is offered beside reading, which stays first */}
          {penguasaanTerbuka(state, lessons) ? (
            <div className="pin-actions" data-penguasaan-terbuka="">
              <p className="pin-sub">{s("siklus.siap.saran")}</p>
              <Link className="pin-btn" href={`/belajar/${tugas}/penguasaan`}>
                {s(labelTujuan("PENGUASAAN", { berjalan: false }))}
              </Link>
            </div>
          ) : null}
        </section>

        {/* AR-C row 5 (C-5, L-59): two recommendation blocks, each from its own sitting and named by its source (Daisy §8);
            beside a certifying Uji Penguasaan result the Pemetaan Awal block shows no KUAT card */}
        {adaSaranAwal || adaSaranUji ? (
          <Bagian id="pin-peta-bab" tingkat={2} judul={s("siklus.peta_anda")} dataAttr={{ "data-peta-bab": "" }}>
            <BlokPenguasaan outcome={hasilUji} peta={petaUji} pelajaran={lessons} tugas={tugas} locale={locale} stage={stage} tingkat={3} />
            <BlokPemetaan kartu={petaAwal} disampingSertifikasi={hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI"} disampingLulus={hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI" && hasilUji?.lulus === true} locale={locale} stage={stage} tingkat={3} />
          </Bagian>
        ) : null}

        {lessons.length > 0 ? (
          <Bagian id="pin-pelajaran" tingkat={2} judul={s("lesson.title")}>
            <div className="pin-list">
              {lessons.map((l) => (
                <BarisTautan key={l.lesson_id} href={`/belajar/${encodeURIComponent(tugas)}/pelajaran/${encodeURIComponent(l.lesson_id)}`} dataAttr={{ "data-baris-susun": "" }}>
                  <span className="pin-eyebrow">{l.modul}</span>
                  <span className="pin-title">{l.judul}</span>
                  <span className="pin-rowmeta">
                    <span className={`pin-pill ${lessonRead(l) ? "pin-ok" : "pin-neutral"}`}>
                      {s(lessonRead(l) ? "siklus.di.hasil" : "cycle.open")}
                    </span>
                  </span>
                </BarisTautan>
              ))}
            </div>
          </Bagian>
        ) : null}

        <KakiPintar />
      </main>
    </>
  );
}
