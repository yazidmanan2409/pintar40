import Link from "next/link";
import { namaBab } from "@/lib/nama-bab";
import Ikon from "@/components/Ikon";
import { redirect } from "next/navigation";
import { t, type HleEvent } from "@/lib/hle";
import { appUrl } from "@/lib/env";
import { currentLocale } from "@/lib/locale";
import { currentViewer } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import * as engine from "@/lib/assessment-engine";
import { tugasSaya } from "@/lib/tugas-saya";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import { peranSaya } from "@/lib/tur-negara";
import { personaPembelajaran } from "@/lib/pembelajaran";
import { BarisLingkup } from "@/components/bukti";
import KartuSertifikat from "@/components/sertifikat/KartuSertifikat";
import LembarA4 from "@/components/sertifikat/LembarA4";
import SalinTautan from "@/components/sertifikat/SalinTautan";
import AksiCetak from "@/components/sertifikat/AksiCetak";
import { PemberitahuanCetak, BarisDitinjauCetak } from "@/components/sertifikat/CetakKeadaan";
import SegarkanKeadaan from "@/components/sertifikat/SegarkanKeadaan";
import type { KonteksSertifikat } from "@/lib/sertifikat-lembar";
import { tinjauanDariBacaan, keadaanSertifikat, type KeadaanTinjauan } from "@/lib/sertifikat-kontrak";
import {
  certificateForSession, myCertificates, institutionNames, replacementFor, issueIfEligible,
  rendersCredential, rendersVerification, layoutFor, tugasSertifikatSaya,
} from "@/lib/sertifikat";
import KakiPintar from "@/components/KakiPintar";
import { judulHalaman } from "@/lib/judul-halaman";
import { namaBerkas } from "@/lib/nama-berkas";
import { zonaSekolah } from "@/lib/zona-sekolah";

export const generateMetadata = judulHalaman("/belajar/[tugas]/sertifikat");

/**
 * The learner's certificate for one learning assignment.
 *
 * FOUR STATES, AND THE DIFFERENCE BETWEEN THEM IS THE DESIGN.
 *
 *   ELIGIBLE     "Sertifikat sedang disiapkan". No QR, no verification link, no
 *                copy action, no print action, no certificate number and no
 *                name-as-issued. Shown while the system's issuance has not yet
 *                sealed the certificate; each load asks it again (V-6a closed,
 *                `issueIfEligible` in src/lib/sertifikat.ts).
 *   ISSUED       the credential, with the QR, the link, print and copy.
 *   REVOKED      the credential beneath a "dicabut oleh penerbit" banner, and
 *                no QR, link, copy or print: a revoked row is a retained
 *                record, not a credential to present. The reason is NOT shown
 *                to the learner beyond that sentence.
 *   SUPERSEDED   the same, beneath a "digantikan" banner whose one primary
 *                action opens the replacement — found by following the chain
 *                through the list read, because the schema has no forward
 *                pointer (see src/lib/sertifikat.ts, fact 2).
 *
 * `my_certificate` DOES NOT FILTER BY STATUS, so the ELIGIBLE binding is
 * applied to its result too, not only to the list's.
 *
 * The A4 sheet is rendered for ISSUED only, and print is where the sheet
 * becomes the page: the shell, the on-screen card, the actions and the well
 * step aside under `@media print` and exactly one A4 leaves the printer with
 * the name from the snapshot (DAISY-36; Daisy's cetak-usulan.css). *
 * WHAT A PRINTER IS GIVEN, BY STATE (CI-1b, L-105; Daisy CI1B-KATA.md):
 *   ISSUED       the sheet, with «Periksa keaslian», the QR and the link;
 *   under review the same sheet, with one fixed line above it (BarisDitinjauCetak);
 *   REVOKED,     never the credential: a notice in its place (PemberitahuanCetak),
 *   SUPERSEDED   with the QR and the link and no name. The on-screen card never
 *                prints, and the banners stay on screen.
 * The state is re-read before «Cetak» prints and whenever the reader returns
 * to the tab (AksiCetak, SegarkanKeadaan).
 */
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function SertifikatTugas({ params, searchParams }: {
  params: Promise<{ tugas: string }>;
  searchParams?: Promise<{ sertifikat?: string }>;
}) {
  const { tugas } = await params;
  // AR-A (L-106; Sharon C2): no id, the chain's current end; an id, that one of the learner's own certificates of this
  // chapter (a replaced certificate's own page), which my_certificate gives only for the session it belongs to
  const dimintaId = (await searchParams)?.sertifikat;
  const pilihan = dimintaId && UUID.test(dimintaId) ? dimintaId : null;
  const viewer = await currentViewer();
  if (!viewer) redirect(`/masuk?lanjut=/belajar/${tugas}/sertifikat`);

  const locale = await currentLocale();
  const s = (k: HleEvent) => t(k, "learner", { locale });

  const db = (await supabaseServer()) as unknown as engine.EngineClient;
  // my_cycle_state answers while the chapter is still assigned to the learner. Once it is not (a new school year
  // carried the class on, or a transfer), the learner's own certificate for this chapter is found through their own
  // sitting (tugasSertifikatSaya, cross-batch 6 Nov), never through today's assignment: it stays theirs to open, issued
  // or revoked. No certificate is issued on that path (it only opens one that exists).
  // read only when needed, and once, whichever asks first
  const sekali = new Map<"lama", Promise<string | null>>();
  const lama = () => {
    if (!sekali.has("lama")) {
      sekali.set("lama", (async () => {
        const milik = await myCertificates();
        const tugasDari = await tugasSertifikatSaya(milik.map((c) => c.session_id));
        return milik.find((c) => tugasDari.get(c.session_id) === tugas)?.session_id ?? null;
      })());
    }
    return sekali.get("lama")!;
  };
  // R-8 (X-2): an id that is neither one of today's assignments nor the chapter of one of the learner's own
  // certificates answers «not found», as every page of this assignment does
  const mine = await tugasSaya(db, tugas, { jugaMilik: async () => (await lama()) !== null });
  const state = mine ? await engine.cycleState(db, tugas).catch(() => null) : null;
  const sessionId = state?.post_in_force ?? (await lama());

  // No session, no certificate, and no way to tell the two apart from here:
  // the same refusal as an assignment that is not this learner's (P7).
  if (!sessionId) return <Refusal locale={locale} />;

  // V-6a closed: a passed, certifying session that has no sealed certificate yet
  // asks the system to issue one on every load (doc 04 §7's retry clause).
  let sesi = sessionId;
  let detail = await certificateForSession(sesi, pilihan).catch(() => null);
  let hasil = await engine.outcome(db, sesi).catch(() => null);
  let passed = hasil?.lulus === true;
  let jawabTerbit: string | null = null;
  if (!pilihan && passed && (!detail || !rendersCredential(detail.status))) {
    jawabTerbit = await issueIfEligible(sesi);
    detail = await certificateForSession(sesi).catch(() => null);
  }
  // AR-A (L-66): when the chapter's latest sitting has no certificate (a retake open, or one not passed), the learner's
  // own certificate of this chapter opens, from its own sitting; so does a replaced certificate a link names
  if (!detail) {
    const milik = await lama();
    const lain = milik && milik !== sesi ? await certificateForSession(milik, pilihan).catch(() => null) : null;
    if (milik && lain) {
      sesi = milik;
      detail = lain;
      hasil = await engine.outcome(db, sesi).catch(() => null);
      passed = hasil?.lulus === true;
    }
  }
  if (pilihan && !detail) return <Refusal locale={locale} />;
  // AR-A (L-44, L-16; Daisy ARA-KATA §2): a finished sitting of the learner's own with no certificate is told what it
  // is, by the one authority the result page uses (keadaanSertifikat): being prepared only while one can still come (a
  // pass the database has not refused: no key yet, a failed seal); otherwise not passed yet (a certifying sitting) or
  // no certificate at all (not certifying, or its evidence is not official, INV-20). An unfinished sitting: the refusal.
  if (!detail && !hasil) return <Refusal locale={locale} />;
  const keadaan = keadaanSertifikat(detail) ?? (passed && jawabTerbit !== "not_eligible" ? "DISIAPKAN" : null);

  const all = await myCertificates();
  const row = detail ? all.find((c) => c.id === detail!.certificate_id) ?? null : null;
  if (row) await layoutFor(row.institution_id);

  // CR-02 (D-078(c), D-077(d)): the school and the course are the certificate's own, sealed when it was prepared, never
  // read from today's school or today's assignment. Before a certificate exists (the pending page) the course is the
  // assignment's, which is what the learner is waiting on.
  const assignment = mine;
  const sealedCourse = detail?.course_title_as_issued
    ? [detail.course_subject_as_issued, detail.course_title_as_issued].filter(Boolean).join(" · ")
    : null;
  const course = sealedCourse ?? (assignment ? namaBab(assignment.subject, assignment.title) : s("sertifikat.judul"));
  const institution = detail?.institution_as_issued
    ?? (row ? (await institutionNames([row.institution_id])).get(row.institution_id) ?? null : null);
  // the certificate's language is fixed at issuance; the page around it stays in the reader's
  const bahasaSertifikat = detail?.language_as_issued === "en" ? "en" : "id";

  const back = (
    <Link className="pin-back pin-noprint" href="/belajar/sertifikat">
      ← {s("sertifikat.kembali")}
    </Link>
  );

  // ---------------------------------------------------------------- ELIGIBLE
  if (!detail || !rendersCredential(detail.status)) {
    return (
      <>
        <CangkangPengalaman locale={locale} current="sertifikat" />
        <main id="isi" tabIndex={-1} className="pin-col">
          {back}
          <section className="pin-pending">
            {keadaan === "DISIAPKAN" ? (
              <>
                <div className="pin-dots" aria-hidden="true"><i /><i /><i /></div>
                <p className="pin-eyebrow">{course}</p>
                <h2>{s("sertifikat.disiapkan.judul")}</h2>
                <p>{s("sertifikat.disiapkan.arti")}</p>
                <p>{s("sertifikat.disiapkan.tenang")}</p>
              </>
            ) : hasil?.bersertifikasi === true && !passed ? (
              <>
                <p className="pin-eyebrow">{course}</p>
                <h2>{s("sertifikat.judul")}</h2>
                <p>{s("sertifikat.belum.arti")}</p>
              </>
            ) : (
              <>
                <p className="pin-eyebrow">{course}</p>
                <h2>{s("sertifikat.tidak_ada.judul")}</h2>
                <p>{s("sertifikat.tidak_ada.arti")}</p>
              </>
            )}
            <div className="pin-actions">
              <Link className="pin-btn" href={`/belajar/${tugas}/hasil`}>
                {s("sertifikat.disiapkan.hasil")}
              </Link>
            </div>
          </section>

          <KakiPintar className="pin-noprint" />
        </main>
      </>
    );
  }

  const issued = rendersVerification(detail.status);
  const verificationUrl = issued
    ? `${appUrl()}/verifikasi/${encodeURIComponent(detail.verification_token)}`
    : null;
  // CI-1b (L-105): the same check address for every state. On screen it is shown for ISSUED only, as before; a revoked
  // or replaced certificate prints it on its notice (the plan of record W4b: the QR and the link print in every state;
  // the token never opens the name)
  const alamatPeriksa = verificationUrl ?? `${appUrl()}/verifikasi/${encodeURIComponent(detail.verification_token)}`;

  const cred = {
    institution,
    nameAsIssued: detail.name_as_issued,
    course,
    predikat: detail.predikat,
    issuedAtIso: detail.issued_at_iso,
    certificateNumber: detail.certificate_number,
    verificationUrl,
    // the owner's ruling (10 Nov): the issue day on the issuing school's clock
    zona: await zonaSekolah(db, row?.institution_id),
  };

  const replacement = row ? replacementFor(row, all) : null;
  // the certificate that replaced this one directly: its issue is the day this one was replaced (Daisy §2)
  const penggantiLangsung = row ? all.find((c) => c.supersedes_certificate_id === row.id) ?? null : null;
  // C1w (O41-19, Daisy §C1·N1, C1-R4): an issued certificate under review says so on its card, in the learner's
  // register; it stays the credential, and «Cetak atau simpan PDF» stays, since its QR resolves to the live status
  // CI-1b, Sharon P1: three states (tinjauanDariBacaan). The screen banner says «under review» only when the read says
  // so; the PRINT never fails open: a review the page cannot rule out (an error, a non-boolean) prints the review line.
  const tinjauan: KeadaanTinjauan = detail.status === "ISSUED" && row
    ? await db.rpc("sertifikat_saya_ditinjau", { p_session: row.session_id }).then((x) => tinjauanDariBacaan(x), () => tinjauanDariBacaan(null))
    : "TIDAK";
  const ditinjau = tinjauan === "YA";
  // AR-A (ruling 96; Daisy ARA-KATA §3, §12, §13): for a certificate whose result was recalculated, three facts under its
  // heading, in counts (never a percentage): the result it was issued on, the result in force, and the school's decision.
  // The same counts-only read as the result page (hasil_koreksi_saya); a failed read adds nothing. None of them prints.
  const koreksi = (detail.status === "ISSUED" || detail.status === "REVOKED")
    ? await db.rpc("hasil_koreksi_saya", { p_session: sesi }).then((x) => (x.error ? null : x.data as FaktaKoreksi | null), () => null)
    : null;
  const tigaFakta = koreksi?.dikoreksi === true && koreksi.asli && typeof koreksi.asli.benar === "number" ? [
    s("sertifikat.fakta.terbit").replace("{b_asli}", String(koreksi.asli.benar)).replace("{t_asli}", String(koreksi.asli.total)),
    ...(typeof koreksi.lulus === "boolean" && typeof koreksi.benar === "number" ? [s("sertifikat.fakta.dihitung_ulang")
      .replace("{b_baru}", String(koreksi.benar)).replace("{t_baru}", String(koreksi.total))
      .replace("{keputusan}", s(koreksi.lulus ? "sertifikat.fakta.keputusan.LULUS" : "sertifikat.fakta.keputusan.BELUM"))]
      // AR-A (Sharon a223bb3c, ruling 112): the read gives no verdict (null) once the sitting's evidence is no longer
      // OFFICIAL: the count alone, no verdict word and no reason (Daisy §16 (a)); the certificate's own state says the rest
      : koreksi.lulus === null && typeof koreksi.benar === "number" ? [s("sertifikat.fakta.dihitung_ulang_jumlah")
      .replace("{b_baru}", String(koreksi.benar)).replace("{t_baru}", String(koreksi.total))] : []),
    ...(detail.status === "ISSUED" && tinjauan === "TIDAK" && koreksi.dikonfirmasi === true ? [s("sertifikat.fakta.dikonfirmasi")] : []),
  ] : [];
  // AR-A (L-106; Daisy §6): the certificate this one replaces, by its own page
  const digantiOlehIni = row?.supersedes_certificate_id ? all.find((c) => c.id === row.supersedes_certificate_id) ?? null : null;

  // CI-1b (L-105; Daisy CI1B-KATA §3): under review, the printed certificate carries one fixed line above it
  const barisDitinjau = tinjauan !== "TIDAK" ? <BarisDitinjauCetak locale={bahasaSertifikat} zona={cred.zona} /> : null;

  // The sheet's accent follows the kind of learning (Daisy §5: plum academic, sage professional learning). NO READ
  // THIS PAGE MAKES SAYS WHICH KIND IT WAS, and the Experience is held never to know it (UX1-AJAR-KONTEKS-01): the
  // certificate's own eleven fields do not carry it, the learner's assignments do not, and a learner reads no course
  // row. So every sheet takes the academic plum, the courses' own default, until the certificate's sealed record
  // carries its accent (registered in the B6C hand-off, not decided here).
  const konteks: KonteksSertifikat = "akademik";
  // DAISY-36(3): the saved PDF's name, in the certificate's language; the course, never the person
  // E-D2-1: the title the saved PDF is named by, made a name every system can hold (namaBerkas)
  const judulBerkas = namaBerkas(t("sertifikat.berkas", "learner", { locale: bahasaSertifikat }).replace("{kursus}", course));

  return (
    <>
      <CangkangPengalaman locale={locale} current="sertifikat" />
      {/* AR-A (Sharon 00:31Z, S21j(b)): the certificate this page shows, which «Cetak» compares before and after its re-read */}
      <main id="isi" tabIndex={-1} className="pin-col" data-sertifikat-tampil={detail.certificate_id}>
        {back}

        {/* AR-A (Sharon §11(1); Daisy ARA-KATA §11): a review the page cannot read claims no state on screen; one quiet
            line stands where the banner would be. Screen only: the print keeps CI-1b's review line (barisDitinjau). */}
        {tinjauan === "TIDAK_TAHU" ? (
          <p className="pin-meta pin-noprint" role="status" data-tinjauan-tidak-terbaca="">{s("sertifikat.status.tidak_terbaca")}</p>
        ) : null}

        {ditinjau ? (
          <div className="pin-banner pin-neutral pin-noprint" role="status" data-ditinjau="">
            <Ikon nama="info" />
            <h2>{s("sertifikat.status.DITINJAU")}</h2>
            <p>{s("sertifikat.ditinjau.arti")}</p>
          </div>
        ) : null}

        {tigaFakta.length > 0 ? (
          <div className="pin-noprint" data-tiga-fakta="">
            {tigaFakta.map((f) => <p key={f} className="pin-intro">{f}</p>)}
          </div>
        ) : null}

        {detail.status === "REVOKED" ? (
          <div className="pin-banner pin-neutral pin-noprint" role="status">
            <Ikon nama="info" />
            <h2>{s("sertifikat.dicabut.judul")}</h2>
            <p>{s("sertifikat.dicabut.arti")}</p>
            <p>{s("sertifikat.dicabut.bantuan")}</p>
          </div>
        ) : null}

        {detail.status === "SUPERSEDED" ? (
          <div className="pin-banner pin-info pin-noprint" role="status">
            <Ikon nama="info" />
            <h2>{s("sertifikat.digantikan.judul")}</h2>
            <p>{s("sertifikat.digantikan.arti")}</p>
            {replacement ? (
              <div className="pin-cta">
                {/* AR-A (L-106; Daisy §6): the holder's own page for the new certificate, never the public check. my_certificate
                    reads it now (Sharon C2: the chain's end, or a named certificate of the same session) */}
                <Link
                  className="pin-btn pin-primary"
                  href={`/belajar/${tugas}/sertifikat?sertifikat=${replacement.id}`}
                >
                  {s("sertifikat.digantikan.buka")}
                </Link>
                <span className="pin-mono">{replacement.certificate_number ?? ""}</span>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* CI-1b (L-105): a revoked or replaced certificate prints this notice IN PLACE OF the certificate (print-only;
            the banner above says the state on screen) */}
        {detail.status === "REVOKED" || detail.status === "SUPERSEDED" ? (
          <PemberitahuanCetak
            keadaan={detail.status === "REVOKED" ? "DICABUT" : "DIGANTIKAN"}
            nomor={detail.certificate_number}
            sekolah={institution}
            terbitIso={detail.issued_at_iso}
            tanggalIso={detail.status === "REVOKED" ? row?.revoked_at ?? null : penggantiLangsung?.issued_at_iso ?? null}
            url={alamatPeriksa}
            locale={bahasaSertifikat}
            zona={cred.zona}
          />
        ) : null}

        {/* the on-screen card never prints: where the sheet is printed (DAISY-36) the sheet is the one copy, and a revoked
            or replaced certificate prints its notice instead (CI-1b) */}
        <div className="pin-noprint">
          <KartuSertifikat cred={cred} locale={bahasaSertifikat} />
        </div>
        {digantiOlehIni ? (
          <p className="pin-meta pin-noprint" data-menggantikan={digantiOlehIni.id}>
            {s("sertifikat.menggantikan").split("{nomor}")[0]}
            <Link href={`/belajar/${tugas}/sertifikat?sertifikat=${digantiOlehIni.id}`}>{digantiOlehIni.certificate_number}</Link>
            {s("sertifikat.menggantikan").split("{nomor}")[1] ?? ""}
          </p>
        ) : null}

        {issued ? (
          <>
            <div className="pin-actions pin-noprint">
              <AksiCetak label={s("sertifikat.cetak")} judulBerkas={judulBerkas} />
              <SalinTautan url={verificationUrl!} locale={locale} />
              {/* AR-A (L-86; Daisy ARA-KATA §8): the check page, one click away; the address stays as text on the card */}
              <a className="pin-btn" href={`/verifikasi/${encodeURIComponent(detail.verification_token)}`}>{s("sertifikat.buka_periksa")}</a>
            </div>

            <div className="pin-head pin-noprint" style={{ marginTop: "var(--space-9)" }}>
              {/* AR-A (L-103; Daisy ARA-KATA §9): the heading, then one line; the preview below is out of the accessibility
                  tree (LembarA4), so a screen reader hears the certificate once */}
              <h2 className="pin-h1 pin-noprint">{s("sertifikat.a4.judul")}</h2>
              <p className="pin-intro pin-noprint">{s("sertifikat.a4.arti")}</p>
            </div>
            {/* CI-1b: under review, the printed certificate carries one fixed line above it (print-only, in the well) */}
            <LembarA4 atas={barisDitinjau}>
              <KartuSertifikat cred={cred} locale={bahasaSertifikat} variant="sheet" konteks={konteks} />
            </LembarA4>
          </>
        ) : null}

        <div className="pin-noprint">
          <BarisLingkup scope={{ institution }} locale={locale} />
        </div>

        {/* pin-noprint: the printed sheet is only the sheet. Its issuer is the school, named in «Diterbitkan oleh»;
            PINTAR appears on it once, as the wordmark in its frozen slot (D-120 Q16, D-160(a)), never as this
            corporate footer. */}
        <KakiPintar className="pin-noprint" />
        <SegarkanKeadaan />
      </main>
    </>
  );
}

/** hasil_koreksi_saya's certifying branch (AR-A, ruling 96): counts and booleans only */
type FaktaKoreksi = {
  dikoreksi?: boolean; benar?: number; total?: number; lulus?: boolean | null; dikonfirmasi?: boolean;
  asli?: { benar: number; total: number } | null;
};

async function Refusal({ locale }: { locale: Awaited<ReturnType<typeof currentLocale>> }) {
  // UX-46: the way back is to the certificates the learner came from, and it says so («Kembali ke Sertifikat»);
  // W2.16 (DAISY-35 item 2): and it speaks to the reader's own context
  const persona = personaPembelajaran(await peranSaya());
  return (
    <>
      <CangkangPengalaman locale={locale} current="sertifikat" />
      <HalamanPenolakan locale={locale} persona={persona} backHref="/belajar/sertifikat" backKey="tolak.kembali_sertifikat" />
    </>
  );
}
