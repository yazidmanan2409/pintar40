import Link from "next/link";
import { namaBab } from "@/lib/nama-bab";
import Ikon from "@/components/Ikon";
import { notFound } from "next/navigation";
import { t, format, type HleEvent } from "@/lib/hle";
import { tahapSaya } from "@/lib/tahap-saya";
import { supabaseServer } from "@/lib/supabase/server";
import { currentLocale } from "@/lib/locale";
import * as engine from "@/lib/assessment-engine";
import { tugasSaya } from "@/lib/tugas-saya";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import Bagian from "@/components/blok/Bagian";
import PerTujuan from "@/components/siklus/PerTujuan";
import { TeksBaris } from "@/components/teks/Teks";
import { alasanBelum, bagianUlang, hasilTanpaPutusan, kalimatKesempatan, teksKesempatan, ketuntasan, hitunganSegel, syaratLulus, putusan, sesiTerbuka, nadaBelum } from "@/lib/siklus";
import { judulHalaman } from "@/lib/judul-halaman";
import HasilBersertifikasi from "@/components/siklus/HasilBersertifikasi";
import HasilTanpaPutusan from "@/components/siklus/HasilTanpaPutusan";
import { keadaanSertifikat } from "@/lib/sertifikat-kontrak";
import { kesempatanSaya, pengerjaanSaya, ulangDalamBatas } from "@/lib/pengerjaan";
import { kalimatDiakhiriGuru } from "@/lib/pengerjaan-kontrak";
import { isi } from "@/lib/isi";
import SyaratLulus from "@/components/blok/SyaratLulus";
import { kataAnggota } from "@/lib/mengajar";

export const generateMetadata = judulHalaman("/belajar/[tugas]/hasil");

export const dynamic = "force-dynamic";

/**
 * SCREEN F — THE RESULT, AND FOUR THINGS KEPT APART.
 *
 * The RESULT is the figure. The FEEDBACK is the sentence under it. The
 * OBSERVATION is the per-section counts. The EVIDENCE is the reviewed items.
 * They are not interchangeable and none of them is invented here — every one
 * comes from `session_outcome()` and `session_review()`.
 *
 * A NUMBER NEVER STANDS ALONE. 75% is immediately followed by what it is out
 * of and what the threshold is, both supplied by the engine. A percentage on
 * its own is a verdict a learner cannot check.
 *
 * "BELUM TEPAT", NEVER "SALAH". The direction under an answer that is not
 * right yet is the item's own `arah`; the frontend adds no recommendation of
 * its own, because a recommendation PINTAR did not derive is a guess wearing
 * the product's voice.
 */
export default async function Hasil({ params }: { params: Promise<{ tugas: string }> }) {
  const { tugas } = await params;
  const locale = await currentLocale();
  const db = (await supabaseServer()) as unknown as engine.EngineClient;
  // K1: the learner's register for this request («kamu» in an SD school, otherwise «Anda»); the lookup gives it to the learner persona only
  const stage = await tahapSaya();
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });

  // R-8 (X-2): an id that is not one of the learner's answers «not found», as every page of this assignment does
  await tugasSaya(db, tugas);
  const state = await engine.cycleState(db, tugas);
  // AR-C (C-1, L-54): the page shows the result IN FORCE (the latest finalised sitting), so it never 404s while a retake
  // is open; the open retake's id is read by nothing here (Sharon: never outcome, map or review with it)
  if (!state.post_in_force) notFound();
  // a later attempt is open: this result is labelled as the earlier attempt's, with the way back to the test page
  // (Sharon 08:44Z: the database's own open set, sesiTerbuka; a later sitting handed in or ended is not «open»)
  const terbuka = state.post_session !== null && state.post_session !== state.post_in_force && sesiTerbuka(state.post_status);
  // ARC-KATA §5 (L-56, L-57): an approved further attempt that waits is offered here, not described (percobaan_saya)
  const disetujui = !terbuka && state.post_assignment ? await kesempatanSaya(state.post_assignment).catch(() => false) : false;

  // D2-R (R-h): the outcome first, because a certifying result (the sitting's captured purpose) discloses counts only:
  // its review is never asked for (the database refuses it too), and it is drawn by HasilBersertifikasi
  const outcome = await engine.outcome(db, state.post_in_force);
  if (!outcome) notFound();
  // AR-C, L-166 (Sharon (A)): an attempt left under the limit, offered only on the database's own answer
  const ulangBatas = !terbuka && !disetujui ? await ulangDalamBatas(state, { sekaliLagi: disetujui, putusan: putusan(outcome) }).catch(() => null) : null;
  // Daisy (ARC-KATA): the attempt it would be, of the limit, in the reader's numerals; no line when either is unknown
  const kalimatUlang = kalimatKesempatan(teksKesempatan(s), ulangBatas, (x) => format.number(x, locale));
  // AR-C row 5b (C-R5-1; Sharon D5B-1): a sitting the record does not count, or with no official result, says so and
  // nothing else, before any review, certificate or verdict is asked for (the database sends none for these states)
  if (hasilTanpaPutusan(outcome)) {
    const bab = await engine.myLearningHistory(db).then((a) => a.find((x) => x.learning_assignment_id === tugas)).catch(() => undefined);
    // UX-40: seen, so the home stops offering it as the next step (not evidence; a failed note changes nothing)
    await engine.noteResultSeen(db, state.post_in_force).catch(() => false);
    return (
      <>
        <CangkangPengalaman locale={locale} current="belajar" />
        <main id="isi" tabIndex={-1} className="pin-col">
          <Link className="pin-back" href={`/belajar/${tugas}`}>← {s("cycle.title")}</Link>
          <div className="pin-head">
            {bab ? <p className="pin-eyebrow">{namaBab(bab.subject, bab.title)}</p> : null}
            <h1 className="pin-h1">{s("hasil.title")}</h1>
          </div>
          <HasilTanpaPutusan keadaan={outcome.keadaan} percobaanKe={outcome.percobaan_ke} locale={locale} stage={stage} />
          {ulangBatas ? (
          <div className="pin-actions" data-ulang-dalam-batas="">
            {kalimatUlang ? <p data-kesempatan="">{kalimatUlang}</p> : null}
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan")}</Link>
          </div>
          ) : null}
          <div className="pin-actions">
            <Link className={ulangBatas ? "pin-btn" : "pin-btn pin-primary"} href={`/belajar/${tugas}/lanjut`}>{s("siklus.berikutnya")} →</Link>
          </div>
          <KakiPintar />
        </main>
      </>
    );
  }
  const bersertifikasi = outcome.bersertifikasi === true;
  const tanpaTinjauan: Awaited<ReturnType<typeof engine.review>> = [];
  const [review, delta, mine, peta, pelajaran, pengembangan, dihitungUlang, keadaanSesi] = await Promise.all([
    bersertifikasi ? Promise.resolve(tanpaTinjauan) : engine.review(db, state.post_in_force),
    engine.delta(db, tugas),
    engine.myLearningHistory(db).then((a) => a.find((x) => x.learning_assignment_id === tugas)),
    // UX-26: the objectives' names, from this learner's own session. Only
    // names hang on it, so a failed read leaves the rows on their codes
    // rather than the result unreadable.
    engine.readingMap(db, state.post_in_force).catch(() => []),
    // M3: the chapter's lessons, so a part below the target links to the lesson to read again
    engine.lessons(db, tugas).catch(() => []),
    // D-195(4): an educator's own professional-learning package says who else may see this result (D-069(b),(c))
    engine.isProfessionalLearning(db, tugas),
    // D14: a sitting recalculated after it was sealed is said, neutrally; what this page shows is the sealed result
    engine.sesiDihitungUlang(db, state.post_in_force).catch(() => false),
    // AR-C row 4 (ARC-KATA §6, L-63): how the result in force ended and when, on its school's clock; a failed read says nothing
    pengerjaanSaya(state.post_in_force).catch(() => null),
  ]);
  const diakhiriGuru = kalimatDiakhiriGuru(keadaanSesi, "POST_TEST", locale, stage);
  // Daisy's §9 and her ruling on the null case: being prepared, the line and the link; a certificate that exists, the
  // link alone; none (a pass never to be certified) or a failed read, nothing
  const sertifikat = bersertifikasi && outcome.lulus === true
    ? keadaanSertifikat(await engine.myCertificate(db, state.post_in_force).catch(() => null)) : null;
  // UX-40: this result has now been seen, so Belajar's home stops offering it as the next step. Not evidence; a
  // failed note changes nothing on this page.
  await engine.noteResultSeen(db, state.post_in_force).catch(() => false);
  // D-085 M3 (W4): finishing is not mastering. The verdict is the session's own, from the mark sealed on it (D-088(b)).
  const target = ketuntasan(outcome);
  // ARC-KATA §3: the numbered sentence needs both ordinals, the open attempt's (319's post_percobaan_ke, never its id) and
  // this result's; with either missing nothing is said rather than a raw {m} or {n}
  const ulangBerjalan = state.post_session !== null && state.post_session !== state.post_in_force && sesiTerbuka(state.post_status)
    && typeof state.post_percobaan_ke === "number" && typeof outcome.percobaan_ke === "number";
  // Z K-01: below target by the gate alone says so, and «Pelajari lagi» also takes the missed must-be-right question's
  // objectives (never shown empty: an empty list draws nothing, and belum_gerbang reads right without one; C2)
  const ulang = target === "BELUM" && !bersertifikasi ? bagianUlang(outcome.per_domain, outcome.ambang, peta, pelajaran, outcome.tujuan_gerbang_kode ?? []) : [];
  const alasan = alasanBelum(outcome);

  const pct = outcome.penguasaan == null ? null : outcome.penguasaan;
  const gate = outcome.gerbang_keselamatan;
  // Daisy (9 Nov): the gate passes vacuously when the check holds no must-be-right question, so «every important
  // question was right» is said only where there were some; with none it says so; unread items claim nothing
  const wajib = review.filter((r) => r.is_safety_critical).length;
  const keadaanGerbang: "ok" | "missed" | "tidak_ada" | null =
    gate == null ? null : gate === false ? "missed" : review.length === 0 ? null : wajib === 0 ? "tidak_ada" : "ok";
  // Daisy's B3: the count beside the sealed mastery is the sealed result's own, never re-graded against today's key
  const hitungan = hitunganSegel(outcome.ringkasan, review);
  const benar = hitungan.benar;
  // O-B3 (owner, 9 Nov): the per-question review grades by TODAY's key. Where that differs from the sealed count
  // (a corrected key, recalculated or not), the review says so beside itself; the sealed result above is unchanged
  const benarKini = review.filter((r) => r.benar === true).length;
  const kunciBerbeda = hitungan.tersegel && (benarKini !== hitungan.benar || review.length !== hitungan.total);

  return (
    <>
      <CangkangPengalaman locale={locale} current="belajar" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href={`/belajar/${tugas}`}>
          ← {s("cycle.title")}
        </Link>
        <div className="pin-head">
          {mine ? (
            <p className="pin-eyebrow">
              {namaBab(mine.subject, mine.title)}
            </p>
          ) : null}
          <h1 className="pin-h1">{s("hasil.title")}</h1>
        </div>

        {ulangBerjalan ? (
          <div className="pin-banner pin-attention" role="status" data-ulang-berjalan="">
            <Ikon nama="info" />
            <p>{isi(s("hasil.ulang_berjalan"), {
              m: format.number(state.post_percobaan_ke, locale),
              n: format.number(outcome.percobaan_ke, locale),
            })}</p>
            <p><Link href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan_lanjut")}</Link></p>
          </div>
        ) : null}

        {outcome.bersertifikasi ? (
          <HasilBersertifikasi jenis={pengembangan === true ? "PARTICIPANT" : "LEARNER"} outcome={outcome} peta={peta} pelajaran={pelajaran} tugas={tugas} locale={locale} stage={stage} dihitungUlang={dihitungUlang} sertifikat={sertifikat} disetujui={disetujui} ulangDalamBatas={ulangBatas !== null} kalimatUlang={kalimatUlang} ulangBerjalan={terbuka} diakhiriGuru={diakhiriGuru} />
        ) : (
          <>
        {/* The result, and what it is out of. */}
        <section className="pin-capaian">
          <p className="pin-eyebrow">{s("hasil.mastery")}</p>
          <p className="pin-big2 pin-num">{pct == null ? "—" : format.percent(pct, locale)}</p>
          <p className="pin-mean">
            {s("siklus.tepat_dari")} {format.number(benar, locale)} {s("siklus.dari")}{" "}
            {format.number(hitungan.total, locale)} {s("siklus.soal")}.
            {outcome.ambang != null
              ? ` ${s("siklus.ambang")} ${format.percent(outcome.ambang, locale)}.`
              // D-088(b): a result judged against a mark sets one; with none sealed PINTAR says so and assumes nothing
              : outcome.diagnostik === false ? ` ${s("siklus.ambang_belum")}` : ""}
          </p>
          {/* C1w (C1-B1, O41-21): after a governed key correction the figure above IS the corrected result, marked so, and
              the sealed original stays traceable beside it; an ordinary recalculation keeps D14 (the original above) */}
          {outcome.dikoreksi ? (
            <div className="pin-meta" data-dikoreksi="">
              <p><span className="pin-pill pin-neutral">{s("hasil.dikoreksi.tanda")}</span> {s("hasil.dikoreksi")}</p>
              {typeof outcome.koreksi?.penguasaan_asli === "number" ? (
                <p className="pin-num" data-hasil-asli="">{isi(s("hasil.dikoreksi.asli"), { asli: format.percent(outcome.koreksi.penguasaan_asli, locale) })}</p>
              ) : null}
            </div>
          ) : dihitungUlang ? <p className="pin-meta" data-dihitung-ulang="">{s("hasil.dihitung_ulang")}</p> : null}
        </section>

        {disetujui ? (
          <div className="pin-actions" data-ulang-disetujui="">
            <p>{s("hasil.ulang_disetujui")}</p>
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan")}</Link>
          </div>
        ) : ulangBatas ? (
          <div className="pin-actions" data-ulang-dalam-batas="">
            {kalimatUlang ? <p data-kesempatan="">{kalimatUlang}</p> : null}
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan")}</Link>
          </div>
        ) : null}

        {/* M3: whether the target was met, said plainly; below it, what to read again. */}
        {target === "TERCAPAI" ? (
          <div className="pin-banner pin-ok pin-target" role="status" data-target="tercapai">
            <Ikon nama="circle-check" />
            <p><strong>{s("hasil.target.tercapai")}</strong> {s("hasil.target.tercapai_arti")}</p>
          </div>
        ) : target === "BELUM" ? (
          <div className={`pin-banner ${nadaBelum(false, alasan).nada} pin-target`} role="status" data-target="belum" id="ulang">
            <Ikon nama={nadaBelum(false, alasan).ikon} />
            <p data-alasan={alasan === "GERBANG" ? "gerbang" : "di-bawah"}><strong>{s("hasil.target.belum")}</strong> {s(kataAnggota(alasan === "GERBANG" ? "hasil.target.belum_gerbang" : "hasil.target.belum_arti", pengembangan === true ? "PARTICIPANT" : "LEARNER"))}</p>
            <SyaratLulus persen={syaratLulus(outcome).persen} gerbang={syaratLulus(outcome).gerbang} locale={locale} stage={stage} />
            {ulang.length > 0 ? (
              <>
                <p className="pin-ulang-judul">{s("hasil.target.ulang")}</p>
                <ul className="pin-ulang">
                  {ulang.map((u) => (
                    <li key={u.kode} data-baca-kode={u.kode}>
                      {u.lessonId ? (
                        <Link href={`/belajar/${tugas}/pelajaran/${u.lessonId}`}>{u.pelajaran}</Link>
                      ) : null}
                      {u.lessonId ? " · " : ""}<TeksBaris teks={u.nama} />
                      {typeof u.penguasaan === "number" && !(u.gerbang && alasan === "GERBANG")
                        ? <>{" · "}<span className="pin-num">{format.percent(u.penguasaan, locale)}</span></> : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        ) : null}
        {diakhiriGuru ? <p className="pin-meta" data-diakhiri-guru="">{diakhiriGuru}</p> : null}

        {/* The feedback on the safety gate, when there is one. */}
        {keadaanGerbang === "tidak_ada" ? (
          <div className="pin-banner pin-neutral" role="status" data-gerbang="tidak-ada">
            <Ikon nama="info" />
            <p>{s("hasil.safety.tidak_ada")}</p>
          </div>
        ) : null}
        {keadaanGerbang === "ok" || keadaanGerbang === "missed" ? (
          <div className={`pin-banner ${keadaanGerbang === "ok" ? "pin-ok" : nadaBelum(outcome.bersertifikasi, "GERBANG").nada}`} role="status">
            <Ikon nama={keadaanGerbang === "ok" ? "circle-check" : nadaBelum(outcome.bersertifikasi, "GERBANG").ikon} />
            <p>{keadaanGerbang === "ok" ? s("hasil.safety.ok") : s("hasil.safety.missed")}</p>
          </div>
        ) : null}

        {/* The observation: how it went, objective by objective, each by its
            name (UX-26). */}
        <PerTujuan perDomain={outcome.per_domain} peta={peta} locale={locale} />

        {/* The evidence: the items themselves. A wrong safety-critical item is
            pinned open — it is the one thing on this page a learner must not
            have to go looking for. */}
        <Bagian id="pin-hasil-tinjau" tingkat={2} judul={s("hasil.review")}>
          {kunciBerbeda ? (
            <p className="pin-banner pin-neutral" role="note" data-kunci-terkini="">
              {isi(s("hasil.review.kunci_terkini"), {
                benar: format.number(hitungan.benar, locale),
                total: format.number(hitungan.total, locale),
              })}
            </p>
          ) : null}
          <div className="pin-tinjau">
            {review.map((r) => (
              <details
                key={r.posisi}
                className="pin-item pin-disclosure"
                open={r.is_safety_critical && r.benar === false}
              >
                <summary className="pin-ihead">
                  <span className="pin-pos">{format.number(r.posisi, locale)}</span>
                  <span className="pin-q"><TeksBaris teks={r.stem} /></span>
                  <span className={`pin-pill ${r.benar ? "pin-ok" : "pin-neutral"}`}>
                    {r.benar ? s("hasil.answer_right") : s("hasil.answer_notyet")}
                  </span>
                  <Ikon nama="chevron-down" kelas="pin-chevron" />
                </summary>
                {r.jawaban_teks ? (
                  <span className="pin-mine">
                    {s("hasil.answer_yours")}: <TeksBaris teks={r.jawaban_teks} />
                  </span>
                ) : null}
                {r.alasan || r.arah ? (
                  <span className="pin-why">
                    <TeksBaris teks={r.alasan} />
                    {r.alasan && r.arah ? " " : ""}
                    <TeksBaris teks={r.arah} />
                  </span>
                ) : null}
              </details>
            ))}
          </div>
        </Bagian>

          </>
        )}

        {/* The change, which appears only when both sessions are finished. It
            says so plainly when they are not, rather than showing a zero for a
            comparison nobody made. D2-R (R-h, Daisy's §3 order): a certifying result shows no mastery figure, so the
            comparison is not drawn on it. */}
        {!bersertifikasi ? (
        <Bagian id="pin-hasil-delta" tingkat={2} judul={s(`hasil.delta.${delta.status}` as HleEvent)}>
          {delta.status === "LENGKAP" ? (
            <div className="pin-metric">
              <span className="pin-mv pin-num">
                {format.percent(delta.awal ?? 0, locale)} → {format.percent(delta.akhir ?? 0, locale)}
              </span>
              <span className="pin-mm">{s("siklus.delta_arti")}</span>
            </div>
          ) : null}
        </Bagian>
        ) : null}

        {/* D-195(4), CONTOH LAPORAN 5-peserta: a professional-learning result is the educator's own record, and the page
            says exactly who else sees it, as the database decides (D-069(b),(c)); a chapter's result says nothing here */}
        {pengembangan === true ? (
          <Bagian id="pin-hasil-pd" tingkat={2} judul={s("pengembangan.tentang")} dataAttr={{ "data-pd-siapa": "" }}>
            <p>{s("pengembangan.arti")}</p>
            <p>{s("pengembangan.siapa_melihat")}</p>
          </Bagian>
        ) : null}

        <div className="pin-actions">
          <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/lanjut`}>
            {s("siklus.berikutnya")} →
          </Link>
        </div>

        <KakiPintar />
      </main>
    </>
  );
}
