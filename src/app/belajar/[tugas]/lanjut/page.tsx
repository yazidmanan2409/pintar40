import Link from "next/link";
import Ikon from "@/components/Ikon";
import { notFound } from "next/navigation";
import { t, format, type HleEvent } from "@/lib/hle";
import { tahapSaya } from "@/lib/tahap-saya";
import { supabaseServer } from "@/lib/supabase/server";
import { currentLocale } from "@/lib/locale";
import * as engine from "@/lib/assessment-engine";
import { tugasSaya } from "@/lib/tugas-saya";
import type { JenisAnggota } from "@/lib/mengajar";
import { putusan, posisi, peringkat, statusKey, sesiTerbuka, habisBoleh, kataHabis, kalimatKesempatan, teksKesempatan, alasanBelum, nadaBelum, type Kandidat } from "@/lib/siklus";
import { rendersCredential, type CertificateStatus } from "@/lib/sertifikat-kontrak";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import Bagian from "@/components/blok/Bagian";
import { judulHalaman } from "@/lib/judul-halaman";
import { kesempatanSaya, ulangDalamBatas } from "@/lib/pengerjaan";

export const generateMetadata = judulHalaman("/belajar/[tugas]/lanjut");

export const dynamic = "force-dynamic";

/**
 * SCREEN G — WHAT NEXT. The journey does not end at "Selesai."
 *
 * EVERY ROW HERE IS A REAL, ALREADY-AUTHORIZED NEXT ACTION: a certificate that
 * EXISTS, another assignment genuinely mid-cycle, an assessment
 * `my_open_assessments()` says the learner may start right now. Nothing is
 * offered that PINTAR would then refuse.
 *
 * THE CERTIFICATE ROW IS SLICE 1's EXPERIENCE, REUSED. It appears only when
 * `my_certificate()` already returns a credential for this session — visiting
 * it never issues one (V-6a), and this page does not call issuance either.
 *
 * AND THE HONEST END. When there genuinely is nothing, PINTAR says so and
 * stops. No invented work to keep a learner engaged, no streak to protect, no
 * "explore more" that leads somewhere nobody assigned.
 */
export default async function Lanjut({ params }: { params: Promise<{ tugas: string }> }) {
  const { tugas } = await params;
  const locale = await currentLocale();
  const db = (await supabaseServer()) as unknown as engine.EngineClient;
  // K1: the learner's register for this request («kamu» in an SD school, otherwise «Anda»); the lookup gives it to the learner persona only
  const stage = await tahapSaya();
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });

  const semua = await engine.myAssignments(db);
  // R-8 (X-2): the one guard every page of this assignment shares
  const mine = await tugasSaya(db, tugas, { daftar: semua });

  const state = await engine.cycleState(db, tugas);
  if (!state.post_in_force) notFound();
  // S3b (owner decision 21 Dec): the chapter's own professional-learning answer: a participant is told that no extra attempt is on offer, not to ask for one
  const jenis: JenisAnggota = (await engine.isProfessionalLearning(db, tugas).catch(() => null)) === true ? "PARTICIPANT" : "LEARNER";
  // ARC-KATA §5 (L-56, L-57): an approved further attempt that waits is offered here too (percobaan_saya)
  const disetujui = state.post_assignment && state.post_session === state.post_in_force ? await kesempatanSaya(state.post_assignment).catch(() => false) : false;

  // The certificate for the session just finished, if one exists yet; and (D-085 M3) whether its target was met, in the
  // one verdict word its bersertifikasi takes (AR-C, ARC-KATA §1).
  // one read of the result: its verdict word, and the reason that decides how a «belum» is drawn
  const hasil = engine.outcome(db, state.post_in_force);
  const [sertifikat, target, alasan] = await Promise.all([
    engine.myCertificate(db, state.post_in_force),
    hasil.then(putusan).catch(() => null),
    hasil.then(alasanBelum).catch(() => null),
  ]);

  // AR-C, L-166 (Sharon (A)): an attempt left under the limit, offered only on the database's own answer
  const ulangBatas = !disetujui ? await ulangDalamBatas(state, { sekaliLagi: false, putusan: target }).catch(() => null) : null;
  // Daisy (ARC-KATA): «Kesempatan ke-{n} dari {batas} dapat dikerjakan.», then «Mulai», then what to read again
  const kalimatUlang = kalimatKesempatan(teksKesempatan(s), ulangBatas, (x) => format.number(x, locale));

  // What else is genuinely mid-cycle, ranked the same way the home ranks it.
  const lain = await Promise.all(
    semua
      .filter((a) => a.learning_assignment_id !== tugas)
      .map(async (a): Promise<Kandidat> => {
        const [st, ls] = await Promise.all([
          engine.cycleState(db, a.learning_assignment_id),
          engine.lessons(db, a.learning_assignment_id),
        ]);
        return {
          tugas: a,
          posisi: posisi(st, ls),
          // the database's own open set (sesiTerbuka; Sharon 08:44Z), never «not finalised»
          berjalan: Boolean((st.post_session && sesiTerbuka(st.post_status)) || (st.pre_session && sesiTerbuka(st.pre_status))),
        };
      }),
  );
  const { utama, sisa } = peringkat(lain);
  const berjalan = [...(utama ? [utama] : []), ...sisa].filter((k) => !k.posisi.selesai);

  const terbuka = await engine.openAssessments(db);

  const adaSesuatu =
    // §5 (Bob 08:49Z): an approved retake waits, so «Tidak ada lagi yang menunggu» is never said under it
    disetujui || ulangBatas || (sertifikat && rendersCredential(sertifikat.status as CertificateStatus)) || berjalan.length > 0 || terbuka.length > 0;

  return (
    <>
      <CangkangPengalaman locale={locale} current="belajar" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href={`/belajar/${tugas}/hasil`}>
          ← {s("hasil.title")}
        </Link>
        <div className="pin-head">
          <p className="pin-eyebrow">{s("siklus.setelah")}</p>
          <h1 className="pin-h1">{s("siklus.berikutnya")}</h1>
          {adaSesuatu ? <p className="pin-intro">{s("siklus.terbuka_kini")}</p> : null}
        </div>

        {disetujui ? (
          <div className="pin-actions" data-ulang-disetujui="">
            <p>{s("hasil.ulang_disetujui")}</p>
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan")}</Link>
            {/* Daisy R3-B (02dfed5f): the parts to review stay one step away, as a secondary link */}
            <Link className="pin-tautan" href={`/belajar/${tugas}/hasil#ulang`} data-lihat-ulang="">{s("siklus.target.lihat_ulang")}</Link>
          </div>
        ) : null}

        {ulangBatas ? (
          <div className="pin-actions" data-ulang-dalam-batas="">
            {kalimatUlang ? <p data-kesempatan="">{kalimatUlang}</p> : null}
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}/penguasaan`}>{s("siklus.aksi.penguasaan")}</Link>
            <Link className="pin-tautan" href={`/belajar/${tugas}/hasil#ulang`}>{s("siklus.target.lihat_ulang")}</Link>
          </div>
        ) : null}

        {/* M3 (W4): a learner below the target is never told only that everything is done */}
        {/* Daisy R3-B: while a retake is approved «sudah selesai» is false, so the verdict card stays on the result page only;
            Daisy 23:15Z F1: the same while a retake is on offer within the limit (ulangBatas), where the offer block says the rest */}
        {!disetujui && !ulangBatas && (target === "BELUM" || target === "BELUM_CAPAI") ? (
          <div role="status" data-target="belum" className={`pin-banner ${nadaBelum(target === "BELUM", alasan).nada} pin-target`}>
            <Ikon nama={nadaBelum(target === "BELUM", alasan).ikon} />
            {/* Daisy (6109798e): the verdict word says which; the sentence after it is the same for both kinds */}
            <p><strong>{s(target === "BELUM" ? "hasil.belum_lulus" : "hasil.target.belum")}</strong> {s("siklus.target.lanjut_belum")}</p>
            <p><Link href={`/belajar/${tugas}/hasil#ulang`}>{s("siklus.target.lihat_ulang")}</Link></p>
          </div>
        ) : null}

        {/* AR-C row 5b (C-R5-1; Sharon D5B-1, Daisy's words): a sitting the record does not count says so, neutrally, and
            never «Belum lulus»; putusan() gives the state, never a verdict */}
        {target === "TIDAK_DIHITUNG" || target === "TANPA_HASIL_RESMI" ? (
          <div className="pin-banner pin-target" role="status" data-keadaan={target}>
            <Ikon nama="info" />
            <p><strong>{s(`siklus.putusan.${target}`)}</strong> {s(target === "TIDAK_DIHITUNG" ? "hasil.tidak_dihitung_arti" : "hasil.tanpa_hasil_resmi_arti")}</p>
          </div>
        ) : null}

        {adaSesuatu ? (
          <div className="pin-next">
            {sertifikat && rendersCredential(sertifikat.status as CertificateStatus) ? (
              <div className="pin-nrow">
                <span>
                  <span className="pin-nt">{s("siklus.lihat_sertifikat")}</span>
                  <br />
                  <span className="pin-nw">{mine.title}</span>
                </span>
                <Link className="pin-btn" href={`/belajar/${tugas}/sertifikat`}>
                  {s("siklus.buka")}
                </Link>
              </div>
            ) : null}

            {berjalan.map((k) => (
              <div className="pin-nrow" key={k.tugas.learning_assignment_id}>
                <span>
                  <span className="pin-nt">
                    {k.tugas.subject} · {k.tugas.title}
                  </span>
                  <br />
                  <span className="pin-nw">{s(statusKey(k.posisi) as HleEvent)}</span>
                </span>
                <Link className="pin-btn" href={`/belajar/${k.tugas.learning_assignment_id}`}>
                  {s("siklus.buka")}
                </Link>
              </div>
            ))}

            {terbuka.map((a) => (
              <div className="pin-nrow" key={a.assessment_assignment_id}>
                <span>
                  <span className="pin-nt">{a.title}</span>
                  <br />
                  <span className="pin-nw">
                    {format.number(a.item_count, locale)} {s("siklus.soal")} · {a.node_name}
                  </span>
                </span>
                <Link className="pin-btn" href={`/belajar/asesmen/${a.assessment_assignment_id}`}>
                  {s("siklus.buka")}
                </Link>
              </div>
            ))}
          </div>
        ) : habisBoleh(adaSesuatu, target) ? (
          /* THE HONEST END. This state is designed, not an empty page. AR-C row 5b, Daisy R5-D: never beside a sitting
             the record does not count; its notice above is the whole page then */
          <Bagian id="pin-lanjut-habis" tingkat={2} judul={s(kataHabis(target, jenis).judul as HleEvent)}>
            <div className="pin-tugas">
              <span className="pin-tstatus">{s(kataHabis(target, jenis).isi as HleEvent)}</span>
            </div>
          </Bagian>
        ) : null}

        <KakiPintar />
      </main>
    </>
  );
}
