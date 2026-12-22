import Bagian from "@/components/blok/Bagian";
import Link from "next/link";
import Ikon from "@/components/Ikon";
import { TeksBaris } from "@/components/teks/Teks";
import { t, type HleEvent, type Locale, type Stage } from "@/lib/hle";
import type { LessonEntry, Outcome, ReadingMapCard } from "@/lib/assessment-engine/types";
import { alasanBelum, hitunganSegel, ketuntasan, nadaBelum, syaratLulus } from "@/lib/siklus";
import { kataAnggota, type JenisAnggota } from "@/lib/mengajar";
import SyaratLulus from "@/components/blok/SyaratLulus";
import TallyTepat from "@/components/blok/TallyTepat";
import { bacaLagiHasil, judulSaranPenguasaan } from "@/lib/saran-bab";

/**
 * D2-R (R-h, ruling 74, 74a, 74b; Daisy's D2R-KATA.md §3 and §6): A CERTIFYING RESULT, IN COUNTS ONLY.
 *
 * An Uji Penguasaan (and any sitting whose mode certifies, as it captured it at the start) shows its learner, in this
 * order and nothing else:
 *   1. the decision, «Lulus.» or «Belum lulus.», with its one-line reason (the K-01 gate keeps its own);
 *   1a. on a pass, the certificate (Daisy §9): the link, after «Sertifikat Anda sedang disiapkan.» until it is issued;
 *   2. what to read again, as advice, on a pass too (ruling 74a item 2; no evidence threshold is approved in 4.1, so
 *      every section is «Baca lagi:», with the note that it is advice, not a judgement of mastery);
 *   3. the retake line, when «Belum lulus»;
 *   4. the counts, secondary, and the attempt ordinal (R-f);
 *   5. one line saying the key and each question's mark are not shown.
 * Never «tidak lulus». No per-question row, no key, no explanation, no mastery figure per objective: the database
 * withholds them (20270124100000) and the engine refuses a result that carries one (jagaHasil). Staff views are unchanged.
 */
export default function HasilBersertifikasi({ outcome, peta, pelajaran, tugas, locale, stage, dihitungUlang, jenis = "LEARNER", sertifikat = null, disetujui = false, ulangDalamBatas = false, kalimatUlang = null, ulangBerjalan = false, diakhiriGuru = null }: {
  outcome: Outcome; peta: readonly ReadingMapCard[]; pelajaran: readonly LessonEntry[]; tugas: string; locale: Locale; stage?: Stage;
  dihitungUlang: boolean;
  /** S3b: a professional-learning participant reads the participant forms of the lines that send a learner to «guru» or promise an extra attempt (kataAnggota) */
  jenis?: JenisAnggota;
  /** Daisy's §9 and her ruling on the null case (keadaanSertifikat): DISIAPKAN, the line and the link; ADA, the link
   *  alone; null, nothing */
  sertifikat?: "DISIAPKAN" | "ADA" | null;
  /** AR-C (ARC-KATA §5; L-56, L-57): an approved further attempt waits (percobaan_saya), so the retake is offered, not described. */
  disetujui?: boolean;
  /** AR-C, L-166: an attempt left under the limit, on the database's own answer (ulangDalamBatas) */
  ulangDalamBatas?: boolean;
  /** AR-C, L-166 (Daisy): its line, «Kesempatan ke-{n} dari {batas} dapat dikerjakan.» (kalimatKesempatan), or none */
  kalimatUlang?: string | null;
  /** Daisy (13fd3347): a later attempt is open; its banner on the page is the only next step, so no retake line here. */
  ulangBerjalan?: boolean;
  /** AR-C row 4, ARC-KATA §6 (L-63): the teacher ended and scored this sitting, said under the decision (kalimatDiakhiriGuru) */
  diakhiriGuru?: string | null;
}) {
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });
  const keputusan = ketuntasan(outcome);
  const gerbang = alasanBelum(outcome) === "GERBANG";
  // ruling 74a item 2 (the owner, via Bob 04:02Z): the sections still to learn are advice on EVERY certifying result, a
  // pass included (a pass with an objective below the mark still names it); the retake line stays on «Belum lulus»
  // AR-C row 5 (D5-1): the one list the chapter page and /peta also draw for this sitting (bacaLagiHasil), never a second
  const baca = bacaLagiHasil(outcome, peta, pelajaran);
  // AR-C row 5, Daisy's ARC-KATA §8: the block names its source, «… Kesempatan ke-{n}» of THIS sitting (Sharon Q2)
  const saran = judulSaranPenguasaan(outcome.percobaan_ke, locale);
  const hitungan = hitunganSegel(outcome.ringkasan, []);
  const syarat = syaratLulus(outcome);

  return (
    <>
      {/* 1. The decision and its reason. */}
      {keputusan === "TERCAPAI" ? (
        <div className="pin-banner pin-ok pin-target" role="status" data-keputusan="lulus">
          <Ikon nama="circle-check" />
          <p><strong>{s("hasil.lulus")}</strong> {s("hasil.lulus_arti")}</p>
        </div>
      ) : null}
      {/* Ruling 74a item 4, Daisy's D2R-KATA §9: directly after the «Lulus» banner, the certificate. Issued: the link.
          Not yet: «Sertifikat Anda sedang disiapkan.» and the same link, one line (never sertifikat.disiapkan.arti, whose
          «akan muncul di sini» means the certificate page) */}
      {keputusan === "TERCAPAI" && sertifikat ? (
        <p className="pin-hasil-baris" data-sertifikat="">
          {sertifikat === "DISIAPKAN" ? <>{s("sertifikat.disiapkan.judul")}. </> : null}
          {/* N-22: a link is screen-only; in print it would read as bare words */}
          <Link className="pin-noprint" href={`/belajar/${tugas}/sertifikat`}>{s("siklus.lihat_sertifikat")}</Link>
        </p>
      ) : keputusan === "BELUM" ? (
        <div className={`pin-banner ${nadaBelum(true, alasanBelum(outcome)).nada} pin-target`} role="status" data-keputusan="belum-lulus" id="ulang">
          <Ikon nama={nadaBelum(true, alasanBelum(outcome)).ikon} />
          <p data-alasan={gerbang ? "gerbang" : "di-bawah"}><strong>{s("hasil.belum_lulus")}</strong> {s(gerbang ? kataAnggota("hasil.target.belum_gerbang", jenis) : "hasil.belum_lulus_arti")}</p>
        </div>
      ) : null}
      {/* S3b · block 05: the two pass conditions and which are met, after the decision and its reason; the gate is a boolean */}
      <SyaratLulus persen={syarat.persen} gerbang={syarat.gerbang} locale={locale} stage={stage} />
      {diakhiriGuru ? <p className="pin-meta" data-diakhiri-guru="">{diakhiriGuru}</p> : null}

      {/* 2. What to read again: advice, never a verdict on mastery (74b). */}
      {baca.length > 0 ? (
        <Bagian id="pin-saran-baca-lagi" tingkat={2} judul={saran ?? s("hasil.baca_lagi")} dataAttr={{ "data-baca-lagi": "", "data-saran": "penguasaan" }}>
          {saran ? <p className="pin-ulang-judul">{s("hasil.baca_lagi")}</p> : null}
          <ul className="pin-ulang">
            {baca.map((b) => (
              <li key={b.kode} data-baca-kode={b.kode}>
                {b.lessonId ? <Link href={`/belajar/${tugas}/pelajaran/${b.lessonId}`}>{b.pelajaran}</Link> : null}
                {b.lessonId ? " · " : ""}<TeksBaris teks={b.nama} />
              </li>
            ))}
          </ul>
          <p className="pin-meta">{s("hasil.baca_lagi_arti")}</p>
        </Bagian>
      ) : null}

      {/* 3. The retake, under the school's rules. */}
      {/* Daisy R4-D (b): its own block at body size, with the result's block gap before and after */}
      {keputusan === "BELUM" && !ulangBerjalan ? (
        <section className="pin-sec pin-ulang-blok" data-ulang="">{disetujui ? (
          <div className="pin-actions" data-ulang-disetujui="">
            <p>{s("hasil.ulang_disetujui")}</p>
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan")}</Link>
          </div>
        ) : ulangDalamBatas ? (
          <div className="pin-actions" data-ulang-dalam-batas="">
            {kalimatUlang ? <p data-kesempatan="">{kalimatUlang}</p> : null}
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan")}</Link>
          </div>
        ) : <p data-ulang-boleh="">{s(kataAnggota("hasil.ulang_boleh", jenis))}</p>}</section>
      ) : null}

      {/* 4. The counts, secondary; the attempt this was (R-f). */}
      <TallyTepat benar={hitungan.benar} total={hitungan.total} percobaanKe={typeof outcome.percobaan_ke === "number" ? outcome.percobaan_ke : null} locale={locale} stage={stage} className="pin-hasil-baris" />
      {outcome.dikoreksi ? (
        <p className="pin-meta" data-dikoreksi=""><span className="pin-pill pin-neutral">{s("hasil.dikoreksi.tanda")}</span> {s("hasil.dikoreksi")}</p>
      ) : dihitungUlang ? <p className="pin-meta" data-dihitung-ulang="">{s("hasil.dihitung_ulang")}</p> : null}

      {/* 5. What is not shown, said once. */}
      <p className="pin-meta pin-hasil-baris" data-tidak-ditampilkan="">{s("hasil.tidak_ditampilkan")}</p>
    </>
  );
}
