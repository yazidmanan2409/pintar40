import Kosong from "@/components/Kosong";
import { redirect } from "next/navigation";
import { t, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import { currentViewer } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import * as engine from "@/lib/assessment-engine";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import { BarisLingkup } from "@/components/bukti";
import { myCertificates, institutionNames, tugasSertifikatSaya, certificateForSession, type CertificateRow } from "@/lib/sertifikat";
import KakiPintar from "@/components/KakiPintar";
import BarisTautan from "@/components/blok/BarisTautan";
import { petaSesi } from "@/components/sertifikat/asalSertifikat";
import { tinjauanDariBacaan } from "@/lib/sertifikat-kontrak";
import { judulHalaman } from "@/lib/judul-halaman";
import { tanggal } from "@/lib/tanggal";
import { zonaSekolahBanyak } from "@/lib/zona-sekolah";

export const generateMetadata = judulHalaman("/belajar/sertifikat");

/**
 * Sertifikat Anda — the learner's certificate list.
 *
 * THE READ IS THE TEN COLUMNS AND NOTHING ELSE (Q-11); the list lives once, in
 * `LIST_COLUMNS`, and UX1-S1-CERT-COLS-01 greps for it.
 *
 * A row is a link, not a credential: the subject and grade are the eyebrow, the
 * chapter is the title, and the date and status share one meta line — which on
 * a phone is where the status pill joins them. Nothing on this page renders a
 * certificate number, a verification link or a QR code, because a list is a way
 * to choose one, not a way to present one.
 *
 * `status` never reaches the screen as a word: every pill is an HLE key.
 */
export const dynamic = "force-dynamic";

const PILL: Record<CertificateRow["status"], string> = {
  ISSUED: "pin-ok",
  ELIGIBLE: "pin-info",
  REVOKED: "pin-neutral",
  SUPERSEDED: "pin-neutral",
};

export default async function DaftarSertifikat() {
  const viewer = await currentViewer();
  if (!viewer) redirect("/masuk?lanjut=/belajar/sertifikat");

  const locale = await currentLocale();
  const s = (k: HleEvent) => t(k, "learner", { locale });

  const rows = await myCertificates();
  const db = (await supabaseServer()) as unknown as engine.EngineClient;

  // DAISY-40: a row is titled and linked through ITS SESSION, by the read the
  // certificate page itself uses: each of the learner's assignments' Uji
  // Penguasaan session (my_cycle_state), mapped back to that assignment. A row
  // whose assignment this learner can no longer read, or whose session is no
  // assignment's current one, keeps its date and its status and loses only its
  // title. Cross-batch (6 Nov): it is still a link, to the chapter its own
  // sitting belongs to (tugasSertifikatSaya), because the certificate page now
  // opens the learner's own certificate after the chapter stops being assigned
  // (a new school year, a transfer). Only a row with no sitting of theirs is not
  // a link.
  // the owner's ruling (10 Nov): each certificate's day on its issuing school's clock
  // AR-A (L-66): a row is titled through ITS OWN sitting (tugasSertifikatSaya), never through the chapter's latest
  // begun one (my_cycle_state's post_session), which a retake replaces while it is open: the earned certificate kept its
  // date and status and lost its title. The assignment that sitting belongs to, when it is still the learner's, titles it.
  const [institutions, assignments, tugasDari, zonaDari] = await Promise.all([
    institutionNames(rows.map((r) => r.institution_id)),
    rows.length === 0 ? Promise.resolve([]) : engine.myAssignments(db).catch(() => []),
    tugasSertifikatSaya(rows.map((r) => r.session_id)),
    zonaSekolahBanyak(db, rows.map((r) => r.institution_id)),
  ]);
  const bySession = petaSesi(rows.flatMap((r) => {
    const assignment = assignments.find((a) => a.post_test_assignment && a.learning_assignment_id === tugasDari.get(r.session_id));
    return assignment ? [{ assignment, postSession: r.session_id }] : [];
  }));

  // C1w (O41-19, Daisy §C1·N1): an issued certificate under review after its result was recalculated reads «Sedang
  // ditinjau» in place of «Berlaku» (the learner's own read, sertifikat_saya_ditinjau).
  // AR-A (Sharon §11(1); Daisy ARA-KATA §11): the read has three states (tinjauanDariBacaan). Only TIDAK says «Berlaku»;
  // a read that fails claims nothing: no pill, one quiet line in the row.
  const tinjauan = new Map(await Promise.all(rows.filter((r) => r.status === "ISSUED").map(async (r) =>
    [r.id, await db.rpc("sertifikat_saya_ditinjau", { p_session: r.session_id }).then((x) => tinjauanDariBacaan(x), () => tinjauanDariBacaan(null))] as const)));
  const ditinjau = new Set([...tinjauan].filter(([, k]) => k === "YA").map(([id]) => id));
  const institution = rows.length > 0 ? institutions.get(rows[0].institution_id) ?? null : null;
  // Daisy (bcecb425, B12): a certificate whose chapter is no longer assigned keeps its own title, the course sealed on
  // it when it was issued, read by my_certificate (the list's columns stay the ten Q-11 names). Only those rows ask
  const tersegel = new Map((await Promise.all(rows.filter((r) => !bySession.get(r.session_id)).map(async (r) =>
    // AR-A (L-8 sweep, Sharon C4): each row by its own id, so a replaced certificate keeps its own sealed title (the
    // session's read alone now gives the chain's end)
    [r.id, await certificateForSession(r.session_id, r.id).catch(() => null)] as const))));

  return (
    <>
      <CangkangPengalaman locale={locale} current="sertifikat" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <BarisLingkup scope={{ institution }} locale={locale} />

        <div className="pin-head">
          <p className="pin-eyebrow">{s("sertifikat.daftar.eyebrow")}</p>
          <h1 className="pin-h1">{s("sertifikat.daftar.judul")}</h1>
          <p className="pin-intro">{s("sertifikat.daftar.pengantar")}</p>
        </div>

        {rows.length === 0 ? (
          <Kosong jenis="belum" kalimat={s("sertifikat.daftar.kosong")} />
        ) : (
          <div className="pin-list">
            {rows.map((row) => {
              const meta = bySession.get(row.session_id);
              const pill = tinjauan.get(row.id) === "TIDAK_TAHU" ? (
                <span className="pin-meta" data-tinjauan-tidak-terbaca="">{s("sertifikat.status.tidak_terbaca")}</span>
              ) : (
                <span className={`pin-pill ${ditinjau.has(row.id) ? "pin-neutral" : PILL[row.status]}`} data-ditinjau={ditinjau.has(row.id) ? "" : undefined}>
                  {s(ditinjau.has(row.id) ? "sertifikat.status.DITINJAU" : `sertifikat.status.${row.status}` as HleEvent)}
                </span>
              );
              const when =
                row.status === "ELIGIBLE"
                  ? `${s("sertifikat.daftar.selesai")} · ${tanggal(row.issued_at_iso, "baca", locale, zonaDari(row.institution_id))}`
                  : `${s("sertifikat.daftar.terbit")} ${tanggal(row.issued_at_iso, "baca", locale, zonaDari(row.institution_id))}`;
              const isi = (
                <>
                  <span className="pin-eyebrow">
                    {meta ? `${meta.subject} · ${meta.grade}` : (tersegel.get(row.id)?.course_subject_as_issued ?? s("sertifikat.judul"))}
                  </span>
                  <span className="pin-title">{meta?.title ?? tersegel.get(row.id)?.course_title_as_issued ?? s("sertifikat.judul")}</span>
                  {/* Daisy (bcecb425, B12): the status is said once, in the row's meta (it was drawn a second time after it) */}
                  <span className="pin-rowmeta">
                    <span className="pin-num">{when}</span>
                    {pill}
                  </span>
                </>
              );
              const ke = meta?.tugas ?? tugasDari.get(row.session_id);
              return ke ? (
                <BarisTautan key={row.id} href={`/belajar/${encodeURIComponent(ke)}/sertifikat`} dataAttr={{ "data-baris-susun": "" }}>{isi}</BarisTautan>
              ) : (
                <div key={row.id} className="pin-row pin-row-diam">{isi}</div>
              );
            })}
          </div>
        )}

        <KakiPintar className="pin-noprint" />
      </main>
    </>
  );
}
