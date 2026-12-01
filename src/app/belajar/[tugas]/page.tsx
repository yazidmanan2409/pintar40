import Link from "next/link";
import { t, format, type HleEvent } from "@/lib/hle";
import { supabaseServer } from "@/lib/supabase/server";
import { currentLocale } from "@/lib/locale";
import * as engine from "@/lib/assessment-engine";
import { tugasSaya } from "@/lib/tugas-saya";
import { posisi, statusKey, artiKey, barisLangkah, lessonRead, tanpaPemetaan, penguasaanTerbuka, sesiTerbuka, perluCekTawaran, tanpaMulai } from "@/lib/siklus";
import { catatanBab } from "@/lib/pengerjaan";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import JejakSiklus from "@/components/siklus/JejakSiklus";
import PetaBacaan from "@/components/siklus/PetaBacaan";
import { labelTujuan } from "@/components/siklus/aksi";
import { judulHalaman } from "@/lib/judul-halaman";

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
  const s = (k: HleEvent) => t(k, "learner", { locale });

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
  const p = posisi(state, lessons, { sekaliLagi, ditawarkan, lewatTenggat: cat?.jenis === "lewat_tenggat" && cat.instrumen === "POST_TEST" });
  // L-46 (ARC-KATA §7): with every lesson read, siklus.siap.arti gives the map's intro way
  const semuaDibaca = p.pelajaranTotal > 0 && p.pelajaranSelesai >= p.pelajaranTotal;
  const baris = barisLangkah(p, semuaDibaca);

  // The map is derived from the MAPPING session's evidence, so it exists only
  // once that session is finalized.
  const peta =
    state.pre_in_force
      ? await engine.readingMap(db, state.pre_in_force)
      : [];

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
          {/* Daisy R3-A (02dfed5f): the step's own line only; the map's intro belongs to the reading steps */}
          {baris && (p.langkah === "PENGUASAAN" || peta.length > 0) ? (
            <p className="pin-sub" data-baris-langkah="">
              {baris === "siklus.kartu.sekali_lagi" ? s(baris as HleEvent).replace("{instrumen}", s("jenis.mode.POST_TEST")) : s(baris as HleEvent)}
            </p>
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

        {peta.length > 0 ? (
          <section className="pin-sec">
            <h2>{s("siklus.peta_anda")}</h2>
            <PetaBacaan kartu={peta} locale={locale} />
          </section>
        ) : null}

        {lessons.length > 0 ? (
          <section className="pin-sec">
            <h2>{s("lesson.title")}</h2>
            <div className="pin-list">
              {lessons.map((l) => (
                <Link className="pin-row" key={l.lesson_id} href={`/belajar/${tugas}/pelajaran/${l.lesson_id}`}>
                  <span className="pin-eyebrow">{l.modul}</span>
                  <span className="pin-title">{l.judul}</span>
                  <span className="pin-rowmeta">
                    <span className={`pin-pill ${lessonRead(l) ? "pin-ok" : "pin-neutral"}`}>
                      {s(lessonRead(l) ? "siklus.di.hasil" : "cycle.open")}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <KakiPintar />
      </main>
    </>
  );
}
