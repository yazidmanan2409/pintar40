import { jumlahKesempatanMenunggu } from "@/lib/pengerjaan";
import { kataHalaman } from "@/lib/kata-halaman";
import { Fragment } from "react";
import Link from "next/link";
import Kosong from "@/components/Kosong";
import TandaTautan from "@/components/TandaTautan";
import BarisTautan from "@/components/blok/BarisTautan";
import MenungguAnda from "@/components/menunggu/MenungguAnda";
import type { BarisMenunggu } from "@/lib/menunggu";
import Ikon from "@/components/Ikon";
import { t, format, allKeys, hariIniSekolah, type HleEvent } from "@/lib/hle";
import { zonaSekolah, zonaSekolahBanyak } from "@/lib/zona-sekolah";
import { zonaSah, ZONA_SEKOLAH } from "@/lib/hle";
import Penomoran, { UKURAN, halamanDiminta, rentang, satuHalaman, tautanHalaman } from "@/components/koleksi/Penomoran";

// L4 (CR-88): the audit trail's page is the newest 50, the size CR-39 (J1.6) reads; other staff lists are 20 a page
const UKURAN_JEJAK = 50;
/** W2.17: the people pickers offer at most this many, the newest or those a name search finds. */
const UKURAN_ORANG = 50;
import { asalHasil, kalimatHasil, rujukan, catatGalat, hasilBidang } from "@/lib/galat-kontrak";
import FormAksi, { CentangAksi, PilihAksi, RadioAksi, TeksAksi } from "@/components/bentuk/FormAksi";
import SimpanIsian from "@/components/SimpanIsian";
import { nilaiSkema } from "@/lib/kesehatan-skema";
import KartuKesehatan, { type KeadaanKesehatan } from "@/components/konfigurasi/KartuKesehatan";
import { currentViewer, isSystemAdmin } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import {
  daftarkanPesertaAction, grantRoleAction, hentikanSekarangAction, jadwalkanPemeliharaanAction, pindahKelasAction,
  akhiriPendaftaranAction, daftarkanKembaliAction, perpanjangPeranAction, revokeRoleAction, saveReportTemplateAction, tarikPengumumanAction, terbitkanPengumumanAction,
  tetapkanBatasAction, transferAuthorizeAction, transferExecuteAction, transferRejectAction, transferRequestAction,
  tunjukAdminPertamaAction, ubahPemeliharaanAction, perpanjangPemeliharaanAction, tempatkanMuridAction, aturZonaWaktuAction } from "./actions";
import { adaAdminSekolah, calonAdminPertama } from "@/lib/admin-pertama";
import { pelajaranDanBatas } from "@/lib/batas-ketuntasan";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import { currentLocale } from "@/lib/locale";
import NavKonfigurasi from "@/components/konfigurasi/NavKonfigurasi";
import { alasanAudit, hasilRun, hitungKeputusan, kataAksiAudit, kataTabelAudit, kelasBarisRun, lipatKenaikan, orangBarisRun, petaEnrolmen, runId, tahunRun } from "@/lib/jejak-audit";
import { UKURAN_ANAK_RUN, bacaAnakRun, hitungAnakRun, tautanRun, tautanTutupRun } from "@/lib/jejak-run";
import { kelasDenganTahun, tahunPendek } from "@/lib/kenaikan";
import { konteksHalaman } from "@/lib/konteks-server";
import { melayani } from "@/lib/konteks";
import { redirect } from "next/navigation";
import { KELOMPOK_KONFIGURASI, adalahBagian, alamatBagian, bagianDariParameter } from "@/lib/bagian-konfigurasi";
import TerusBagian from "@/components/konfigurasi/TerusBagian";
import PeranSayaBerakhir from "@/components/peran/PeranSayaBerakhir";
import { HARI_PERINGATAN, hariSetelah, type PeranBerakhir } from "@/lib/peran-kontrak";
import { bacaStruktur } from "@/lib/struktur";
import { tahunAjaranPada } from "@/lib/struktur-kontrak";
import PanelStruktur from "@/components/struktur/PanelStruktur";
import TombolKirim from "@/components/TombolKirim";
import TanggalDenganGema from "@/components/bentuk/TanggalDenganGema";
import { jam, kataZona, tanggal, type BentukTanggal } from "@/lib/tanggal";
import BarisHasil from "@/components/BarisHasil";
import { sekolahPendataan } from "@/lib/pendataan";
import { sekolahDipilih, sekolahDitawarkan } from "@/components/sekolah";
import { asalPindah, muridDiKelas, namaKelas, tujuanPindah } from "@/lib/pindah-kelas";
import { jumlahAdminSekolah, persiapanSekolah, type PeranTerbaca } from "@/lib/persiapan-sekolah";
import { lingkupPeran } from "@/lib/lingkup-peran";
import { alamatCatatan, formulirPeserta, tempatCatatan } from "@/lib/pengembangan";
import { kunciKodeLaporan, kunciStatusLaporan, langkahBerikut, laporanTriase, type KodeLaporan } from "@/lib/lapor-masalah";
import { pindahkanLaporanAksi } from "@/app/lapor/actions";
import FokusPeringatan from "@/components/FokusPeringatan";
import { bolehPerpanjang, daftarKelola, jamPenuh, KODE_ALASAN, kodeAlasan, KONFIRMASI_HENTIKAN, kunciAkhiriTanya, kunciAlasan, waktuSekolah } from "@/lib/pemeliharaan";
import { judulHalaman } from "@/lib/judul-halaman";
import { transferMintaAction, transferTerimaAction } from "./actions";
import KonfirmasiBahaya from "@/components/KonfirmasiBahaya";
import KenaikanKelas, { type ParamKenaikan } from "@/components/kenaikan/KenaikanKelas";
import { isi } from "@/lib/isi";

/** E3 «Akhiri pendaftaran»: the reasons a school records here (akhiri_pendaftaran's list; Daisy's, owner-approved). */
const ALASAN_AKHIRI = ["GRADUATED", "WITHDRAWN", "TRANSFER_EXTERNAL", "MOVED_ABROAD", "DECEASED", "OTHER"] as const;

export const generateMetadata = judulHalaman("/konfigurasi");

/**
 * Super Admin & Configuration Studio — shell (FABLE-01 §10).
 * Gated server-side by the database's own authority (role assignments via
 * RLS/RPC), never by the display role alone. A lower role receives a clean,
 * calm refusal — never a broken partial render. Panels for later phases are
 * empty placeholders; nothing is faked into them.
 *
 * Phase-1 surfaces wired here call only RPCs and tables that already exist:
 * period rollover, transfer request/authorize/execute/reject (policy hooks
 * only — OD-9), role grant/revoke and the audit reader. Every read is the
 * signed-in user's own RLS view.
 *
 * D-093 O3 (owner ruling, 3 Oct): no control here claims an operational change
 * PINTAR does not enforce. «Mode pemeliharaan», «Kunci pendaftaran» and the
 * feature-flag form were saved and audited but read by nothing, so they are
 * gone from this page. Their tables stay; #148 builds the real maintenance
 * control when its behaviour exists.
 */

/** the emergency stop's confirmation phrase is one fixed Indonesian token in both languages: under another language it is marked lang="id" so a screen reader says it as Indonesian (Daisy's ruling) */
const FRASA_HENTI = "HENTIKAN SEKARANG";
const tandaiFrasa = (teks: string, locale: string) => (locale === "id" || !teks.includes(FRASA_HENTI)
  ? teks : teks.split(FRASA_HENTI).flatMap((bagian, i) => (i === 0 ? [bagian] : [<span key={i} lang="id">{FRASA_HENTI}</span>, bagian])));
const short = (id: string | null | undefined) => (id ? id.slice(0, 8) : "—");
// L4 (CR-85, investigation §E item 15): a name this reader cannot resolve shows the dash, never a fragment of an id
const TANPA_NAMA = "\u2014";
// FD-4: each person's name travels with the row that names them (the foreign key says which person)
const KOLOM_PINDAH = "id, person_id, from_institution_id, to_institution_id, status, reason, created_at, requested_by_institution, to_academic_period_id, persons!transfers_person_id_fkey(display_name)";
/** L4 finding 6: roles drawn a page at a time (the size the audit trail uses) */
const UKURAN_PERAN = 50;
const KOLOM_PERAN = "id, person_id, role, scope_node_id, institution_id, valid_until, revoked_at, persons!role_assignments_person_id_fkey(display_name)";
const namaDari = (v: unknown): string | null => {
  const o = (Array.isArray(v) ? v[0] : v) as { display_name?: unknown } | null | undefined;
  return typeof o?.display_name === "string" ? o.display_name : null;
};
const tautanTempat = "pin-sendiri text-ink-2 underline underline-offset-4 hover:text-ink-1";

const card = "rounded-[var(--radius-2)] border border-line-1 bg-surface-1 p-4";
const field = "pin-input"; // D-138 step 4d/4f: the v3 Field (44 px, the 3:1 outline), not a Tailwind look-alike
const button = "pin-btn justify-self-start"; // D-138 step 4d/4f: the v3 Button (44 px, its states), at its own width in a grid
// D-140 (review RV-17): one primary action per form (its own verb), and the platform's emergency stop drawn as
// destructive; every other action (look, check, withdraw, refuse, revoke) stays the secondary Button
const primer = "pin-btn pin-primary justify-self-start";
const bahaya = "pin-btn pin-str-bahaya justify-self-start";
const label = "grid gap-1 text-sm text-ink-2";

/** The three reports PINTAR defines. The table's own CHECK is the authority. */
const STANDARD_REPORTS = ["class_learning_intelligence", "institution_learning_intelligence", "learner_result"] as const;
/** The report titles a template may carry, chosen by their words (D-140(c)). */
const JUDUL_LAPORAN = ["laporan.institusi.judul", "laporan.kelas.judul"] as const;

type MetricDefinition = {
  metric_id: string;
  label_key: string;
  scope: string;
  allowed_visualizations: string[];
  deprecated: boolean;
};

type SearchParams = Promise<{
  bagian?: string; hasil?: string; kode?: string; ref?: string; n?: string; sekolah?: string; periksa?: string; dari?: string; lapor?: string;
  /** E-K4: the report row a move answers (checked against the rows on this page). */
  baris?: string;
  /** S2a: the NAME of the field a refusal is about, from the form's own closed list (never a typed value) */
  bidang?: string;
  // W2.15 (F-10): the directory search, a plain GET
  cari_sekolah?: string;
  cari_orang?: string;
  // #148: the first step of scheduling, asked by a plain GET so the second step can show what the window would meet
  pm_cek?: string; pm_platform?: string; pm_sekolah?: string | string[]; pm_mulai?: string; pm_selesai?: string; pm_kelas?: string | string[]; panjang?: string; pp_selesai?: string;
  // A2b (Daisy, BL-1), S2a: the selection a refused maintenance form needs drawn again (ids, flags, strict dates); what was typed comes back from the tab (SimpanIsian), never from the address
  pm_umumkan?: string;
  pu_platform?: string; pu_sekolah?: string | string[]; pu_terbit?: string; pu_sampai?: string;
  // A2a (Daisy A1): the emergency form's class step, a plain GET: the one school, then its classes
  hk_sekolah?: string; hk_kelas?: string | string[];
  // D-101 (2): «Admin sekolah» named on Peran & akses, waiting for its second press
  angkat?: string; lingkup?: string; sampai?: string; pertama?: string;
  /** B1: the record whose one action is open in place (its row shows its short form), one at a time. */
  ubah?: string;
  /** B0: the role whose renewal form is open on «Peran & akses» (one at a time, in the address). */
  perpanjang?: string;
  // L4 (CR-88): the page of each bounded list
  hal_pindah?: string; hal_jejak?: string; hal_peran?: string; hal_sekolah?: string; hal_lapor?: string;
  hal_jendela?: string; hal_pengumuman?: string;
  /** Sharon's paging ruling (10 Nov): the year-end run whose related rows are open, and their sub-page. */
  run?: string; hal_run?: string;
  /** E-K4: which form of a section sent the result (asalHasil validates it). */
  asal?: string;
  /** E3: the learner's row whose «Akhiri pendaftaran» panel is open. */
  akhiri?: string;
} & ParamKenaikan>;

export default async function Konfigurasi({ searchParams, params }: { searchParams: SearchParams; params?: Promise<{ bagian?: string }> }) {
  // A2b D3 (Daisy, A2B-PERPANJANG-KATA §1): the extend's two result sentences place the row's end («pukul {jam} {zona}»),
  // the new one once extended, the current one when the new end was not later. The page's own copy reader is the
  // module's, filling that one token pair from the row acted on (set below, once it is read) for this request only.
  const isiPm: { jam: string | null } = { jam: null };
  // S2a (the English sweep): every word of the page is read in the reader's language, from the first line on
  const locale = await currentLocale();
  const s = (event: HleEvent) => { const v = t(event, "staff", { locale }); return isiPm.jam ? isi(v, { jam_zona: isiPm.jam }) : v; };
  // The viewer (DAISY-02/03); their roles are read by the shared navigation (NavKonfigurasi, R-10).
  const viewer = await currentViewer();
  const pemilik = viewer?.personId ?? "";
  const roleLabel = (r: string) => (["EDUCATOR", "HEAD_OF_DEPARTMENT", "DEAN", "INSTITUTION_ADMIN", "SYSTEM_ADMIN"].includes(r) ? s(`role.${r}` as HleEvent) : TANPA_NAMA);
  const transferLabel = (st: string) => (["REQUESTED", "AUTHORIZED", "EXECUTED", "REJECTED", "CANCELLED"].includes(st) ? s(`transfer.${st}` as HleEvent) : TANPA_NAMA);
  /** A standard report's or a visualization's words; an unknown value says nothing rather than its code. */
  const kataLaporan = (jenis: "standar" | "tampilan", v: string) =>
    allKeys().includes(`laporan.${jenis}.${v}` as HleEvent) ? s(`laporan.${jenis}.${v}` as HleEvent) : TANPA_NAMA;
  const supabase = await supabaseServer();
  const sp = await searchParams;
  // B1 (D-166(a)): the index (/konfigurasi) or one section's page (/konfigurasi/<section>), the same page drawn either
  // way. E-B1-1: an older address naming a section (`?bagian=…`, every action's result before B1) goes to its page
  // with every parameter it carried; a page for no section goes to the index.
  const bagianDiminta = params ? (await params).bagian ?? null : null;
  if (bagianDiminta !== null && !adalahBagian(bagianDiminta)) redirect("/konfigurasi");
  const bagianIni = bagianDiminta && adalahBagian(bagianDiminta) ? bagianDiminta : null;
  const keBagian = bagianIni === null ? bagianDariParameter(sp) : null;
  if (keBagian !== null) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of Array.isArray(v) ? v : v === undefined ? [] : [v]) q.append(k, x);
    redirect(alamatBagian(keBagian, q));
  }
  const jalanIni = bagianIni ? alamatBagian(bagianIni) : "/konfigurasi";

  // Authority: SYSTEM_ADMIN, or INSTITUTION_ADMIN over at least one institution.
  const [isSys, { data: adminAssignments }] = await Promise.all([
    // BOB18-A01: the request-cached isSystemAdmin() (src/lib/auth.ts), so a page and its NavKonfigurasi ask once; same answer (data === true)
    isSystemAdmin(),
    supabase.from("role_assignments").select("institution_id, role, valid_until").eq("role", "INSTITUTION_ADMIN").is("revoked_at", null)
      .gt("valid_until", new Date().toISOString()),
  ]);
  const adminInstitutionIds = Array.from(new Set((adminAssignments ?? []).map((r) => r.institution_id).filter(Boolean))) as string[];
  const authorized = isSys === true || adminInstitutionIds.length > 0;

  if (!viewer || !authorized) {
    // S0.5: the ONE refusal page. `authorized` above is unchanged.
    return (
      <HalamanPenolakan
        messageKey="config.refused"
        persona="staff"
        locale={await currentLocale()}
        backHref="/"
        backKey="galat.beranda"
      />
    );
  }

  // L3 (CR-83; D-127 Q2, Q11; D-132 C7): KONFIGURASI IS THE WORKING CONTEXT'S. Mengelola · a school: that school's
  // structure, people, roles, reports and audit, and nothing of another, whoever the reader is (an Admin platform
  // included: platform-wide authority does not imply platform-wide presentation). Mengelola · «Seluruh platform»: the
  // deliberately platform-wide parts alone (the system check, platform maintenance, the platform's audit, every
  // school's problem reports, Admin platform's own grants); the school-shaped sections are not drawn. The gate above
  // is unchanged and the database decides every act. An evaluation persona keeps the page as it was (C10).
  const kh = await konteksHalaman();
  const lama = kh === "TANPA_KONTEKS";
  const platformKonteks = !lama && kh?.platform === true;
  const platformIni = lama ? isSys === true : platformKonteks && isSys === true;
  const sekolahIni: string[] = lama ? adminInstitutionIds : kh && !kh.platform && kh.tempat ? [kh.tempat] : [];
  const dikelola = (id: string) => (lama && isSys === true) || sekolahIni.includes(id);
  const satuSekolah = !lama && sekolahIni.length === 1 ? sekolahIni[0] : null;
  const adminPlatformDiSekolah = !lama && isSys === true && kh !== null && !kh.platform && kh.peran.includes("SYSTEM_ADMIN");

  // A school administrator's enrolments and audit trail are their own schools'. The policies return exactly those
  // rows (has_scope('INSTITUTION_ADMIN', ...) holds only for a school the viewer administers), but asked without the
  // schools named the database checks the policy on every row of every school, and the cost grows with the whole
  // platform's history. Named, it reads the (institution_id, ...) indexes. Measured as gs-001's administrator on
  // staging (whole-system efficiency audit, 2 Oct): the audit trail 1,979 ms -> 15 ms, the enrolments 490 -> 6 ms,
  // the same rows. The platform administrator's reads are unchanged.
  // BOB-45: member_kind (a computed field) says whether an enrolment is a learner's or a professional-learning
  // participant's; the transfer picker lists learners' only
  //
  // FD-4 (CR-89): NOTHING HERE GROWS WITH THE PLATFORM. A school's context reads that school's rows; «Seluruh platform»
  // reads no school-shaped rows at all (it draws no school-shaped section); only an evaluation persona keeps the
  // platform-wide reads it had (C10). And each person's name comes back WITH the row that names them, under the same
  // row security as before, instead of a second request listing every id, whose address outgrew what the server
  // accepts at platform scale (staging's 400s, and every name an 8-character fragment).
  const semuaSekolah = lama && isSys === true;
  const halSekolah = halamanDiminta(sp.hal_sekolah);
  const halLapor = halamanDiminta(sp.hal_lapor);
  const halJendela = halamanDiminta(sp.hal_jendela);
  const halPengumuman = halamanDiminta(sp.hal_pengumuman);
  const tanpaBaris = Promise.resolve({ data: [] as never[] });
  // W2.17 (FD-4 at 10× staging): the enrolments the two people pickers offer are a page of at most UKURAN_ORANG, the
  // newest, or those whose name holds what was searched (cari_orang), read by school_people_page (migration
  // 20261230100000). Through the enrolments policy, which runs on every enrolment a school ever had before ACTIVE can
  // prune, a school of 13,300 ran past the statement timeout even for a page of 50, and the page drew both pickers empty.
  const cariOrang = typeof sp.cari_orang === "string" ? sp.cari_orang.trim().replace(/\s+/g, " ").slice(0, 80) : "";
  const enrolmen = (sekolah: string[] | null) => supabase
    .rpc("school_people_page", { p_institutions: sekolah, p_search: cariOrang.length >= 2 ? cariOrang : null, p_limit: UKURAN_ORANG })
    .then(({ data, error }) => ({
      error,
      data: ((data ?? []) as Array<{ id: string; person_id: string; institution_id: string; academic_period_id: string;
        status: string; member_kind: string; display_name: string }>)
        .map(({ display_name, ...e }) => ({ ...e, persons: { display_name } })),
    }));
  const jejak = supabase.from("audit_log").select("id, at, action, target_table, target_id, institution_id, build_sha, actor_person_id, summary");

  const [
    { data: institutionsDibaca }, { data: periodsDibaca }, { data: nodes }, { data: enrollments }, { data: transfers },
    { data: assignments }, { data: audit }, { data: lint, error: lintError }, { data: env },
    { data: awaiting }, [{ data: reportTemplates }, { data: templateMetrics }, { data: metricDefs }],
  ] = await Promise.all([
    satuSekolah
      ? supabase.from("institutions").select("id, name, slug, is_synthetic, is_active, tenant_kind, zona_waktu").eq("id", satuSekolah)
      // W2.10 (Batch 4; CR-49, CAP-10): «Seluruh platform» lists the schools a page at a time, never every school at once
      : platformKonteks
        ? supabase.from("institutions").select("id, name, slug, is_synthetic, is_active, tenant_kind, zona_waktu").order("name").order("id")
            .range(...rentang(halSekolah))
        : supabase.from("institutions").select("id, name, slug, is_synthetic, is_active, tenant_kind, zona_waktu").order("name"),
    satuSekolah
      ? supabase.from("academic_periods").select("id, institution_id, name, starts_on, ends_on").eq("institution_id", satuSekolah).order("starts_on")
      // W2.10: in «Seluruh platform» the school years of the page's schools alone, read below
      : platformKonteks
        ? tanpaBaris
        : supabase.from("academic_periods").select("id, institution_id, name, starts_on, ends_on").order("starts_on"),
    satuSekolah
      ? supabase.from("org_nodes").select("id, institution_id, kind, name, academic_period_id, is_active, jalur").eq("institution_id", satuSekolah).order("name")
      : platformKonteks
        ? tanpaBaris
        : supabase.from("org_nodes").select("id, institution_id, kind, name, academic_period_id, is_active, jalur").order("name"),
    semuaSekolah ? enrolmen(null) : sekolahIni.length > 0 ? enrolmen(sekolahIni) : tanpaBaris,
    satuSekolah
      ? supabase.from("transfers").select(KOLOM_PINDAH)
          .or(`from_institution_id.eq.${satuSekolah},to_institution_id.eq.${satuSekolah}`).order("created_at", { ascending: false }).limit(50)
      : platformKonteks
        ? tanpaBaris
        : supabase.from("transfers").select(KOLOM_PINDAH).order("created_at", { ascending: false }).limit(50),
    (satuSekolah
      ? supabase.from("role_assignments").select(KOLOM_PERAN).eq("institution_id", satuSekolah)
      : platformKonteks
        ? supabase.from("role_assignments").select(KOLOM_PERAN).eq("role", "SYSTEM_ADMIN")
        : supabase.from("role_assignments").select(KOLOM_PERAN))
      // L4 finding 6: a stable order (id breaks a tie in created_at), so a page boundary never repeats or drops a role
      .is("revoked_at", null).order("created_at", { ascending: false }).order("id"),
    // L4 (CR-88): one page of the trail at a time, the newest first, never a fixed 50 with no way past them
    // (the newest 50 a page, as CR-39 / J1.6 has read them since the audit reader was built; then the next 50)
    // W6.2 (U-PERF, staging 5 Nov): since B1 only «Jejak audit»'s own page draws the trail, so only that page reads it.
    // Read on every render, it was the slowest request of every Konfigurasi page (2,271 ms for the synthetic school's
    // admin, journey run 42105894283), and the reads after the batch waited for it
    bagianIni !== "audit"
      ? tanpaBaris
      // and one school is named with eq, not in: PostgREST sends a prepared statement, and its generic plan for
      // `institution_id = any($1)` cannot use (institution_id, at desc)'s order, so it read all 6,386 of the school's rows,
      // the row policy on each, to keep 51 (2,538 ms); `= $1` stops at the page (21 ms). Read-only EXPLAIN, staging
      // Sharon's paging ruling (10 Nov): paged by entries, a year-end run's related rows taking no slot (its own
      // promotion.applied row stands for it; they are counted and read under it, src/lib/jejak-run.ts)
      : (platformIni ? jejak : satuSekolah ? jejak.eq("institution_id", satuSekolah) : jejak.in("institution_id", sekolahIni))
          .or("run_id.is.null,action.eq.promotion.applied")
          .order("at", { ascending: false }).order("id")
          .range(...rentang(halamanDiminta(sp.hal_jejak), UKURAN_JEJAK)),
    // BOB-18 (D-046): the schema lint runs when an operator asks for it, never
    // on an ordinary load -- it reads the whole catalogue, and every sign-in of
    // the platform admin lands here.
    platformIni && sp.periksa === "skema" ? supabase.rpc("platform_schema_lint") : Promise.resolve({ data: null, error: null }),
    platformIni ? supabase.from("platform_environment").select("environment").maybeSingle() : Promise.resolve({ data: null }),
    // FINAL DELTA 2. The people the three sources above cannot reach: no active
    // role, no enrolment, no transfer. The platform administrator asks the
    // platform's list, which refuses everyone else (the school administrator's
    // asking was 338 refusals in U-PERF's 30-session run on staging).
    // BOB-20 (D-048): a school administrator asks each school they administer
    // for its own list -- the people it has recorded who hold nothing there
    // yet, such as a newly recorded teacher. The database decides again who
    // may ask; a school it refuses simply adds nobody.
    // BOB19-K01 (the owner's ruling, 8 Oct, Option B): a school's context never shows the platform's list; its first
    // administrator is appointed by «Menunjuk admin sekolah pertama» below, the one exception (src/lib/admin-pertama.ts)
    Promise.all([
      platformIni ? supabase.rpc("persons_awaiting_first_role") : Promise.resolve({ data: [] }),
      ...(platformIni ? [] : sekolahIni.map((sekolah) => supabase.rpc("persons_awaiting_first_role_at", { p_institution: sekolah }))),
    ]).then((jawaban) => ({ data: jawaban.flatMap((j) => (j.data ?? []) as Array<{ person_id: string; display_name: string }>) })),
    // W8-02. The institution's own templates, and the catalogue they may select
    // from. Both are ordinary reads under this viewer's own RLS: the template
    // rows are their school's, and the catalogue is PINTAR's, readable by anyone
    // signed in and writable by nobody through this surface.
    // BOB-18 (e): read beside everything above rather than after it, so the
    // page a save returns to costs one round trip here instead of three.
    Promise.all([
      supabase.from("report_templates").select("id, institution_id, template_version, standard_report, title_key").order("title_key"),
      supabase.from("report_template_metrics").select("template_id, metric_id, ordinal, visualization").order("ordinal"),
      (async (): Promise<{ data: MetricDefinition[] }> => {
        const liveCatalogue = (await supabase.rpc("current_metric_catalogue")).data as string | null;
        if (!liveCatalogue) return { data: [] };
        const { data } = await supabase.from("metric_definitions")
          .select("metric_id, label_key, scope, allowed_visualizations, deprecated")
          .eq("catalogue_version", liveCatalogue).eq("deprecated", false).order("metric_id");
        return { data: (data ?? []) as MetricDefinition[] };
      })(),
    ]),
  ]);

  // W2.10: one page of schools in «Seluruh platform» (one row more was read, so the next page's existence is known), and
  // the school years of those schools alone
  const lagiSekolah = platformKonteks && (institutionsDibaca ?? []).length > UKURAN;
  const institutions = platformKonteks ? (institutionsDibaca ?? []).slice(0, UKURAN) : institutionsDibaca;
  const { data: periodsHalaman } = platformKonteks && (institutions ?? []).length > 0
    ? await supabase.from("academic_periods").select("id, institution_id, name, starts_on, ends_on")
        .in("institution_id", (institutions ?? []).map((i) => i.id)).order("starts_on")
    : { data: null };
  const periods = platformKonteks ? (periodsHalaman ?? []) : periodsDibaca;

  // DAISY-05. The school whose structure is shown: an active, real school the
  // reader administers -- never the national library, whose name sorts first
  // (audit S7b) -- the one asked for if it is on offer, else the first. Its
  // read starts now and runs beside the reads below; `school_structure`
  // decides again who may see it.
  const sekolahKu = sekolahDitawarkan(institutions ?? [], dikelola);
  const sekolahStruktur = sekolahDipilih(sekolahKu, sp.sekolah);
  const bacaanStruktur = sekolahStruktur ? bacaStruktur(sekolahStruktur.id) : Promise.resolve(null);
  // DAISY-07 (B6b): the school's own root node, for its school summary
  const bacaanAkar = sekolahStruktur
    ? supabase.from("org_nodes").select("id").eq("institution_id", sekolahStruktur.id).eq("kind", "INSTITUTION").limit(1).maybeSingle()
    : Promise.resolve({ data: null });

  const awaitingPersons = Array.from(new Map(((awaiting ?? []) as Array<{ person_id: string; display_name: string }>)
    .map((p) => [p.person_id, p])).values());

  // Names for the people this viewer may see (RLS decides who that is), each read with its row (FD-4)
  const persons = Array.from(new Map([...(enrollments ?? []), ...(transfers ?? []), ...(assignments ?? [])]
    .map((r) => [String(r.person_id), namaDari(r.persons)] as const)
    .filter((x): x is readonly [string, string] => typeof x[1] === "string")).entries())
    .map(([id, display_name]) => ({ id, display_name }));
  const personName = new Map(persons.map((p) => [p.id, p.display_name]));
  // L4 (the Second Eye's finding 5): the transfers LIST is its own read, a page at a time, so every transfer is reachable;
  // the newest 50 read above still feed the people the roles form knows, as before.
  // Each listed transfer names its person from its own row and its schools from the read below (the re-review's N1)
  const halPindah = halamanDiminta(sp.hal_pindah);
  const { data: pindahHalaman } = satuSekolah
    ? await supabase.from("transfers").select(KOLOM_PINDAH)
        .or(`from_institution_id.eq.${satuSekolah},to_institution_id.eq.${satuSekolah}`).order("created_at", { ascending: false }).order("id")
        .range(...rentang(halPindah))
    : platformKonteks
      ? { data: [] as NonNullable<typeof transfers> }
      : await supabase.from("transfers").select(KOLOM_PINDAH).order("created_at", { ascending: false }).order("id").range(...rentang(halPindah));
  const daftarPindah = (pindahHalaman ?? []).slice(0, UKURAN);
  // E5 (L-38): what each AUTHORIZED transfer allows THIS reader, from the database's own read (transfer_actions: codes only, the side decided there from the
  // reader's authority): the sending side is told the true cause, the receiving side only that it cannot be carried out. The page holds no copy of the rule.
  const tindakanPindah = new Map<string, string>();
  await Promise.all(daftarPindah.filter((x) => x.status === "AUTHORIZED").map(async (x) => {
    const { data, error } = await supabase.rpc("transfer_actions", { p_transfer: x.id });
    const kode = !error && Array.isArray(data) && typeof data[0] === "string" ? data[0] : null;
    if (kode) tindakanPindah.set(x.id, kode);
  }));
  // W2.15 (Batch 4, F-10 / D-152(c)): in a school's context the destination is found in the directory by its exact name
  // or code (cari_sekolah_tujuan: name and code only, every search audited), and the school's incoming requests are
  // accepted into one of its own school years (pindah_masuk, transfer_terima)
  const cariSekolah = typeof sp.cari_sekolah === "string" ? sp.cari_sekolah.trim().slice(0, 120) : "";
  const { data: sekolahDitemukan, error: galatCari } = satuSekolah && cariSekolah
    ? await supabase.rpc("cari_sekolah_tujuan", { p_kata: cariSekolah })
    : { data: null, error: null };
  const tujuanDitemukan = ((Array.isArray(sekolahDitemukan) ? sekolahDitemukan : []) as Array<{ institution_id: string; nama: string; kode: string | null }>)
    .filter((x) => x.institution_id !== satuSekolah);
  const { data: masukData } = satuSekolah ? await supabase.rpc("pindah_masuk", { p_sekolah: satuSekolah }) : { data: null };
  const masukSemua = (Array.isArray(masukData) ? masukData : []) as Array<{
    transfer_id: string; nama_murid: string; dari_sekolah: string; dari_kode: string | null; alasan: string | null; diminta_pada: string;
    keadaan: string;
  }>;
  // the requests to accept; and, for every incoming transfer, the learner's name the receiving school may read before
  // the transfer is executed (pindah_masuk), so an accepted transfer is executed by name, never as «—»
  const pindahMasuk = masukSemua.filter((m) => m.keadaan === "REQUESTED");
  const namaMasuk = new Map(masukSemua.map((m) => [m.transfer_id, m.nama_murid] as const));
  const lagiPindah = (pindahHalaman ?? []).length > UKURAN;
  // L4 finding 6 (CR-88): Peran & akses draws one page of roles, each with its revoke form; the read stays whole,
  // because the school's readiness and its count of admins below are taken from every active role
  const halPeran = halamanDiminta(sp.hal_peran);
  const { isi: daftarPeran, lagi: lagiPeran } = satuHalaman(assignments ?? [], halPeran, UKURAN_PERAN);
  const namaPindah = new Map(daftarPindah.map((x) => [String(x.person_id), namaDari(x.persons)] as const)
    .filter((x): x is readonly [string, string] => typeof x[1] === "string"));
  // L4 (CR-85): a transfer names the other school too; in a school's context only that school was read above
  // W2.10: and the trail names its schools, which in «Seluruh platform» are no longer all read above
  const sekolahPindah = [...new Set([...([...(transfers ?? []), ...daftarPindah] as Array<{ from_institution_id: string; to_institution_id: string }>)
    .flatMap((x) => [x.from_institution_id, x.to_institution_id]),
    ...((audit ?? []) as Array<{ institution_id: string | null }>).map((r) => r.institution_id).filter((x): x is string => !!x)])]
    .filter((id) => !(institutions ?? []).some((i) => i.id === id));
  const { data: sekolahLain } = sekolahPindah.length > 0
    ? await supabase.from("institutions").select("id, name").in("id", sekolahPindah)
    : { data: [] as Array<{ id: string; name: string }> };
  const institutionName = new Map([...(institutions ?? []), ...(sekolahLain ?? [])].map((i) => [i.id, i.name]));
  // L4 (CR-85, §E item 13): a metric and a report title in PINTAR's own words, from the key the catalogue already
  // carries (label_key, title_key); the metric id stays beside it, secondary
  const kunciSalinan = new Set<string>(allKeys());
  const kata = (k: string | null | undefined) => (k && kunciSalinan.has(k) ? s(k as HleEvent) : null);
  const namaMetrik = new Map(((metricDefs ?? []) as MetricDefinition[]).map((d) => [d.metric_id, kata(d.label_key)]));
  const periodName = new Map((periods ?? []).map((p) => [p.id, p.name]));
  const nodeName = new Map((nodes ?? []).map((n) => [n.id, `${n.name}`]));
  // D-101 (2): a School Admin's «Admin sekolah» comes back here once, to be confirmed by a second press; the
  // database decides again on that press (role_assignments_guard: at the school itself, a person the school has)
  const uuidSah = (v: string | undefined) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v ?? "");
  // B1 §1 «Records»: a record's one action opens in place, one row at a time, carried in the address so no client state
  // is needed and a reload keeps it; the link that opens it and «Batal» keep the school and the list's page
  const ubah = uuidSah(sp.ubah) ? sp.ubah! : null;
  const tautanUbah = (id: string | null, jangkar: string) => {
    const q = new URLSearchParams();
    for (const k of ["sekolah", "hal_peran", "hal_lapor", "hal_pindah", "hal_jendela", "hal_pengumuman"] as const) if (typeof sp[k] === "string" && sp[k]) q.set(k, sp[k]!);
    if (id) q.set("ubah", id);
    return `${jalanIni}${q.size ? `?${q.toString()}` : ""}#${jangkar}`;
  };
  // A2b D3: «Perpanjang» opens in its row the same way (?panjang=), keeping the school and the list's page
  const tautanPanjang = (id: string, jangkar: string) => {
    const q = new URLSearchParams();
    for (const k of ["sekolah", "hal_jendela"] as const) if (typeof sp[k] === "string" && sp[k]) q.set(k, sp[k]!);
    q.set("panjang", id);
    return `${jalanIni}?${q.toString()}#${jangkar}`;
  };
  // B0 · administrator lock-out protection, on «Peran & akses» only. (1) The roles ending within 30 days, counted by the
  // database on the school's clock (peran_akan_berakhir): this school's in a school's context, the platform's in
  // «Seluruh platform». (2) The one role whose renewal form is open (?perpanjang=), read from the whole list so a role
  // on another page of it can be renewed from the notice. (3) Whether the role whose «Lepaskan» is open, or the
  // reader's own platform role, is the last usable administrator role (peran_pemegang_terakhir).
  const diPeran = bagianIni === "roles";
  const { data: berakhirDibaca } = diPeran && (satuSekolah || platformIni)
    ? await supabase.rpc("peran_akan_berakhir", { p_institution: platformIni ? null : satuSekolah, p_hari: HARI_PERINGATAN.kelola })
    : { data: [] };
  const berakhir = ((berakhirDibaca ?? []) as PeranBerakhir[]).filter((r) => (platformIni ? r.role === "SYSTEM_ADMIN" : true));
  type BarisPeran = { id: string; person_id: string; role: string; scope_node_id: string | null; institution_id: string | null; valid_until: string };
  const semuaPeran = (assignments ?? []) as unknown as BarisPeran[];
  const peranSendiri = platformIni ? semuaPeran.find((a) => a.person_id === viewer.personId && a.role === "SYSTEM_ADMIN") ?? null : null;
  const dibuka = ubah ? semuaPeran.find((a) => a.id === ubah) ?? null : null;
  const terakhir = async (id: string | null | undefined) =>
    id ? (await supabase.rpc("peran_pemegang_terakhir", { p_assignment: id })).data === true : false;
  const [sendiriTerakhir, dibukaTerakhir] = diPeran
    ? await Promise.all([terakhir(peranSendiri?.id), terakhir(isSys === true && dibuka?.role === "INSTITUTION_ADMIN" ? dibuka.id : null)])
    : [false, false];
  // nobody renews their own role, except the platform's only active administrator (the database decides again)
  const bolehPerpanjangPeran = (a: { id: string; person_id: string }) => a.person_id !== viewer.personId || (sendiriTerakhir && a.id === peranSendiri?.id);
  const diperpanjang = diPeran && uuidSah(sp.perpanjang) ? semuaPeran.find((a) => a.id === sp.perpanjang && bolehPerpanjangPeran(a)) ?? null : null;
  const tautanPerpanjang = (id: string | null) => {
    const q = new URLSearchParams();
    for (const k of ["sekolah", "hal_peran"] as const) if (typeof sp[k] === "string" && sp[k]) q.set(k, sp[k]!);
    if (id) q.set("perpanjang", id);
    return `${jalanIni}${q.size ? `?${q.toString()}` : ""}#${id ? "perpanjang" : "roles"}`;
  };
  const angkat = uuidSah(sp.angkat) && uuidSah(sp.lingkup) && /^\d{4}-\d{2}-\d{2}$/.test(sp.sampai ?? "")
    ? {
        person: sp.angkat!, scope: sp.lingkup!, sampai: sp.sampai!,
        nama: personName.get(sp.angkat!) ?? awaitingPersons.find((p) => p.person_id === sp.angkat)?.display_name ?? TANPA_NAMA,
        tempat: nodeName.get(sp.lingkup!) ?? institutionName.get(sp.lingkup!) ?? TANPA_NAMA,
      }
    : null;
  // BOB19-K01 (Option B): a school with no active Admin sekolah, in Admin platform's hands, is offered its first
  // administrator from the people recorded at no school; the action asks every condition again
  const bukaAdminPertama = adminPlatformDiSekolah && satuSekolah !== null && !(await adaAdminSekolah(supabase, satuSekolah));
  const calonPertama = bukaAdminPertama ? await calonAdminPertama(supabase) : [];
  const pertama = bukaAdminPertama && uuidSah(sp.pertama) && /^\d{4}-\d{2}-\d{2}$/.test(sp.sampai ?? "")
    ? calonPertama.find((p) => p.person_id === sp.pertama) ?? null
    : null;


  // BOB-19: the card judges each check by the one rule F01-T13 uses
  // (src/lib/kesehatan-skema), never "anything but 0 is a problem"
  let kesehatan: KeadaanKesehatan;
  if (!platformIni) kesehatan = { jenis: "bukan_admin" };
  else if (sp.periksa !== "skema") kesehatan = { jenis: "belum" };
  else if (lintError || !lint || typeof lint !== "object") {
    const ref = rujukan();
    catatGalat("konfigurasi", ref, "platform_schema_lint", lintError);
    kesehatan = { jenis: "gagal", rujukan: ref };
  } else kesehatan = { jenis: "diperiksa", hasil: nilaiSkema(lint as Record<string, unknown>) };
  const myInstitutions = (institutions ?? []).filter((i) => dikelola(i.id));
  const myInstitutionIds = myInstitutions.map((i) => i.id);
  const myTemplates = (reportTemplates ?? []).filter((t) => myInstitutionIds.includes(t.institution_id));
  const metricsByTemplate = new Map<string, Array<{ metric_id: string; visualization: string }>>();
  for (const m of templateMetrics ?? []) {
    const list = metricsByTemplate.get(m.template_id) ?? [];
    list.push({ metric_id: m.metric_id, visualization: m.visualization });
    metricsByTemplate.set(m.template_id, list);
  }

  // DAISY-18: the result sits under the form it answers, in the shared line.
  // E-K4 (D-173(d)): a section with several forms says each result at the form that sent it (`asal`); a result that
  // names no form is said where the section's one line has always been
  const asalKini = asalHasil(typeof sp.asal === "string" ? sp.asal : null);
  const hasilLapor = () => sp.lapor ? (
    <BarisHasil nada={sp.lapor === "MOVED" ? "ok" : "gagal"}>
      {sl(sp.lapor === "MOVED" ? "lapor.triase.ok" : kunciKodeLaporan(sp.lapor as KodeLaporan))}
    </BarisHasil>
  ) : null;
  // S2a: a refusal that names a field is said by that field alone (FormAksi), never also by the section's line
  const result = (section: string, asal?: string) =>
    sp.bagian === section && sp.hasil && !(sp.hasil === "gagal" && sp.bidang) && (asal ? asalKini === asal : asalKini === null) ? (
      <BarisHasil nada={sp.hasil === "ok" ? "ok" : "gagal"}>
        {kalimatHasil(sp, s, { ok: "config.result.ok", gagal: "config.result.failed" })}
      </BarisHasil>
    ) : null;

  // DAISY-17: "Menambahkan orang" is offered only to a reader /pendataan
  // admits -- the same predicate it asks on arrival. A platform administrator
  // holds no school's CAN_PROVISION_PEOPLE and was sent to a refusal.
  // D-088(b): the lessons the school can give, each with its pass mark (or none) and its history
  // BOB-44 / DAISY-32: the enrol form's places and people, and (DAISY-34) the records this administrator may open
  // BOB-15 (D-037 tier 1 and 2): the problem reports of the schools this reader administers, or every one for Admin
  // platform; row security decides the set
  // #148: the maintenance windows and notices this reader may act on; and, at the first step of scheduling, the
  // assessments the proposed window would meet (D-094(g)), asked of the database for exactly that scope and time
  const pmSekolah = (Array.isArray(sp.pm_sekolah) ? sp.pm_sekolah : sp.pm_sekolah ? [sp.pm_sekolah] : [])
    .filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  const pmPlatform = platformIni && sp.pm_platform === "1";
  const puSekolah = (Array.isArray(sp.pu_sekolah) ? sp.pu_sekolah : sp.pu_sekolah ? [sp.pu_sekolah] : []).filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  // the owner's ruling (10 Nov): a window for one school is typed on that school's clock; for the platform or several, WIB
  // (as jadwalkanPemeliharaanAction reads it)
  const zonaPmPilih = await zonaSekolah(supabase, !pmPlatform && pmSekolah.length === 1 ? pmSekolah[0] : null);
  const pmMulai = sp.pm_mulai ? waktuSekolah(sp.pm_mulai, zonaPmPilih) : null;
  const pmSelesai = waktuSekolah(sp.pm_selesai, zonaPmPilih);
  const pmCek = sp.pm_cek === "1" && (pmPlatform || pmSekolah.length > 0) && (!sp.pm_mulai || pmMulai !== null);
  // A2b D1 (Daisy, A2B-PILIH-KELAS-KATA): once one school is chosen, its classes, from the school admin's own list; the
  // count is then asked for the chosen classes (the assessments reaching them), the scheduling form carries them
  const pmSatuSekolah = !pmPlatform && pmSekolah.length === 1 ? pmSekolah[0] : null;
  const pmKelas = pmSatuSekolah ? (Array.isArray(sp.pm_kelas) ? sp.pm_kelas : sp.pm_kelas ? [sp.pm_kelas] : [])
    .filter((x) => /^[0-9a-f-]{36}$/i.test(x)) : [];
  const { data: kelasPmData } = pmSatuSekolah
    ? await supabase.rpc("pemeliharaan_kelas_sekolah", { p_sekolah: pmSatuSekolah })
    : { data: null };
  const kelasPm = (Array.isArray(kelasPmData) ? kelasPmData : []) as Array<{ id: string; nama: string; tahun: string | null }>;
  // A2b D3 (Daisy, A2B-PERPANJANG-KATA §1): «Perpanjang» open on one row (?panjang=), or its result said on that row
  // (?baris=): the window's own row read for its end, its place and the zone its times are typed in (the action's rule:
  // its one school's clock, else WIB)
  const idPanjang = uuidSah(sp.panjang) ? sp.panjang! : null;
  const idBarisPm = idPanjang ?? (sp.bagian === "pemeliharaan" && uuidSah(sp.baris) ? sp.baris! : null);
  // a staff client holds no select on maintenance_windows: the window's controller reads its place, end and zone here
  const { data: barisPmData } = idBarisPm
    ? await supabase.rpc("pemeliharaan_jendela_tempat", { p_window: idBarisPm })
    : { data: null };
  const tempatPm = (barisPmData ?? null) as { platform: boolean; sekolah: string[]; kelas: string[]; selesai: string | null; zona: string } | null;
  const barisPm = tempatPm ? { platform: tempatPm.platform === true, institution_ids: tempatPm.sekolah ?? [], node_ids: tempatPm.kelas ?? [], ends_at: tempatPm.selesai ?? null } : null;
  const zonaBarisPm = tempatPm?.zona ?? null;
  const ppSelesai = idPanjang && barisPm && zonaBarisPm ? waktuSekolah(sp.pp_selesai, zonaBarisPm) : null;
  // the Chief Architect (16 Nov 09:44): the extend shows the advisory count for the added period, as the schedule form
  // does for its own; it refuses nothing
  const { data: tabrakanPerpanjang } = barisPm && ppSelesai && barisPm.ends_at && Date.parse(ppSelesai) > Date.parse(barisPm.ends_at)
    ? await supabase.rpc("maintenance_collisions", { p_platform: barisPm.platform, p_institutions: barisPm.institution_ids,
        p_starts_at: barisPm.ends_at, p_ends_at: ppSelesai, p_nodes: barisPm.node_ids ?? [] })
    : { data: null };
  const [struktur, { data: akar }, bolehPendataan, ketuntasan, peserta, catatanPd, { isi: laporan, lagi: lagiLapor }, kelolaSemua, { data: tabrakan, error: galatTabrakan }] = await Promise.all([
    bacaanStruktur, bacaanAkar,
    // L3: sekolahPendataan is already the working context's school (none in «Seluruh platform»), /pendataan's own rule
    sekolahPendataan().then((x) => x.length > 0).catch(() => false),
    sekolahStruktur ? pelajaranDanBatas(supabase, sekolahStruktur.id) : Promise.resolve(null),
    sekolahStruktur ? formulirPeserta(sekolahStruktur.id) : Promise.resolve(null),
    tempatCatatan(),
    laporanTriase(platformIni ? null : sekolahIni, halLapor),
    daftarKelola({ jendela: halJendela, pengumuman: halPengumuman, sekolah: !lama && !platformKonteks ? satuSekolah : null }),
    pmCek
      ? supabase.rpc("maintenance_collisions", { p_platform: pmPlatform, p_institutions: pmPlatform ? [] : pmSekolah, p_starts_at: pmMulai, p_ends_at: pmSelesai, p_nodes: pmKelas })
      : Promise.resolve({ data: null, error: null }),
  ]);
  // L3: maintenance windows and notices of this context: the school's own in Mengelola · a school; every one the
  // reader may act on in «Seluruh platform» (and before L3, for an evaluation persona)
  // W2.10 (Batch 4): the database narrows them to the school (maintenance_list's p_sekolah) and pages them; the
  // browser compared the schools' names with the context's school id, so a school's own windows never showed
  const kelola = kelolaSemua;
  // A2a (Daisy A1): the emergency form's class step. Classes appear once one school is chosen; once classes are chosen,
  // the impact sentence is asked of the database on the stop's own people rule, before the phrase is typed
  // A2a (Daisy A1): «Hentikan sekarang» is Admin PINTAR's, in «Seluruh platform» (the whole platform) and in a school's own
  // context (that school, or one or more of its classes): a stop is made where its school is the working context (L3)
  const hentiDiSini = isSys === true && (platformIni || satuSekolah !== null);
  const hkSekolah = hentiDiSini && sp.hk_sekolah && sekolahKu.some((i) => i.id === sp.hk_sekolah) ? sp.hk_sekolah : null;
  const hkKelas = (Array.isArray(sp.hk_kelas) ? sp.hk_kelas : sp.hk_kelas ? [sp.hk_kelas] : []).filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  const [{ data: kelasHentiData }, dampakHenti] = await Promise.all([
    hkSekolah ? supabase.rpc("penghentian_kelas_sekolah", { p_sekolah: hkSekolah }) : Promise.resolve({ data: null }),
    hkSekolah && hkKelas.length > 0 ? supabase.rpc("penghentian_dampak", { p_sekolah: hkSekolah, p_kelas: hkKelas }) : Promise.resolve(null),
  ]);
  const kelasHenti = (Array.isArray(kelasHentiData) ? kelasHentiData : []) as Array<{ id: string; nama: string; tahun: string | null }>;
  const dampak = dampakHenti && !dampakHenti.error && dampakHenti.data ? (dampakHenti.data as { orang: number; asesmen: number }) : null;
  const hkDitolak = dampakHenti !== null && Boolean(dampakHenti.error);
  const namaSekolahHk = (hkSekolah ? new Map(sekolahKu.map((i) => [i.id, i.name])).get(hkSekolah) : undefined) ?? TANPA_NAMA;
  const namaKelasHk = kelasHenti.filter((k) => hkKelas.includes(k.id)).map((k) => k.nama).join(", ");

  // W2.13 / UX-33 (Batch 4): WHAT WAITS, WITH A COUNT, EACH OPENING WHERE IT IS DONE. Only what this reader may act on in
  // this working context, each counted by the database under the reader's own row security (never listed): a school's
  // imports waiting for a person's go (Pendataan), its people waiting for an account (Aktivasi) and its packages
  // waiting on the reader (Studio, studio_home's own counts); in «Seluruh platform», every school's people waiting for
  // an account. Nothing is shown when nothing waits.
  const konteksAda = typeof kh === "object" && kh !== null;
  const [nImpor, nAkun, nStudio] = await Promise.all([
    satuSekolah && bolehPendataan
      ? supabase.from("import_jobs").select("id", { count: "exact", head: true }).eq("institution_id", satuSekolah)
          .in("state", ["AWAITING_CONFIRMATION", "AWAITING_PILOT_VERIFICATION"]).then((r) => r.count ?? 0)
      : Promise.resolve(0),
    konteksAda && melayani(kh, "/aktivasi") && (satuSekolah || platformIni)
      ? (satuSekolah
          ? supabase.rpc("persons_awaiting_account", {}, { count: "exact", head: true }).eq("institution_id", satuSekolah)
          : supabase.rpc("persons_awaiting_account", {}, { count: "exact", head: true })).then((r) => r.count ?? 0)
      : Promise.resolve(0),
    satuSekolah && konteksAda && melayani(kh, "/studio")
      ? supabase.rpc("studio_home").then(({ data }) => ((data ?? []) as Array<{ bucket: string; institution_id: string; count: number }>)
          .filter((r) => r.institution_id === satuSekolah
            && (r.bucket === "ACTION_REQUIRED" || r.bucket === "AWAITING_MY_REVIEW" || r.bucket === "RELEASE_STEP"))
          .reduce((n, r) => n + Number(r.count ?? 0), 0))
      : Promise.resolve(0),
  ]);
  // D-195(2), CONTOH LAPORAN 7-admin: inside this same «Yang menunggu», never a second dashboard: the people waiting for
  // an account by their real reason, each with its one remedy. The database says which may be given a class card
  // (persons_awaiting_account's boleh_kartu: no staff role) and which need an email account (a staff role, CR-91);
  // counted, never listed
  const nMurid = nAkun > 0
    ? await (satuSekolah
        ? supabase.rpc("persons_awaiting_account", {}, { count: "exact", head: true }).eq("institution_id", satuSekolah).eq("boleh_kartu", true)
        : supabase.rpc("persons_awaiting_account", {}, { count: "exact", head: true }).eq("boleh_kartu", true)).then((r) => r.count ?? null)
    : 0;
  // 4.0 completion (owner decision 1): learners recorded without a class wait for a place, counted where they are placed
  const nTanpaKelas = satuSekolah && bolehPendataan
    ? await supabase.rpc("murid_tanpa_kelas", { p_sekolah: satuSekolah }).then(({ data }) => (Array.isArray(data) ? data.length : 0))
    : 0;
  // A1 (O41-16): requests for another attempt this reader may decide, counted here and decided on their own page
  const nKesempatan = satuSekolah ? await jumlahKesempatanMenunggu(satuSekolah) : 0;
  const alasanAkun: Array<{ k: string; kunci: HleEvent; n: number }> = nMurid === null ? [] : [
    { k: "kartu", kunci: "config.menunggu.alasan.kartu" as HleEvent, n: nMurid },
    { k: "email", kunci: "config.menunggu.alasan.email" as HleEvent, n: Math.max(0, nAkun - nMurid) },
  ].filter((x) => x.n > 0);
  // C1w (O41-18, Daisy §C1·N2): a governed key correction that recalculated this school's results, in-app only (the email
  // of C1-R5 is not built); the line stays until the school has decided every certificate under review, and links to
  // «Sedang ditinjau». pemberitahuan_koreksi_kunci refuses anyone but the school's CAN_PUBLISH or CAN_REVIEW
  // KC1: the school's OWN classes that had started and stayed on their test (names; never another school's)
  type Pemberitahuan = { pemberitahuan: string; paket: string | null; pada: string; jumlah_sesi: number; tinjauan_menunggu: number; selesai: boolean;
    tinjauan_sertifikat: string[]; jumlah_dilewati: number; kelas_dilewati: string[] };
  const pemberitahuan: Pemberitahuan[] = satuSekolah
    ? await supabase.rpc("pemberitahuan_koreksi_kunci", { p_institution: satuSekolah })
        .then(({ data, error }) => (error ? [] : ((data ?? []) as Pemberitahuan[]).filter((n) => !n.selesai || n.tinjauan_sertifikat.length === 0)))
    : [];
  const zonaPemberitahuan = pemberitahuan.length > 0 ? await zonaSekolah(supabase, satuSekolah) : null;
  // D2: the administrator's five waiting kinds are rows of the one decision card (MenungguAnda), counted here as they always were; the key-correction notices below stay their own lines
  const tabelAdmin = [
    { jenis: "impor", n: nImpor, href: "/pendataan" },
    { jenis: "akun", n: nAkun, href: "/aktivasi" },
    { jenis: "kelas", n: nTanpaKelas, href: "/konfigurasi/pindah#tempatkan" },
    { jenis: "studio", n: nStudio, href: "/studio" },
    { jenis: "kesempatan", n: nKesempatan, href: "/konfigurasi/kesempatan" },
  ] as const;
  const barisAdmin: BarisMenunggu[] = tabelAdmin.filter((b) => b.n > 0).map((b) => ({ jenis: b.jenis, n: b.n, tertua: null, lingkup: null }));
  const tautanAdmin = Object.fromEntries(tabelAdmin.map((b) => [b.jenis, b.href])) as Partial<Record<(typeof tabelAdmin)[number]["jenis"], string>>;
  const menunggu: Array<{ k: string; href: string; kunci: HleEvent; n: number; alasan?: HleEvent; teks?: string }> = [
    ...pemberitahuan.map((n) => ({
      k: `koreksi_kunci-${n.pemberitahuan}`, href: n.tinjauan_menunggu > 0 ? "/konfigurasi/sertifikat#ditinjau" : "",
      kunci: "config.koreksi_kunci.pemberitahuan" as HleEvent, n: n.jumlah_sesi + n.jumlah_dilewati,
      // Daisy (dbaa2113): the base sentence when this school had results recalculated or certificates under review; INSTEAD of it
      // «no result needed recalculating» when both are 0 (a school with only started classes); the classes line follows, only above 0
      teks: [
        isi(
          n.jumlah_sesi > 0 || n.tinjauan_menunggu > 0
            ? t("config.koreksi_kunci.pemberitahuan", "staff", { locale })
            : t("config.koreksi_kunci.pemberitahuan.tanpa_hasil", "staff", { locale }),
          {
            a: format.number(n.jumlah_sesi, locale), c: format.number(n.tinjauan_menunggu, locale),
            paket: n.paket ?? "—", tanggal: tanggal(n.pada, "baca", locale, zonaPemberitahuan),
          },
        ),
        n.jumlah_dilewati > 0 ? isi(t(n.jumlah_dilewati === 1 ? "config.koreksi_kunci.pemberitahuan.kelas_tetap.satu" : "config.koreksi_kunci.pemberitahuan.kelas_tetap.banyak",
          "staff", { locale }), { kelas: n.kelas_dilewati.join(", ") }) : "",
      ].filter(Boolean).join(" "),
    })),
  ].filter((m) => m.n > 0);
  const kelasAktif = struktur?.ok ? struktur.rows.filter((r) => r.level === "KELAS" && r.is_active) : [];
  // M9: the Kelas whose students «Pindah kelas» lists, if one was chosen, and
  // where they may go; J3.6: or a Tingkat whose learners are not yet in a Kelas.
  // Read only when asked: a plain visit costs nothing.
  const asal = asalPindah(struktur?.ok ? struktur.rows : []);
  const kelasDari = [...asal.kelas, ...asal.tingkat].find((k) => k.node_id === sp.dari) ?? null;
  const tujuan = kelasDari && struktur?.ok ? tujuanPindah(struktur.rows, kelasDari.node_id) : [];
  const muridDari = kelasDari ? await muridDiKelas(supabase, kelasDari.node_id) : [];
  // 4.0 completion (owner decision 1): the school's learners recorded without a class, and the Kelas they may go to
  // (a learners' Kelas only: a professional-learning Kelas holds participants)
  const { data: tanpaKelasRows } = bagianIni === "pindah" && sekolahStruktur
    ? await supabase.rpc("murid_tanpa_kelas", { p_sekolah: sekolahStruktur.id })
    : { data: [] as Array<{ person_id: string; display_name: string; institutional_id: string }> };
  const tanpaKelas = (tanpaKelasRows ?? []) as Array<{ person_id: string; display_name: string; institutional_id: string }>;
  const kelasMurid = asal.kelas.filter((k) => (k.member_kind ?? "LEARNER") === "LEARNER");
  // E3/E4 on the screen: the learners who left this school («Murid yang sudah keluar», murid_keluar decides who), and
  // today's date as the effective date's default and its latest value
  const { data: keluarRows } = bagianIni === "pindah" && sekolahStruktur
    ? await supabase.rpc("murid_keluar", { p_sekolah: sekolahStruktur.id })
    : { data: [] };
  const keluar = (keluarRows ?? []) as Array<{ person_id: string; display_name: string; institutional_id: string | null;
    enrollment_id: string; end_reason: string | null; ended_at: string | null; bisa_dikoreksi: boolean; di_sekolah_lain: boolean }>;
  // Sharon F1: the school's own today (WIB, WITA or WIT), as akhiri_pendaftaran decides it
  const zonaKonteks = await zonaSekolah(supabase, sekolahStruktur?.id);
  const hariIni = hariIniSekolah(undefined, zonaKonteks);
  const sl = (event: HleEvent) => t(event, "staff", { locale });
  // S2a: the refusals of the two grant forms that name a field (the form's closed list); the date says its own, the selects through FormAksi
  const hasilBeri = asalKini === null ? hasilBidang(sp, "roles", ["person", "role", "scope", "valid_until"], sl) : null;
  const hasilPertama = asalKini === "pertama" ? hasilBidang(sp, "roles", ["person", "valid_until"], sl) : null;
  // W3.3 (Batch 2; RV-16): every moment through the one date helper, with its year and its zone's word —
  // a record as the timestamp («9 Okt 2026, 07.30 WIB»), a window someone acts on with its day. The owner's ruling
  // (10 Nov): on the shown school's clock (WIB in «Seluruh platform»); a row of another school passes its own zone.
  const when = (iso: string, bentuk: BentukTanggal = "cap", zona: string = zonaKonteks) => tanggal(iso, bentuk, locale, zona) || TANPA_NAMA;
  // the maintenance form is typed on its one school's clock, else WIB; its labels and echoes say which
  const zonaPm = !platformIni && sekolahKu.length === 1 ? zonaKonteks : "Asia/Jakarta";
  /** a window or notice for the platform, or listed in «Seluruh platform» by names alone, is written in WIB */
  const zonaJendela = (platform: boolean) => (platform || !satuSekolah ? "Asia/Jakarta" : zonaKonteks);
  // A2b (Daisy, A2B-PERPANJANG-KATA §1): a window's time with its zone word, and its day when it is another day (C-3)
  const kiniPm = new Date().valueOf();
  const jamPm = (iso: string, zona: string | null) => jamPenuh(iso, { zona }, kiniPm, locale);
  if (barisPm?.ends_at && zonaBarisPm) isiPm.jam = jamPm(barisPm.ends_at, zonaBarisPm);
  // D2: a coded reason in its own words; an old row's text, or «Lainnya»'s, as written
  const kataAlasan = (w: { jenis: string; alasan: string }) => {
    const k = w.jenis === "PLANNED" ? kunciAlasan(kodeAlasan(w.alasan)) : null;
    return k ? sl(k) : w.alasan;
  };
  // J3.2 (ADM-02): what setup remains at the school shown, from what this page already read
  const persiapan = struktur?.ok
    ? persiapanSekolah(struktur.rows, (assignments ?? []) as PeranTerbaca[],
        new Map((nodes ?? []).map((n) => [n.id as string, ((n as { jalur?: string[] }).jalur ?? []) as string[]])), new Date().valueOf(), nTanpaKelas)
    : null;
  // AR-B L-155 (Daisy's ARB-KATA): the school's teachers and staff with no live role (none yet, or ended), from
  // staf_menunggu_peran; a reader who may not provision there is refused by the database and sees no line
  const { data: stafTanpaPeranRows } = sekolahStruktur && persiapan
    ? await supabase.rpc("staf_menunggu_peran", { p_school: sekolahStruktur.id })
    : { data: null };
  const nStafTanpaPeran = Array.isArray(stafTanpaPeranRows) ? stafTanpaPeranRows.length : 0;
  // D-101(e): one School Admin is never an error; a second is recommended quietly, as recovery cover
  const satuAdmin = sekolahStruktur
    ? jumlahAdminSekolah((assignments ?? []) as Array<PeranTerbaca & { institution_id: string | null; person_id: string }>,
        sekolahStruktur.id, new Date().valueOf()) === 1
    : false;

  // L3: «Seluruh platform» draws no school-shaped section, and lists none
  const BAGIAN_SEKOLAH = ["struktur", "persiapan", "ketuntasan", "pindah", "peserta", "laporan", "rollover", "transfers", "intelligence"];
  const tampil = (bagian: string) => !(platformKonteks && BAGIAN_SEKOLAH.includes(bagian));
  // B1: a section is drawn on its own page, where its context draws it (tampil, the one rule the index reads too); a
  // school-shaped section asked for in «Seluruh platform» goes to the index (B1 §3)
  const tampilDi = (bagian: string) => bagianIni === bagian && tampil(bagian);
  if (bagianIni !== null && !tampil(bagianIni)) redirect("/konfigurasi");
  // B1 / RV-24: the audit trail's page, and whether any row on it carries a build («Versi», Admin platform's alone)
  // K1 (Daisy; Sharon «fold, don't hide»): a kenaikan run's own rows fold under its one row, by the recorded run id
  const lipat = lipatKenaikan((audit ?? []).slice(0, UKURAN_JEJAK));
  const barisJejak = lipat.baris;
  // the owner's ruling (10 Nov): each audit row and role on its own school's clock; one read for the schools they name
  const zonaBaris = await zonaSekolahBanyak(supabase, [...barisJejak.map((r) => r.institution_id as string | null),
    ...daftarPeran.map((a) => (a as { institution_id?: string | null }).institution_id), diperpanjang?.institution_id]);
  const adaVersi = platformIni && barisJejak.some((r) => Boolean(r.build_sha));
  // E7 (owner, 9 Nov): who acted, by their name where the reader may see the person, and in what role (the row's own
  // actor_role); a row with no actor is the system's
  // Sharon's paging ruling (10 Nov): each run on the page counted exactly, all counts asked together; the related rows
  // read only for the run the reader opened, a sub-page at a time (src/lib/jejak-run.ts)
  const runHalaman = barisJejak.flatMap((r) => {
    const run = r.action === "promotion.applied" ? runId(r.summary) : null;
    return run && r.institution_id ? [{ run, sekolah: r.institution_id as string }] : [];
  });
  const runDibuka = runHalaman.find((x) => x.run === sp.run) ?? null;
  const [nAnakRun, anakRun] = tampilDi("audit") && runHalaman.length
    ? await Promise.all([
        hitungAnakRun(supabase as never, runHalaman),
        runDibuka ? bacaAnakRun(supabase as never, runDibuka.run, runDibuka.sekolah, halamanDiminta(sp.hal_run)) : Promise.resolve(null),
      ])
    : [new Map<string, number | null>(), null];
  // Daisy (bcecb425, B9.2): a run's related rows name the learner and the Kelas (src/lib/jejak-audit.ts orangBarisRun)
  const barisRun = [...[...lipat.anak.values()].flat(), ...barisJejak.filter((r) => lipat.bagianRun.has(r.id)),
    ...((anakRun?.baris ?? []) as Array<{ id: string | number; action: string | null; target_table: unknown; target_id: unknown; summary: unknown }>)];
  const enrolmenRun = petaEnrolmen([...(audit ?? []).slice(0, UKURAN_JEJAK), ...(anakRun?.baris ?? [])] as never);
  const orangRun = (x: { target_table: unknown; target_id: unknown; summary: unknown }) => orangBarisRun(x, enrolmenRun);
  const kelasRun = kelasBarisRun;
  const idPelaku = [...new Set([...barisJejak.map((r) => r.actor_person_id as string | null),
    ...barisRun.map(orangRun),
    ...barisJejak.filter((r) => r.action === "promotion.applied").flatMap((r) => hasilRun(r.summary).map((h) => h.person_id))]
    .filter((x): x is string => Boolean(x)))];
  const { data: pelakuRows } = idPelaku.length && tampilDi("audit")
    ? await supabase.from("persons").select("id, display_name").in("id", idPelaku)
    : { data: [] as Array<{ id: string; display_name: string }> };
  const namaPelaku = new Map(((pelakuRows ?? []) as Array<{ id: string; display_name: string }>).map((p) => [p.id, p.display_name]));
  // Daisy (435a2856, §4.4): a run is named by its Kelas and years, each learner by the Kelas they went to, and a row
  // whose run's own row is on another page by that run. The run's own rows are found by the recorded run id only.
  const runBaris = barisJejak.filter((r) => r.action === "promotion.applied") as Array<{ target_id: unknown; summary: unknown }>;
  // a row whose run's own row is on another page names its run by the Kelas it records (summary.run_kelas), no second read
  const kelasRunLain = (r: { summary: unknown }) => {
    const s0 = r.summary && typeof r.summary === "object" && !Array.isArray(r.summary) ? (r.summary as Record<string, unknown>) : {};
    return typeof s0.run_kelas === "string" && s0.run_kelas ? s0.run_kelas : null;
  };
  const idNode = [...new Set([...runBaris.flatMap((r) => [String(r.target_id), ...hasilRun(r.summary).map((h) => h.kelas_tujuan ?? "")]),
    ...barisJejak.filter((r) => lipat.bagianRun.has(r.id)).map((r) => kelasRunLain(r) ?? ""),
    ...barisRun.map((x) => kelasRun(x) ?? "")].filter(Boolean))];
  const idTahun = [...new Set(runBaris.flatMap((r) => { const y = tahunRun(r.summary); return [y.dari ?? "", y.ke ?? ""]; }).filter(Boolean))];
  const [{ data: nodeRun }, { data: tahunRunRows }] = await Promise.all([
    idNode.length ? supabase.from("org_nodes").select("id, name").in("id", idNode) : Promise.resolve({ data: [] as Array<{ id: string; name: string }> }),
    idTahun.length ? supabase.from("academic_periods").select("id, name").in("id", idTahun) : Promise.resolve({ data: [] as Array<{ id: string; name: string }> }),
  ]);
  const namaNode = new Map(((nodeRun ?? []) as Array<{ id: string; name: string }>).map((n) => [n.id, n.name]));
  const namaTahun = new Map(((tahunRunRows ?? []) as Array<{ id: string; name: string }>).map((n) => [n.id, n.name]));
  const judulRun = (r: { target_id: unknown; summary: unknown }) => {
    const y = tahunRun(r.summary);
    return isi(s("audit.kenaikan.judul"), {
      kelas: namaNode.get(String(r.target_id)) ?? TANPA_NAMA,
      dari: tahunPendek(namaTahun.get(y.dari ?? "") ?? "") || TANPA_NAMA,
      ke: tahunPendek(namaTahun.get(y.ke ?? "") ?? "") || TANPA_NAMA,
    });
  };
  // the record a row is about, in words: a run by its Kelas and years, any other row by its table and school
  const sasaranJejak = (r: { action: unknown; target_table: unknown; target_id: unknown; summary: unknown; institution_id: unknown }) =>
    r.action === "promotion.applied" ? judulRun(r)
      : [kataTabelAudit(r.target_table as string, locale), r.institution_id ? institutionName.get(r.institution_id as string) ?? TANPA_NAMA : null].filter(Boolean).join(" · ") || TANPA_NAMA;
  const navSemua: Array<[string, string]> = [
    ["struktur", s("config.section.struktur")],
    ["ketuntasan", s("config.section.ketuntasan")],
    ["pindah", s("config.section.pindah")],
    ["peserta", s("config.section.peserta")],
    ["laporan-masalah", s("config.section.laporan_masalah")],
    ["pemeliharaan", s("config.section.pemeliharaan")],
    ["laporan", s("config.laporan.judul")],
    ["system", s("config.section.system")], ["rollover", s("config.section.rollover")], ["transfers", s("config.section.transfers")],
    ["roles", s("config.section.roles")], ["audit", s("config.section.audit")],
    // Polish batch 2 (UX-30): no menu item for a section that does not exist yet
    // B1 / RV-24: the row is titled by the section it opens, «Templat laporan»; «Inteligensi & Laporan» retires
    ["intelligence", sl("laporan.templat.judul")],
  ];
  const nav = navSemua.filter(([bagian]) => tampil(bagian));
  const judulBagian = (b: string) => navSemua.find(([k]) => k === b)?.[1] ?? sl("config.title");
  const namaKonteks = platformKonteks ? sl("config.pemeliharaan.platform")
    : satuSekolah ? ((institutions ?? []) as Array<{ id: string; name: string }>).find((i) => i.id === satuSekolah)?.name ?? null : null;

  // W2.17: the people pickers search by name; the list is a page of at most UKURAN_ORANG (the newest when nothing is searched)
  const cariOrangForm = (bagian: "transfers" | "roles", tetap: Record<string, string> = {}) => (
    <form method="get" className="flex flex-wrap items-end gap-2" data-cari-orang={bagian}>
      <input type="hidden" name="bagian" value={bagian} />
      {Object.entries(tetap).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <label className={label}>{s("config.cari_orang.label")}
        <input name="cari_orang" className={field} defaultValue={cariOrang} minLength={2} maxLength={80} autoComplete="off" />
      </label>
      <button type="submit" className={button}>{s("config.cari_orang.tombol")}</button>
      <p className="w-full text-xs text-ink-3">{s("config.cari_orang.arti")}</p>
    </form>
  );

  return (
    <>
    {/* D-138 step 3: the staff shell (AppShell). The places below are this page's own, unchanged: each asks its own
        gate on arrival and a link decides nothing (DAISY-03, D-010); «Laporkan masalah», the language and the way out
        are the shell's, as on every staff surface (DAISY-02, DAISY-12). */}
    {/* R-10 (Daisy, option A): «Tempat kerja Anda» from the one source every Konfigurasi page draws */}
    <NavKonfigurasi locale={await currentLocale()} kini="konfigurasi" />
    <main id="isi" tabIndex={-1} className="py-6">
      {/* E-K7 (D-173(d)): one page-head rule — no app-name eyebrow inside the shell, which already names PINTAR */}
      {/* B1 (D-166(a)): the index is «Konfigurasi»; a section's page is its section, with the way back named by its
          destination (D-172 K1) and the context it acts in */}
      <header>
        {bagianIni ? (
          <Link className="pin-back pin-noprint" href={`/konfigurasi${sp.sekolah ? `?sekolah=${encodeURIComponent(sp.sekolah)}` : ""}`}>← {sl("nav.konfigurasi")}</Link>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight">{bagianIni ? judulBagian(bagianIni) : sl("config.title")}</h1>
        {namaKonteks ? (
          <p className="mt-1 text-sm text-ink-2" data-konfigurasi-konteks="">
            {platformKonteks ? namaKonteks : <>{sl("config.struktur.sekolah")}: <strong className="text-ink-1">{namaKonteks}</strong></>}
          </p>
        ) : null}
      </header>
      {bagianIni === null ? <TerusBagian /> : null}
      {/* B0: on the administrator's own home, their own role ending within seven days */}
      {bagianIni === null ? <div className="mt-4"><PeranSayaBerakhir locale={locale} /></div> : null}


      {/* D2: «Menunggu Anda», the one decision card, with the administrator's five waiting kinds as its rows (each a count and a place, a link where a page serves it);
          the reason under «pendataan» and the account reasons (D-195) stay under their rows, in their own words; nothing waits, nothing is drawn (kosong={false}) */}
      {bagianIni === null && barisAdmin.length > 0 ? (
        <div className="mt-6" data-menunggu="">
          <MenungguAnda baris={barisAdmin} locale={locale} persona="staff" kosong={false} tautan={tautanAdmin}
            bawah={{
              impor: <p className="pin-meta">{s("config.menunggu.alasan.pendataan")}</p>,
              akun: alasanAkun.length > 0 ? (
                /* D-195: why each cannot sign in yet, and the one thing that resolves it */
                <ul className="pin-meta" data-menunggu-alasan="">
                  {alasanAkun.map((x) => (
                    <li key={x.k} data-alasan={x.k}><span className="pin-num">{x.n}</span> {s(x.kunci)}</li>
                  ))}
                </ul>
              ) : null,
            }} />
        </div>
      ) : null}
      {/* C1w (§C1·N2): a key correction's notice is its own sentence, linked to «Sedang ditinjau» while any waits (unchanged) */}
      {bagianIni === null && menunggu.length > 0 ? (
        <section className={`mt-6 ${card}`} aria-label={s("menunggu.judul")} data-menunggu-pemberitahuan="">
          <ul className="grid gap-1 text-sm">
            {menunggu.map((m) => (
              <li key={m.k} data-menunggu-jenis={m.k}>
                {m.href ? <Link className="pin-tautan" href={m.href}>{m.teks}</Link> : <span>{m.teks}</span>}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* B1 / RV-24: Admin platform's two panels on the index alone; no tile is drawn for a value the reader cannot
          have (a school administrator's «Lingkungan —»), and the classes' count is Persiapan sekolah's */}
      {bagianIni === null && platformIni ? (
        <section className="mt-6 grid gap-3 sm:grid-cols-2" data-konfigurasi-panel="">
          <KartuKesehatan locale={await currentLocale()} keadaan={kesehatan} kelas={card} tautan={tautanTempat} />
          {/* B1: with no environment row the panel is omitted, never «—» (its words wait on Dr Gladys, pack A8) */}
          {env?.environment ? (
            <div className={card}>
              <p className="text-sm text-ink-3">{s("config.environment")}</p>
              <p className="mt-1 text-ink-2">{env.environment}</p>
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="mt-6 grid gap-4">

        <div className="grid gap-4" data-bagian-ini={bagianIni ?? undefined}>
          {/* DAISY-05 (D-006, D-022). Struktur sekolah: first, because a new
              school cannot place a student or assign a teacher until it has a
              Kelas, and until now nothing here could make one. */}
          {/* B1: only the page's own section is drawn */}{tampilDi("struktur") ? (
<section id="struktur" hidden={!tampilDi("struktur") || undefined} className={card}>
            <h2 className="font-medium">{sl("config.section.struktur")}</h2>
            {sekolahStruktur && struktur ? (
              <>
                <p className="mt-1 text-sm text-ink-2">{sl("config.struktur.intro")}</p>
                {sekolahKu.length > 1 ? (
                  <nav className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-label={sl("config.struktur.sekolah")}>
                    <span className="text-ink-3">{sl("config.struktur.sekolah")}</span>
                    {sekolahKu.map((i) => (
                      <a
                        key={i.id}
                        href={`?sekolah=${i.id}#struktur`}
                        aria-current={i.id === sekolahStruktur.id ? "page" : undefined}
                        className={
                          i.id === sekolahStruktur.id
                            ? "rounded-[var(--radius-pill)] bg-surface-2 px-3 py-1 font-medium text-ink-1 no-underline"
                            : tautanTempat
                        }
                      >
                        {i.name}
                      </a>
                    ))}
                  </nav>
                ) : (
                  <p className="mt-3 text-sm text-ink-2">
                    {sl("config.struktur.sekolah")}: <span className="font-medium text-ink-1">{sekolahStruktur.name}</span>
                  </p>
                )}
                <div className="mt-4">
                  <PanelStruktur
                    key={sekolahStruktur.id}
                    locale={locale}
                    institusi={sekolahStruktur.id}
                    rows={struktur.ok ? struktur.rows : null}
                    gagalBaca={struktur.ok ? null : { code: struktur.code, ref: struktur.ref }}
                    tahunKini={tahunAjaranPada(new Date(), zonaKonteks)}
                  />
                </div>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-3">{sl("config.struktur.tanpa_sekolah")}</p>
            )}
          </section>
          ) : null}

          {/* J3.2 (ADM-02, P1). PERSIAPAN SEKOLAH: what is done and what remains
              at the school shown, each with the place it is done, right after
              the structure that comes first (DAISY-05). Read only;
              the facts are the structure, its placements and its roles, as
              this reader already sees them. */}
          {sekolahStruktur && persiapan ? (
            <section id="persiapan" hidden={bagianIni !== null || !tampil("persiapan") || undefined} className={card} aria-labelledby="pin-persiapan">
              <h2 id="pin-persiapan" className="font-medium">{sl("config.persiapan.judul")}</h2>
              <p className="mt-1 text-sm text-ink-2">{sl("config.persiapan.arti")}</p>
              <ul className="mt-3 grid gap-2 text-sm">
                {persiapan.map((l) => (
                  <li key={l.kunci} data-langkah={l.kunci} data-selesai={l.selesai ? "ya" : "belum"}
                    className="grid gap-1 rounded-[var(--radius-1)] bg-surface-2 px-3 py-2">
                    <span className="text-ink-1">
                      {/* B1 §1 (J3.2): each step's state a badge, «Sudah» the ok one with its icon, «Belum» neutral */}
                      {l.selesai
                        ? <strong className="pin-pill pin-ok pin-pill-ikon"><Ikon nama="check" />{sl("config.persiapan.sudah")}</strong>
                        : <strong className="pin-pill pin-neutral">{sl("config.persiapan.belum")}</strong>}
                      {" "}{sl(`config.persiapan.${l.kunci}` as HleEvent)}
                      {l.kunci !== "guru" ? <> · <span className="pin-num">{l.jumlah}</span></> : null}
                    </span>
                    {l.kunci === "guru" && l.tanpaGuru.length > 0 ? (
                      <span className="text-ink-2">{sl("config.persiapan.guru.kurang")} {l.tanpaGuru.join(", ")}</span>
                    ) : null}
                    {/* the way to each step: the section on this page, or for students
                        Pendataan, whose one link is in the places above (DAISY-17) */}
                    {!l.selesai ? (
                      l.kunci === "murid" ? (
                        l.tanpaKelas > 0
                          ? <a href={alamatBagian("pindah", undefined, "tempatkan")} className={tautanTempat}>{isi(sl("config.persiapan.murid.tanpa_kelas"), { n: String(l.tanpaKelas) })}</a>
                          : <span className="text-ink-2">{sl("config.persiapan.murid.cara")}</span>
                      ) : (
                        <a href={alamatBagian(l.kunci === "guru" ? "roles" : "struktur")} className={tautanTempat}>{sl(`config.persiapan.${l.kunci}.cara` as HleEvent)}</a>
                      )
                    ) : null}
                  </li>
                ))}
                {/* AR-B L-155 (Daisy's verdict, 75f58d31): the school's teachers and staff with no live role, a row like the
                    others with its «Belum» chip and its way on */}
                {nStafTanpaPeran > 0 ? (
                  <li data-langkah="staf_tanpa_peran" data-selesai="belum"
                    className="grid gap-1 rounded-[var(--radius-1)] bg-surface-2 px-3 py-2">
                    <span className="text-ink-1">
                      <strong className="pin-pill pin-neutral">{sl("config.persiapan.belum")}</strong>
                      {" "}{isi(sl("config.persiapan.staf_tanpa_peran"), { n: String(nStafTanpaPeran) })}
                    </span>
                    <a href={alamatBagian("roles")} className={tautanTempat}>{sl("config.persiapan.staf_tanpa_peran.cara")}</a>
                  </li>
                ) : null}
              </ul>
              {satuAdmin ? <p className="mt-3 text-sm text-ink-2">{sl("config.persiapan.admin_kedua")}</p> : null}
            </section>
          ) : null}

          {/* D-088(b), BOB-49 / DAISY-38. BATAS KETUNTASAN: each lesson the school can give, with its pass mark or
              «Batas ketuntasan belum ditetapkan», its history, and a form to set it. A teacher cannot give a lesson
              to a class until its mark is set; a change applies to what is given afterwards. set_school_pass_mark
              decides who may set it (the school's admin), keeps every change and audits it. */}
          {/* B1: only the page's own section is drawn */}{tampilDi("ketuntasan") ? (
<section id="ketuntasan" hidden={!tampilDi("ketuntasan") || undefined} className={card} aria-labelledby="pin-ketuntasan">
            <h2 id="pin-ketuntasan" className="font-medium">{sl("config.section.ketuntasan")}</h2>
            {sekolahStruktur ? (
              <>
                <p className="mt-1 text-sm text-ink-2">{sl("config.ketuntasan.arti")}</p>
                {ketuntasan && ketuntasan.length > 0 ? (
                  <ul className="mt-3 grid gap-2 text-sm">
                    {ketuntasan.map((p) => (
                      <li key={p.course_id} id={`batas-${p.course_id}`} data-pelajaran={p.course_id} data-terbuka={ubah === p.course_id ? "" : undefined}
                        className={`grid gap-2 rounded-[var(--radius-1)] px-3 py-2 ${ubah === p.course_id ? "bg-surface-2" : "border-b border-line-1"}`}>
                        <span className="text-ink-1">
                          <strong>{p.title}</strong> · {p.subject} · {p.grade_label}
                          {p.canonical ? <> · <span className="text-ink-3">{sl("config.ketuntasan.materi_pintar")}</span></> : null}
                        </span>
                        <span className="pin-batas text-ink-2">
                          {p.percent === null
                            ? sl("config.ketuntasan.belum")
                            : <>{sl("config.ketuntasan.sekarang")} <span className="pin-num">{format.percent(p.percent / 100, locale)}</span></>}
                        </span>
                        {ubah !== p.course_id ? (
                          // B1: the row's one action, named with its record, opens its short form in place
                          <Link href={tautanUbah(p.course_id, `batas-${p.course_id}`)} className={button} data-buka-ubah="">
                            {sl("config.ketuntasan.tombol")}<span className="pin-sr"> · {p.title}</span>
                          </Link>
                        ) : (
                        <FormAksi aksi={tetapkanBatasAction} awalan={`batas-${p.course_id}`} id={`form-batas-${p.course_id}`} className="flex flex-wrap items-end gap-2" ariaLabel={`${sl("config.ketuntasan.tombol")} · ${p.title}`}
                          hasil={sp.ubah === p.course_id ? hasilBidang(sp, "ketuntasan", ["persen", "alasan"], sl) : null}>
                          <SimpanIsian form={`form-batas-${p.course_id}`} ditolak={sp.hasil === "gagal" && sp.bagian === "ketuntasan" && sp.ubah === p.course_id} pemilik={pemilik} />
                          <input type="hidden" name="sekolah" value={sekolahStruktur.id} />
                          <input type="hidden" name="pelajaran" value={p.course_id} />
                          <TeksAksi nama="persen" label={sl("config.ketuntasan.nilai")} kelasLabel={label} kelas={`${field} w-24`} type="number" inputMode="numeric" min={1} step={1} required awal={p.percent === null ? "" : String(p.percent)} />
                          <TeksAksi nama="alasan" label={sl("config.ketuntasan.alasan")} kelasLabel={label} kelas={field} required maxLength={300} placeholder={sl("config.ketuntasan.alasan_contoh")} />
                          <TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.ketuntasan.tombol")}</TombolKirim>
                          <Link href={tautanUbah(null, `batas-${p.course_id}`)} className={tautanTempat}>{s("config.angkat.batal")}</Link>
                        </FormAksi>
                        )}
                        {p.history.length > 0 ? (
                          <details className="pin-disclosure">
                            <summary className="cursor-pointer text-ink-3">{sl("config.ketuntasan.riwayat")}<Ikon nama="chevron-down" kelas="pin-chevron" /></summary>
                            <ul className="mt-1 grid gap-1 text-ink-2">
                              {p.history.map((h, i) => (
                                <li key={`${h.set_at}-${i}`}>
                                  <span className="pin-num">{format.percent(h.percent / 100, locale)}</span>
                                  {" · "}{when(h.set_at)}
                                  {h.set_by ? <> · {sl("config.ketuntasan.oleh")} {h.set_by}</> : null}
                                  {" · "}{h.reason}
                                </li>
                              ))}
                            </ul>
                          </details>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Kosong jenis="belum" kalimat={sl("config.ketuntasan.kosong")} />
                )}
                {result("ketuntasan")}
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-3">{sl("config.struktur.tanpa_sekolah")}</p>
            )}
          </section>
          ) : null}

          {/* D-085 M9 (J3.12, ADM-J13). PINDAH KELAS: the administrator opens
              the Kelas a student is in, finds them, and moves them to another
              Kelas of the same year. move_learner_to_class decides each move
              again as this administrator, in one transaction; what was done in
              the old Kelas stays recorded there. */}
          {/* B1: only the page's own section is drawn */}{tampilDi("pindah") ? (
<section id="pindah" hidden={!tampilDi("pindah") || undefined} className={card}>
            <h2 className="font-medium">{sl("config.section.pindah")}</h2>
            {sekolahStruktur && struktur ? (
              <>
                <p className="mt-1 text-sm text-ink-2">{sl("config.pindah.arti")}</p>
                {asal.kelas.length > 0 ? (
                  <form method="get" action="/konfigurasi/pindah#pindah" className="mt-3 grid max-w-[var(--measure-narrow)] gap-2">
                    {sekolahKu.length > 1 ? <input type="hidden" name="sekolah" value={sekolahStruktur.id} /> : null}
                    <label className={label}>{sl("config.pindah.dari")}
                      <select id="pin-pindah-dari" name="dari" className={field} required defaultValue={kelasDari?.node_id ?? ""}>
                        <option value="" disabled>—</option>
                        <optgroup label={sl("config.pindah.grup_kelas")}>
                          {asal.kelas.map((k) => <option key={k.node_id} value={k.node_id}>{namaKelas(k)}</option>)}
                        </optgroup>
                        {asal.tingkat.length > 0 ? (
                          <optgroup label={sl("config.pindah.grup_tingkat")}>
                            {asal.tingkat.map((k) => <option key={k.node_id} value={k.node_id}>{namaKelas(k)}</option>)}
                          </optgroup>
                        ) : null}
                      </select>
                    </label>
                    <div><button type="submit" className={button}>{sl("config.pindah.lihat")}</button></div>
                  </form>
                ) : (
                  <p className="mt-3 text-sm text-ink-3">{sl("config.pindah.tanpa_kelas")}</p>
                )}
                {kelasDari ? (
                  <div className="mt-3 grid gap-2">
                    <h2 className="text-sm font-medium text-ink-1">{namaKelas(kelasDari)}</h2>
                    {tujuan.length === 0 ? <p className="text-sm text-ink-3">{sl("config.pindah.tanpa_tujuan")}</p> : null}
                    {muridDari.length > 0 ? (
                      <ul className="grid gap-1 text-sm text-ink-2">
                        {muridDari.map((m) => (
                          <li key={m.penempatan} className="grid gap-2 border-b border-line-1 px-3 py-2 sm:grid-cols-[1fr_auto] sm:items-center">
                            <span className="text-ink-1">{m.nama}</span>
                            {tujuan.length > 0 ? (
                              <form action={pindahKelasAction} noValidate className="flex flex-wrap items-center gap-2">
                                <input type="hidden" name="penempatan" value={m.penempatan} />
                                <input type="hidden" name="dari" value={kelasDari.node_id} />
                                <input type="hidden" name="sekolah" value={sekolahStruktur.id} />
                                <select name="kelas" className={field} required defaultValue="" aria-label={`${m.nama}: ${sl("config.pindah.ke")}`}>
                                  <option value="" disabled>{sl("config.pindah.ke")}</option>
                                  {tujuan.map((k) => <option key={k.node_id} value={k.node_id}>{namaKelas(k)}</option>)}
                                </select>
                                <TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.pindah.tombol")}<span className="pin-sr"> · {m.nama}</span></TombolKirim>
                              </form>
                            ) : null}
                            <a className="pin-tautan text-sm" href={`/konfigurasi/pindah?${new URLSearchParams({ dari: kelasDari.node_id, sekolah: sekolahStruktur.id, akhiri: m.penempatan }).toString()}#akhiri-${m.penempatan}`} data-akhiri={m.penempatan}>{sl("config.akhiri.buka")}<span className="pin-sr"> · {m.nama}</span></a>
                            {sp.akhiri === m.penempatan ? (
                              <FormAksi aksi={akhiriPendaftaranAction} awalan={`akhiri-${m.penempatan}`} id={`akhiri-${m.penempatan}`} className="grid gap-2 sm:col-span-2 rounded-[var(--radius-1)] bg-surface-2 p-3" data={{ "akhiri-form": m.penempatan }}
                                hasil={sp.bagian === "akhiri" ? hasilBidang(sp, "akhiri", ["alasan"], sl) : null}>
                                <SimpanIsian form={`akhiri-${m.penempatan}`} ditolak={sp.hasil === "gagal" && sp.bagian === "akhiri"} pemilik={pemilik} />
                                <h3 className="text-sm font-medium text-ink-1">{sl("config.akhiri.judul")} · {m.nama}</h3>
                                <p className="text-sm text-ink-2">{sl("config.akhiri.arti")}</p>
                                <input type="hidden" name="penempatan" value={m.penempatan} />
                                <input type="hidden" name="dari" value={kelasDari.node_id} />
                                <input type="hidden" name="sekolah" value={sekolahStruktur.id} />
                                <PilihAksi nama="alasan" label={sl("config.akhiri.alasan")} kelasLabel={label} kelas={field} required
                                  pilihan={ALASAN_AKHIRI.map((a) => ({ nilai: a, teks: sl(`config.akhiri.alasan.${a.toLowerCase()}` as HleEvent) }))} />
                                <div className={label}>
                                  <label htmlFor="akhiri-tanggal">{sl("config.akhiri.tanggal")}</label>
                                  <TanggalDenganGema jenis="date" id="akhiri-tanggal" name="tanggal" className={field} required defaultValue={hariIni} max={hariIni} locale={locale} />
                                </div>
                                <TeksAksi nama="keterangan" label={sl("config.akhiri.keterangan")} kelasLabel={label} kelas={field} textarea rows={2} maxLength={300} />
                                <div><TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.akhiri.tombol")}<span className="pin-sr"> · {m.nama}</span></TombolKirim></div>
                                {result("akhiri")}
                              </FormAksi>
                            ) : null}

                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Kosong jenis="belum" kalimat={sl("config.pindah.kosong")} />
                    )}
                  </div>
                ) : null}
                {result("pindah")}
                {/* 4.0 completion (owner decision 1): learners recorded without a class, placed by tempatkan_murid */}
                <div id="tempatkan" className="mt-4 grid gap-2">
                  <h2 className="text-sm font-medium text-ink-1">{sl("config.tempatkan.judul")}</h2>
                  <p className="text-sm text-ink-2">{sl("config.tempatkan.arti")}</p>
                  {tanpaKelas.length > 0 && kelasMurid.length > 0 ? (
                    <ul className="grid gap-1 text-sm text-ink-2" data-tanpa-kelas="">
                      {tanpaKelas.map((m) => (
                        <li key={m.person_id} className="grid gap-2 border-b border-line-1 px-3 py-2 sm:grid-cols-[1fr_auto] sm:items-center">
                          <span className="text-ink-1">{m.display_name} · <span className="pin-num">{m.institutional_id}</span></span>
                          <form action={tempatkanMuridAction} noValidate className="flex flex-wrap items-center gap-2">
                            <input type="hidden" name="orang" value={m.person_id} />
                            <input type="hidden" name="sekolah" value={sekolahStruktur.id} />
                            <select name="kelas" className={field} required defaultValue="" aria-label={`${m.display_name}: ${sl("config.tempatkan.ke")}`}>
                              <option value="" disabled>{sl("config.tempatkan.ke")}</option>
                              {kelasMurid.map((k) => <option key={k.node_id} value={k.node_id}>{namaKelas(k)}</option>)}
                            </select>
                            <TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.tempatkan.tombol")}<span className="pin-sr"> · {m.display_name}</span></TombolKirim>
                          </form>
                        </li>
                      ))}
                    </ul>
                  ) : tanpaKelas.length > 0 ? (
                    <p className="text-sm text-ink-3">{sl("config.pindah.tanpa_kelas")}</p>
                  ) : (
                    <Kosong jenis="belum" kalimat={sl("config.tempatkan.kosong")} />
                  )}
                  {result("tempatkan")}
                </div>
                <div id="kembali" className="mt-4 grid gap-2">
                  <h2 className="text-sm font-medium text-ink-1">{sl("config.kembali.judul")}</h2>
                  <p className="text-sm text-ink-2">{sl("config.kembali.arti")}</p>
                  {keluar.length > 0 ? (
                    <ul className="grid gap-1 text-sm text-ink-2" data-murid-keluar="">
                      {keluar.map((m) => (
                        <li key={m.person_id} className="grid gap-2 border-b border-line-1 px-3 py-2" data-keluar={m.person_id}>
                          <span className="text-ink-1">{m.display_name}{m.institutional_id ? <> · <span className="pin-num">{m.institutional_id}</span></> : null}
                            <span className="text-ink-3"> · {sl(`config.kembali.akhir.${(m.end_reason ?? "withdrawn").toLowerCase()}` as HleEvent)}{m.ended_at ? ` · ${when(m.ended_at, "baca")}` : ""}</span></span>
                          {m.di_sekolah_lain ? (
                            <p className="text-sm text-ink-3">{sl("config.kembali.di_sekolah_lain")}</p>
                          ) : (
                            <FormAksi aksi={daftarkanKembaliAction} awalan={`kembali-${m.enrollment_id}`} id={`kembali-${m.enrollment_id}`} className="grid gap-2 sm:grid-cols-[auto_auto_1fr_auto] sm:items-end"
                              hasil={hasilBidang(sp, "kembali", ["jenis", "alasan"], sl, { baris: m.enrollment_id })}>
                              <SimpanIsian form={`kembali-${m.enrollment_id}`} ditolak={sp.hasil === "gagal" && sp.bagian === "kembali" && sp.baris === m.enrollment_id} pemilik={pemilik} />
                              <input type="hidden" name="orang" value={m.person_id} />
                              <input type="hidden" name="sekolah" value={sekolahStruktur.id} />
                              <input type="hidden" name="pendaftaran" value={m.enrollment_id} />
                              <input type="hidden" name="baris" value={m.enrollment_id} />
                              <PilihAksi nama="jenis" label={sl("config.kembali.jenis")} kelasLabel={label} kelas={field} required awal={m.bisa_dikoreksi ? "" : "RETURN"}
                                pilihan={[...(m.bisa_dikoreksi ? [{ nilai: "CORRECTION", teks: sl("config.kembali.jenis.koreksi") }] : []), { nilai: "RETURN", teks: sl("config.kembali.jenis.kembali") }]} />
                              <label className={label}>{sl("config.kembali.kelas")}
                                <select name="kelas" className={field} defaultValue="">
                                  <option value="">{sl("config.kembali.kelas_semula")}</option>
                                  {kelasMurid.map((k) => <option key={k.node_id} value={k.node_id}>{namaKelas(k)}</option>)}
                                </select>
                              </label>
                              <TeksAksi nama="alasan" label={sl("config.kembali.alasan")} kelasLabel={label} kelas={field} required maxLength={300} />
                              <TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.kembali.tombol")}<span className="pin-sr"> · {m.display_name}</span></TombolKirim>
                            </FormAksi>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Kosong jenis="belum" kalimat={sl("config.kembali.kosong")} />
                  )}
                  {result("kembali")}
                </div>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-3">{sl("config.struktur.tanpa_sekolah")}</p>
            )}
          </section>
          ) : null}

          {/* BOB-44 / DAISY-32 (D-069(e), D-070(c)). PESERTA PENGEMBANGAN PROFESI: an existing teacher or staff member of
              this school is enrolled as a participant in a professional-learning Kelas. The people offered are those the
              database says hold a staff role here now; the places, this school's professional-learning Kelas and
              Tingkat. enrol_for_professional_learning decides again, creates no person, account or number, and audits.
              DAISY-34: the records this administrator may open are linked here, read-only, never as a figure. */}
          {/* B1: only the page's own section is drawn */}{tampilDi("peserta") ? (
<section id="peserta" hidden={!tampilDi("peserta") || undefined} className={card} aria-labelledby="pin-peserta">
            <h2 id="pin-peserta" className="font-medium">{sl("config.section.peserta")}</h2>
            {sekolahStruktur && peserta ? (
              <>
                <p className="mt-1 text-sm text-ink-2">{sl("config.peserta.arti")}</p>
                {/* Readiness (Daisy, 8 Nov): the person list is the school's staff; with none yet, say what makes one */}
                {peserta.tempat.length > 0 && peserta.calon.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-2" data-peserta-tanpa-calon="">{sl("config.peserta.tanpa_calon")}</p>
                ) : null}
                {peserta.tempat.length > 0 && peserta.calon.length > 0 ? (
                  <form action={daftarkanPesertaAction} noValidate className="mt-3 grid max-w-[var(--measure-narrow)] gap-2">
                    <input type="hidden" name="sekolah" value={sekolahStruktur.id} />
                    <div className="pin-baris-isian">
                    <label className={label}>{sl("config.peserta.orang")}
                      <select name="orang" className={field} required defaultValue="">
                        <option value="" disabled>—</option>
                        {peserta.calon.map((o) => <option key={o.id} value={o.id}>{o.nama}</option>)}
                      </select>
                    </label>
                    <label className={label}>{sl("config.peserta.tempat")}
                      <select name="tempat" className={field} required defaultValue="">
                        <option value="" disabled>—</option>
                        {peserta.tempat.map((k) => (
                          <option key={k.id} value={k.id}>{[k.tingkat, k.nama].filter(Boolean).join(" · ")}{k.tahun ? ` (${k.tahun})` : ""}</option>
                        ))}
                      </select>
                    </label>
                    </div>
                    <div><TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.peserta.daftarkan")}</TombolKirim></div>
                  </form>
                ) : peserta.tempat.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-3">{sl("config.peserta.tanpa_tempat")}</p>
                ) : null}
                {result("peserta")}
                {catatanPd.length > 0 ? (
                  <nav className="mt-3 text-sm" aria-label={sl("config.peserta.catatan")}>
                    <h2 className="font-medium text-ink-1">{sl("config.peserta.catatan")}</h2>
                    <ul className="mt-1 grid gap-1">
                      {catatanPd.map((k) => (
                        <li key={k.id}>
                          <Link href={alamatCatatan(k.id)} className={tautanTempat}>
                            {k.nama}{k.tahun ? ` (${k.tahun})` : ""}<TandaTautan />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-3">{sl("config.struktur.tanpa_sekolah")}</p>
            )}
          </section>
          ) : null}

          {/* BOB-15 + DAISY-12 (D-037 step 2; D-101(f)). LAPORAN MASALAH: the school resolves what it can (tier 1), the
              PINTAR team reads every school's (tier 2). Open reports first, a stopped class first among them. Each is
              moved forward once at a time with the next step written to its reporter; move_support_report decides
              who may, and audits it. */}
          {/* B1: only the page's own section is drawn */}{tampilDi("laporan-masalah") ? (
<section id="laporan-masalah" hidden={!tampilDi("laporan-masalah") || undefined} className={card} aria-labelledby="pin-laporan-masalah">
            <h2 id="pin-laporan-masalah" className="font-medium">{sl("config.section.laporan_masalah")}</h2>
            <p className="mt-1 text-sm text-ink-2">{sl(platformKonteks ? "lapor.triase.arti_platform" : "lapor.triase.arti")}</p>
            {/* E-K4: a move is answered in its report's row (it comes back with the row and its page); a refusal that
                names no row on this page is said here, above the list */}
            {sp.bagian === "laporan-masalah" && sp.lapor && !laporan.some((l) => l.id === sp.baris) ? hasilLapor() : null}
            {laporan.length === 0 ? (
              <Kosong jenis="belum" kalimat={sl("lapor.triase.kosong")} />
            ) : (
              <ul className="mt-3 grid gap-2 text-sm">
                {laporan.map((l) => (
                  // B1 §1 «Laporan masalah»: each report an article named by what happened; its state a badge, «Menghentikan
                  // kelas» an attention badge with its icon; the two other answers a description list; its one action,
                  // «Ubah status», opens in place (?ubah=), named with its report
                  <li key={l.id} id={`laporan-${l.id}`} data-laporan={l.id} data-terbuka={ubah === l.id ? "" : undefined}
                    className={`rounded-[var(--radius-1)] px-3 py-3 ${ubah === l.id ? "bg-surface-2" : "border-b border-line-1"}`}>
                    <article className="grid gap-2" aria-labelledby={`laporan-judul-${l.id}`}>
                      <h2 id={`laporan-judul-${l.id}`} className="font-medium text-ink-1">{l.terjadi}</h2>
                      <p className="text-ink-2">{when(l.dibuat, "cap", l.zona)} · {l.pelapor} · {roleLabel(l.peran)}{l.sekolah ? ` · ${l.sekolah}` : ""}</p>
                      <p className="flex flex-wrap items-center gap-2">
                        <strong className="pin-pill pin-neutral" data-status-laporan="">{sl(kunciStatusLaporan(l.status))}</strong>
                        {l.hentikanKelas ? <span className="pin-pill pin-attention pin-pill-ikon"><Ikon nama="triangle-alert" />{sl("lapor.hentikan.singkat")}</span> : null}
                      </p>
                      <dl className="grid gap-1 text-ink-2">
                        <div><dt className="text-ink-3">{sl("lapor.baca.lakukan")}</dt><dd>{l.lakukan}</dd></div>
                        <div><dt className="text-ink-3">{sl("lapor.baca.harapan")}</dt><dd>{l.harapan}</dd></div>
                      </dl>
                      <p className="text-ink-3">
                        <span>{kataHalaman(l.halaman, locale)}</span>
                        {l.rujukan ? <> · {sl("lapor.rujukan")} <span className="pin-num">{l.rujukan}</span></> : null}
                        {/* L4 (CR-85): the build, the kept technical exception, in the platform operator's triage only (investigation §E item 22) */}
                        {platformIni && l.build ? <> · <span className="pin-num">{l.build.slice(0, 7)}</span></> : null}
                      </p>
                      {l.perangkat ? <p className="text-xs text-ink-3">{l.perangkat}</p> : null}
                      {l.tangkapan ? (
                        <a className={tautanTempat} href={`/api/assets/read-url?alih=1&path=${encodeURIComponent(l.tangkapan)}`}>{sl("lapor.triase.tangkapan")}</a>
                      ) : null}
                      {l.langkah ? <p className="text-ink-1">{sl("lapor.langkah")} {l.langkah}</p> : null}
                      {langkahBerikut(l.status).length > 0 && ubah !== l.id ? (
                        <Link href={tautanUbah(l.id, `laporan-${l.id}`)} className={button} data-buka-ubah="">
                          {sl("lapor.triase.ubah")}<span className="pin-sr"> · {l.terjadi.slice(0, 80)}</span>
                        </Link>
                      ) : null}
                      {langkahBerikut(l.status).length > 0 && ubah === l.id ? (
                        <FormAksi aksi={pindahkanLaporanAksi} awalan={`laporan-${l.id}`} id={`form-laporan-${l.id}`} className="flex flex-wrap items-end gap-2" ariaLabel={`${sl("lapor.triase.ubah")} · ${l.terjadi.slice(0, 80)}`}
                          hasil={hasilBidang(sp, "laporan-masalah", ["status", "langkah"], sl, { baris: l.id, kode: sp.lapor, kunci: (k) => kunciKodeLaporan(k as KodeLaporan) })}>
                          <SimpanIsian form={`form-laporan-${l.id}`} ditolak={sp.hasil === "gagal" && sp.bagian === "laporan-masalah" && sp.baris === l.id} pemilik={pemilik} />
                          <input type="hidden" name="laporan" value={l.id} />
                          <input type="hidden" name="hal_lapor" value={String(halLapor)} />
                          <PilihAksi nama="status" label={sl("lapor.triase.ubah")} kelasLabel={label} kelas={field} required awal={langkahBerikut(l.status)[0]}
                            pilihan={langkahBerikut(l.status).map((x) => ({ nilai: x, teks: sl(kunciStatusLaporan(x)) }))} />
                          <TeksAksi nama="langkah" label={sl("lapor.triase.langkah")} kelasLabel={label} kelas={field} required maxLength={500} autoComplete="off" autoFocus />
                          <TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("lapor.triase.simpan")}</TombolKirim>
                          <Link href={tautanUbah(null, `laporan-${l.id}`)} className={tautanTempat}>{s("config.angkat.batal")}</Link>
                        </FormAksi>
                      ) : null}
                      {sp.bagian === "laporan-masalah" && sp.lapor && sp.baris === l.id && !(sp.hasil === "gagal" && sp.bidang) ? hasilLapor() : null}
                    </article>
                  </li>
                ))}
              </ul>
            )}
            <Penomoran halaman={halLapor} lagi={lagiLapor} ke={(n) => tautanHalaman(jalanIni, sp, "hal_lapor", n, "laporan-masalah")} locale={locale}
              benda={sl("koleksi.benda.laporan")} jumlah={laporan.length} />
          </section>
          ) : null}

          {/* #148 (D-094(a)(b)(g)(h), D-100). PEMELIHARAAN DAN PENGUMUMAN. Scheduling is two steps: the scope and the
              time are checked first (a plain GET), and the second step shows the assessments that window would meet,
              with the latest one's end, before anything is saved (D-094(g)); it warns, it does not forbid. The list
              ends or starts a window with a reason; «Hentikan sekarang» is Admin platform's alone, separate, and
              confirmed by the typed phrase. The database decides who may do each, and audits it (D-093). */}
          {/* B1: only the page's own section is drawn */}{tampilDi("pemeliharaan") ? (
<section id="pemeliharaan" hidden={!tampilDi("pemeliharaan") || undefined} className={card} aria-labelledby="pin-pemeliharaan">
            <h2 id="pin-pemeliharaan" className="font-medium">{sl("config.section.pemeliharaan")}</h2>
            <p className="mt-1 text-sm text-ink-2">{sl("config.pemeliharaan.arti")}</p>
            {result("pemeliharaan")}
            {/* B1 §1 «Pemeliharaan dan pengumuman»: a form in two steps, then the windows as records, then the notices,
                then (Admin platform only) «Hentikan sekarang», last and set apart. Each part is a region under its h2,
                the section page's h1 naming the whole. */}
            <section className="mt-3 grid gap-2" aria-labelledby="pin-pm-jadwal">
              <h2 id="pin-pm-jadwal" className="font-medium">{sl("config.pemeliharaan.jadwalkan")}</h2>
              <form method="get" action="/konfigurasi/pemeliharaan#pin-pm-jadwal" className="grid max-w-[var(--measure-narrow)] gap-2">
                <input type="hidden" name="pm_cek" value="1" />
                <fieldset className="grid gap-1 text-sm">
                  <legend className="text-ink-2">{sl("config.pemeliharaan.cakupan")}</legend>
                  {platformIni ? (
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name="pm_platform" value="1" defaultChecked={pmPlatform} /> {sl("config.pemeliharaan.platform")}
                    </label>
                  ) : null}
                  {sekolahKu.map((i) => (
                    <label key={i.id} className="flex items-center gap-2">
                      <input type="checkbox" name="pm_sekolah" value={i.id} defaultChecked={pmSekolah.includes(i.id)} /> {i.name}
                    </label>
                  ))}
                </fieldset>
                {/* A2b D1 (Daisy, A2B-PILIH-KELAS-KATA §1): once one school is chosen, its classes; none chosen is the
                    whole school. The planned hint, never the emergency's: the class's work is held, its people are not */}
                {pmSatuSekolah && kelasPm.length > 0 ? (
                  <fieldset className="grid gap-1 text-sm" aria-describedby="pin-pm-kelas-petunjuk" data-pm-kelas="">
                    <legend className="text-ink-2">{sl("config.pemeliharaan.darurat.kelas")}</legend>
                    {kelasPm.map((k) => (
                      <label key={k.id} className="flex items-center gap-2">
                        <input type="checkbox" name="pm_kelas" value={k.id} defaultChecked={pmKelas.includes(k.id)} /> {k.tahun ? `${k.nama} · ${k.tahun}` : k.nama}
                      </label>
                    ))}
                    <p id="pin-pm-kelas-petunjuk" className="text-ink-2">{sl("config.pemeliharaan.kelas_petunjuk")}</p>
                  </fieldset>
                ) : null}
                <div className="pin-baris-isian">
                  <div className={label}>
                    <label htmlFor="cfg-pm-mulai">{isi(sl("config.pemeliharaan.mulai"), { zona: kataZona(zonaPm) })}</label>
                    <TanggalDenganGema jenis="datetime-local" id="cfg-pm-mulai" name="pm_mulai" className={field} defaultValue={sp.pm_mulai ?? ""} locale={locale} zona={zonaPm} />
                  </div>
                  <div className={label}>
                    <label htmlFor="cfg-pm-selesai">{isi(sl("config.pemeliharaan.selesai"), { zona: kataZona(zonaPm) })}</label>
                    <TanggalDenganGema jenis="datetime-local" id="cfg-pm-selesai" name="pm_selesai" className={field} defaultValue={sp.pm_selesai ?? ""} locale={locale} zona={zonaPm} />
                  </div>
                </div>
                <div><button type="submit" className={button}>{sl("config.pemeliharaan.periksa")}</button></div>
              </form>
              {pmCek ? (
                <div className="grid max-w-[var(--measure-narrow)] gap-2 rounded-[var(--radius-1)] bg-surface-2 px-3 py-2 text-sm" data-tabrakan="1">
                  {tabrakan && Number((tabrakan as { asesmen?: number }).asesmen) > 0 ? (
                    <div className="pin-banner pin-attention" role="status" data-tabrakan-perhatian="">
                      <Ikon nama="triangle-alert" />
                      <p className="text-ink-1">
                        <strong>{sl("config.pemeliharaan.tabrakan.perhatian")}</strong>{" "}
                        {Number((tabrakan as { asesmen: number }).asesmen)} {sl("config.pemeliharaan.tabrakan.jumlah")}{" "}
                        {(tabrakan as { terakhir_selesai?: string | null }).terakhir_selesai ? (
                          <>
                            {sl("config.pemeliharaan.tabrakan.terakhir")} {when((tabrakan as { terakhir_selesai: string }).terakhir_selesai, "cap", zonaPmPilih)}.{" "}
                            {sl("config.pemeliharaan.tabrakan.saran")} {when((tabrakan as { terakhir_selesai: string }).terakhir_selesai, "cap", zonaPmPilih)}.
                          </>
                        ) : null}
                      </p>
                    </div>
                  ) : tabrakan ? (
                    <p role="status">{sl("config.pemeliharaan.tabrakan.nihil")}</p>
                  ) : galatTabrakan ? (
                    <BarisHasil nada="gagal">{sl(galatTabrakan.details === "MAINTENANCE_NODE_INVALID" ? "galat.maintenance_planned_node_invalid" : "galat.maintenance_input_invalid")}</BarisHasil>
                  ) : null}
                  <FormAksi aksi={jadwalkanPemeliharaanAction} awalan="pm-jadwal" id="pm-jadwal" className="grid gap-2"
                    hasil={asalKini === "jadwal" ? hasilBidang(sp, "pemeliharaan", ["alasan_kode"], sl) : null}>
                    <SimpanIsian form="pm-jadwal" ditolak={sp.hasil === "gagal" && asalKini === "jadwal"} pemilik={pemilik} />
                    <input type="hidden" name="asal" value="jadwal" />
                    {pmPlatform ? <input type="hidden" name="platform" value="1" /> : null}
                    {pmPlatform ? null : pmSekolah.map((id) => <input key={id} type="hidden" name="sekolah" value={id} />)}
                    {pmKelas.map((k) => <input key={k} type="hidden" name="kelas" value={k} />)}
                    <input type="hidden" name="mulai" value={sp.pm_mulai ?? ""} />
                    <input type="hidden" name="selesai" value={sp.pm_selesai ?? ""} />
                    <TeksAksi nama="pesan" label={sl("config.pemeliharaan.pesan")} opsional={sl("bentuk.opsional")} kelasLabel={label} kelas={field} textarea rows={2} maxLength={500} />
                    {/* A2b D2 (Daisy, A2-KATA-DESAIN B1): the reason from the list, required; «Lainnya» with its text */}
                    <RadioAksi nama="alasan_kode" legenda={sl("config.pemeliharaan.alasan.legenda")} kelas="grid gap-1 text-sm" kelasPilihan="flex items-center gap-2" required data={{ "pm-alasan": "" }}
                      hint={{ id: "pin-pm-alasan-petunjuk", teks: sl("config.pemeliharaan.alasan.petunjuk") }}
                      pilihan={KODE_ALASAN.map((k) => ({ nilai: k, teks: sl(`pemeliharaan.alasan.${k}`) }))} />
                    <TeksAksi nama="alasan" label={sl("config.pemeliharaan.alasan.jelaskan")} kelasLabel={label} kelas={field} maxLength={120} />
                    <CentangAksi nama="umumkan" nilaiKirim="1" label={sl("config.pemeliharaan.umumkan")} kelasPilihan="flex items-center gap-2 text-sm" awal={sp.pm_umumkan === "1"} />
                    <div><TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.pemeliharaan.jadwalkan")}</TombolKirim></div>
                  </FormAksi>
                </div>
              ) : null}
              {result("pemeliharaan", "jadwal")}
              {sp.hasil === "gagal" && !sp.bidang && asalKini === "jadwal" ? <FokusPeringatan /> : null}
            </section>

            <section className="mt-4" aria-labelledby="pin-pm-daftar">
              <h2 id="pin-pm-daftar" className="font-medium">{sl("config.pemeliharaan.daftar")}</h2>
              {kelola && kelola.pemeliharaan.length > 0 ? (
                <ul className="mt-2 grid gap-2 text-sm">
                  {kelola.pemeliharaan.map((w) => {
                    // B1 §1 «Records»: a window's one action (end or cancel it) at its row's end, named with the window,
                    // opening its reason in place
                    // A2a (Daisy A4): a class stop in force names its classes, when and by whom; its lift is «Akhiri penghentian»
                    const daruratKelas = w.jenis === "EMERGENCY" && w.kelas !== null && w.keadaan === "AKTIF";
                    const akhiriTerencana = w.jenis === "PLANNED" && w.keadaan === "AKTIF";
                    const kata = daruratKelas ? sl("config.pemeliharaan.darurat.akhiri")
                      : sl(w.keadaan === "AKTIF" ? "config.pemeliharaan.akhiri" : "config.pemeliharaan.batalkan");
                    const nama = `${w.platform ? sl("config.pemeliharaan.platform") : w.sekolah.join(", ")}, ${when(w.mulai, "hariJam", zonaJendela(w.platform))}`;
                    return (
                    <li key={w.id} id={`jendela-${w.id}`} data-jendela={w.id} data-terbuka={ubah === w.id ? "" : undefined}
                      className={`grid gap-1 rounded-[var(--radius-1)] px-3 py-2 ${ubah === w.id ? "bg-surface-2" : "border-b border-line-1"}`}>
                      {daruratKelas ? (
                        <span className="text-ink-1" data-baris-henti="">
                          <strong>{isi(sl("config.pemeliharaan.darurat.baris"), {
                            kelas: (w.kelas ?? []).join(", "),
                            jam: jam(w.sejak ?? w.mulai, zonaJendela(w.platform)),
                            zona: kataZona(zonaJendela(w.platform)),
                            nama: w.oleh ?? TANPA_NAMA,
                          })}</strong>
                          {" · "}{w.sekolah.join(", ")}
                        </span>
                      ) : (
                      <span className="text-ink-1">
                        <strong>{sl(`config.pemeliharaan.keadaan.${w.keadaan}` as HleEvent)}</strong>
                        {" · "}{sl(`config.pemeliharaan.jenis.${w.jenis}` as HleEvent)}
                        {/* A2b (Daisy, BL-2): a class window names its class(es) in its row, before the confirmation does */}
                        {w.kelas && w.kelas.length > 0 ? <>{" · "}{isi(sl("pemeliharaan.tempat.kelas"), { kelas: w.kelas.join(", ") })}</> : null}
                        {" · "}{w.platform ? sl("config.pemeliharaan.platform") : w.sekolah.join(", ")}
                      </span>
                      )}
                      <span className="text-ink-2">
                        {when(w.mulai, "hariJam", zonaJendela(w.platform))} {w.selesai ? <>{sl("config.pemeliharaan.hingga")} {when(w.selesai, "hariJam", zonaJendela(w.platform))}</> : <>· {sl("config.pemeliharaan.tanpa_akhir")}</>}
                      </span>
                      {w.pesan ? <span className="text-ink-2">{w.pesan}</span> : null}
                      {/* A2b (Daisy, BL-2; THE PLAN §5.3 F): who scheduled it */}
                      {w.jenis === "PLANNED" && w.oleh ? <span className="text-xs text-ink-3">{isi(sl("config.pemeliharaan.dijadwalkan_oleh"), { nama: w.oleh })}</span> : null}
                      {/* A2b (Daisy, C-5): a coded reason is shown to the affected, so it reads «Alasan: …»; an old free text keeps
                          «Alasan (dicatat): …» */}
                      <span className="text-xs text-ink-3">{w.jenis === "PLANNED" && kunciAlasan(kodeAlasan(w.alasan))
                        ? isi(sl("pemeliharaan.alasan.baris"), { alasan: kataAlasan(w) }) : `${sl("config.pemeliharaan.alasan")}: ${w.alasan}`}</span>
                      {w.menguasai && w.keadaan !== "BERAKHIR" ? (
                        ubah !== w.id ? (
                          <div>
                            <Link href={tautanUbah(w.id, `jendela-${w.id}`)} className={button} data-buka-ubah="">
                              {kata}<span className="pin-sr"> · {nama}</span>
                            </Link>
                          </div>
                        ) : (
                          <FormAksi aksi={ubahPemeliharaanAction} awalan={`ubah-${w.id}`} id={`ubah-${w.id}`} className="flex flex-wrap items-end gap-2" ariaLabel={`${kata} · ${nama}`}
                    hasil={asalKini === "jendela" && sp.ubah === w.id ? hasilBidang(sp, "pemeliharaan", ["alasan"], sl) : null}>
                    <SimpanIsian form={`ubah-${w.id}`} ditolak={sp.hasil === "gagal" && asalKini === "jendela"} pemilik={pemilik} /><input type="hidden" name="asal" value="jendela" /><input type="hidden" name="hal_jendela" value={String(halJendela)} />
                            <input type="hidden" name="jendela" value={w.id} />
                            {daruratKelas ? <input type="hidden" name="darurat" value="1" /> : null}
                            {akhiriTerencana ? null : (
                              <TeksAksi nama="alasan" label={sl("config.pemeliharaan.alasan")} kelasLabel={label} kelas={field} required maxLength={300} autoComplete="off" autoFocus />
                            )}
                            {w.keadaan !== "AKTIF" ? (
                              <TombolKirim className={button} name="aksi" value="MULAI" sibuk={s("tombol.memproses")}>{sl("config.pemeliharaan.mulai_sekarang")}</TombolKirim>
                            ) : null}
                            <KonfirmasiBahaya sibuk={s("tombol.memproses")} id={`jendela-${w.id}`} tombol={kata}
                              tanya={daruratKelas ? isi(sl("config.pemeliharaan.darurat.akhiri_tanya"), {
                                kelas: (w.kelas ?? []).join(", "),
                                m: String(w.ditahan ?? 0),
                              })
                                // A2b (Daisy, A2B-PERPANJANG-KATA §2): a planned window under way says what follows, in its scope
                                : w.jenis === "PLANNED" && w.keadaan === "AKTIF" ? isi(sl(kunciAkhiriTanya(w)), { kelas: (w.kelas ?? []).join(", ") })
                                : sl("config.pemeliharaan.akhiri.tanya")} ya={kata}
                              batal={s("bahaya.batal")} nama="aksi" nilai="AKHIRI"
                              // A2b (Daisy, C-6): a planned window's early end opens as its confirmation, the reason inside it
                              // and one «Batal», which closes the panel
                              terbuka={akhiriTerencana || undefined} batalKe={akhiriTerencana ? tautanUbah(null, `jendela-${w.id}`) : undefined}
                              akibat={akhiriTerencana ? (
                                <TeksAksi nama="alasan" label={sl("config.pemeliharaan.alasan")} kelasLabel={label} kelas={field} required maxLength={300} autoComplete="off" autoFocus />
                              ) : undefined} />
                            {akhiriTerencana ? null : <Link href={tautanUbah(null, `jendela-${w.id}`)} className={tautanTempat}>{s("config.angkat.batal")}</Link>}
                          </FormAksi>
                        )
                      ) : daruratKelas ? (
                        <p className="text-ink-2" data-hanya-admin="">{sl("config.pemeliharaan.darurat.hanya_admin")}</p>
                      ) : null}
                      {/* A2b D3 (Daisy, A2B-PERPANJANG-KATA §1): «Perpanjang» on a planned window with an end, scheduled or
                          under way, that the reader controls. Two steps, as scheduling: the new end is checked first, with
                          the advisory count for the added period; then the reason and «Simpan perpanjangan» */}
                      {bolehPerpanjang(w) ? (
                        idPanjang !== w.id || !barisPm || !zonaBarisPm ? (
                          <div>
                            <Link href={tautanPanjang(w.id, `jendela-${w.id}`)} className={button} data-buka-perpanjang="">
                              {sl("config.pemeliharaan.perpanjang")}<span className="pin-sr"> · {nama}</span>
                            </Link>
                          </div>
                        ) : (
                          <div className="grid gap-2 rounded-[var(--radius-1)] bg-surface-2 px-3 py-2" role="group" aria-labelledby={`perpanjang-${w.id}`} data-perpanjang="">
                            <h3 id={`perpanjang-${w.id}`} className="font-medium">{sl("config.pemeliharaan.perpanjang.judul")}</h3>
                            {barisPm.ends_at ? (
                              <p className="text-ink-2">{isi(sl("config.pemeliharaan.perpanjang.sekarang"), { jam_zona: jamPm(barisPm.ends_at, zonaBarisPm) })}</p>
                            ) : null}
                            <form method="get" action="/konfigurasi/pemeliharaan#pin-pm-daftar" className="flex flex-wrap items-end gap-2">
                              <input type="hidden" name="panjang" value={w.id} />
                              {typeof sp.sekolah === "string" && sp.sekolah ? <input type="hidden" name="sekolah" value={sp.sekolah} /> : null}
                              {typeof sp.hal_jendela === "string" && sp.hal_jendela ? <input type="hidden" name="hal_jendela" value={sp.hal_jendela} /> : null}
                              <div className={label}>
                                <label htmlFor="cfg-pp-selesai">{isi(sl("config.pemeliharaan.perpanjang.selesai_baru"), { zona: kataZona(zonaBarisPm) })}</label>
                                <TanggalDenganGema jenis="datetime-local" id="cfg-pp-selesai" name="pp_selesai" className={field} defaultValue={sp.pp_selesai ?? ""} locale={locale} zona={zonaBarisPm} />
                              </div>
                              <button type="submit" className={button}>{sl("config.pemeliharaan.periksa")}</button>
                            </form>
                            {tabrakanPerpanjang && Number((tabrakanPerpanjang as { asesmen?: number }).asesmen) > 0 ? (
                              <div className="pin-banner pin-attention" role="status" data-tabrakan-perpanjang="">
                                <Ikon nama="triangle-alert" />
                                <p className="text-ink-1">
                                  <strong>{sl("config.pemeliharaan.tabrakan.perhatian")}</strong>{" "}
                                  {Number((tabrakanPerpanjang as { asesmen: number }).asesmen)} {sl("config.pemeliharaan.tabrakan.jumlah")}
                                </p>
                              </div>
                            ) : tabrakanPerpanjang ? (
                              <p role="status">{sl("config.pemeliharaan.tabrakan.nihil")}</p>
                            ) : null}
                            {ppSelesai ? (
                              <FormAksi aksi={perpanjangPemeliharaanAction} awalan={`pp-${w.id}`} id={`pp-${w.id}`} className="flex flex-wrap items-end gap-2" ariaLabel={`${sl("config.pemeliharaan.perpanjang.judul")} · ${nama}`}
                                hasil={asalKini === "jendela" ? hasilBidang(sp, "pemeliharaan", ["alasan"], sl, { baris: w.id }) : null}>
                                <SimpanIsian form={`pp-${w.id}`} ditolak={sp.hasil === "gagal" && asalKini === "jendela" && sp.baris === w.id} pemilik={pemilik} />
                                <input type="hidden" name="asal" value="jendela" /><input type="hidden" name="hal_jendela" value={String(halJendela)} />
                                <input type="hidden" name="jendela" value={w.id} /><input type="hidden" name="baris" value={w.id} />
                                <input type="hidden" name="selesai" value={sp.pp_selesai ?? ""} />
                                <TeksAksi nama="alasan" label={sl("config.pemeliharaan.alasan")} kelasLabel={label} kelas={field} required maxLength={300} />
                                <TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.pemeliharaan.perpanjang.simpan")}</TombolKirim>
                                <Link href={tautanUbah(null, `jendela-${w.id}`)} className={tautanTempat}>
                                  {sl("config.pemeliharaan.perpanjang.batal")}
                                </Link>
                              </FormAksi>
                            ) : (
                              <div><Link href={tautanUbah(null, `jendela-${w.id}`)} className={tautanTempat}>
                                {sl("config.pemeliharaan.perpanjang.batal")}
                              </Link></div>
                            )}
                          </div>
                        )
                      ) : null}
                    </li>
                    );
                  })}
                </ul>
              ) : (
                <Kosong jenis="belum" kalimat={sl("config.pemeliharaan.kosong")} />
              )}
              {result("pemeliharaan", "jendela")}
              {sp.hasil === "gagal" && !sp.bidang && asalKini === "jendela" ? <FokusPeringatan /> : null}
              <Penomoran halaman={halJendela} lagi={kelola?.lagiPemeliharaan === true} ke={(n) => tautanHalaman(jalanIni, sp, "hal_jendela", n, "pemeliharaan")} locale={locale}
                benda={sl("koleksi.benda.jendela")} jumlah={kelola?.pemeliharaan.length ?? 0} />
            </section>

            <section className="mt-4" aria-labelledby="pin-pm-umum">
              <h2 id="pin-pm-umum" className="font-medium">{sl("config.pemeliharaan.pengumuman")}</h2>
              <p className="mt-1 text-sm text-ink-2">{sl("config.pemeliharaan.pengumuman.arti")}</p>
              {kelola && kelola.pengumuman.length > 0 ? (
                <ul className="mt-2 grid gap-2 text-sm">
                  {kelola.pengumuman.map((n) => {
                    const kata = sl("config.pemeliharaan.pengumuman.tarik");
                    const nama = n.pesan.slice(0, 80);
                    return (
                    <li key={n.id} id={`pengumuman-${n.id}`} data-pengumuman={n.id} data-terbuka={ubah === n.id ? "" : undefined}
                      className={`grid gap-1 rounded-[var(--radius-1)] px-3 py-2 ${ubah === n.id ? "bg-surface-2" : "border-b border-line-1"}`}>
                      <span className="text-ink-1">{n.pesan}</span>
                      <span className="text-ink-2">
                        {when(n.terbit, "hariJam", zonaJendela(n.platform))} {sl("config.pemeliharaan.hingga")} {when(n.sampai, "hariJam", zonaJendela(n.platform))}
                        {n.platform ? <> · {sl("config.pemeliharaan.platform")}</> : null}
                        {n.ditarik ? <> · <strong className="pin-pill pin-neutral">{sl("config.pemeliharaan.pengumuman.ditarik")}</strong></> : null}
                      </span>
                      {n.boleh && !n.ditarik ? (
                        ubah !== n.id ? (
                          <div>
                            <Link href={tautanUbah(n.id, `pengumuman-${n.id}`)} className={button} data-buka-ubah="">
                              {kata}<span className="pin-sr"> · {nama}</span>
                            </Link>
                          </div>
                        ) : (
                          <FormAksi aksi={tarikPengumumanAction} awalan={`tarik-${n.id}`} id={`tarik-${n.id}`} className="flex flex-wrap items-end gap-2" ariaLabel={`${kata} · ${nama}`}
                    hasil={asalKini === "tarik" && sp.ubah === n.id ? hasilBidang(sp, "pemeliharaan", ["alasan"], sl) : null}>
                    <SimpanIsian form={`tarik-${n.id}`} ditolak={sp.hasil === "gagal" && asalKini === "tarik"} pemilik={pemilik} /><input type="hidden" name="asal" value="tarik" /><input type="hidden" name="hal_pengumuman" value={String(halPengumuman)} />
                            <input type="hidden" name="pengumuman" value={n.id} />
                            <TeksAksi nama="alasan" label={sl("config.pemeliharaan.alasan")} kelasLabel={label} kelas={field} required maxLength={300} autoComplete="off" autoFocus />
                            <KonfirmasiBahaya sibuk={s("tombol.memproses")} id={`pengumuman-${n.id}`} tombol={kata} tanya={sl("config.pemeliharaan.pengumuman.tarik.tanya")} ya={kata}
                              batal={s("bahaya.batal")} />
                            <Link href={tautanUbah(null, `pengumuman-${n.id}`)} className={tautanTempat}>{s("config.angkat.batal")}</Link>
                          </FormAksi>
                        )
                      ) : null}
                    </li>
                    );
                  })}
                </ul>
              ) : (
                <Kosong jenis="belum" kalimat={sl("config.pemeliharaan.pengumuman.kosong")} />
              )}
              {result("pemeliharaan", "tarik")}
              <Penomoran halaman={halPengumuman} lagi={kelola?.lagiPengumuman === true} ke={(n) => tautanHalaman(jalanIni, sp, "hal_pengumuman", n, "pemeliharaan")} locale={locale}
                benda={sl("koleksi.benda.pengumuman")} jumlah={kelola?.pengumuman.length ?? 0} />
              <FormAksi aksi={terbitkanPengumumanAction} awalan="pm-umumkan" id="pm-umumkan" className="mt-3 grid max-w-[var(--measure-narrow)] gap-2"
                hasil={null}>
                <SimpanIsian form="pm-umumkan" ditolak={sp.hasil === "gagal" && asalKini === "umumkan"} pemilik={pemilik} />
                <input type="hidden" name="asal" value="umumkan" />
                <fieldset className="grid gap-1 text-sm">
                  <legend className="text-ink-2">{sl("config.pemeliharaan.cakupan")}</legend>
                  {platformIni ? (
                    <label className="flex items-center gap-2"><input type="checkbox" name="platform" value="1" defaultChecked={sp.pu_platform === "1"} /> {sl("config.pemeliharaan.platform")}</label>
                  ) : null}
                  {sekolahKu.map((i) => (
                    <label key={i.id} className="flex items-center gap-2"><input type="checkbox" name="sekolah" value={i.id} defaultChecked={puSekolah.includes(i.id)} /> {i.name}</label>
                  ))}
                </fieldset>
                <TeksAksi nama="pesan" label={sl("config.pemeliharaan.pengumuman.pesan")} kelasLabel={label} kelas={field} required maxLength={500} />
                <div className="pin-baris-isian">
                  <div className={label}>
                    <label htmlFor="cfg-pengumuman-terbit">{isi(sl("config.pemeliharaan.pengumuman.terbit"), { zona: kataZona(zonaPm) })}</label>
                    <TanggalDenganGema jenis="datetime-local" id="cfg-pengumuman-terbit" name="terbit" className={field} defaultValue={sp.pu_terbit ?? ""} locale={locale} zona={zonaPm} />
                  </div>
                  <div className={label}>
                    <label htmlFor="cfg-pengumuman-sampai">{isi(sl("config.pemeliharaan.pengumuman.sampai"), { zona: kataZona(zonaPm) })}</label>
                    <TanggalDenganGema jenis="datetime-local" id="cfg-pengumuman-sampai" name="sampai" className={field} defaultValue={sp.pu_sampai ?? ""} required locale={locale} zona={zonaPm} />
                  </div>
                </div>
                <div><TombolKirim className={primer} sibuk={s("tombol.memproses")}>{sl("config.pemeliharaan.pengumuman.terbitkan")}</TombolKirim></div>
              </FormAksi>
              {result("pemeliharaan", "umumkan")}
              {sp.hasil === "gagal" && !sp.bidang && asalKini === "umumkan" ? <FokusPeringatan /> : null}
            </section>

            {hentiDiSini ? (
              <section className="mt-6 grid gap-2 rounded-[var(--radius-1)] border border-line-1 px-3 py-3" data-hentikan="1" aria-labelledby="pin-pm-henti">
                <h2 id="pin-pm-henti" className="font-medium">{sl("config.pemeliharaan.darurat.judul")}</h2>
                <p className="text-sm text-ink-2">{sl("config.pemeliharaan.darurat.arti")}</p>
                {/* A2a (Daisy A1): «Satu kelas atau lebih», two plain-GET steps (one school, then its classes) before the
                    impact sentence; the stop itself is the form below, which then carries the school and the classes */}
                {sekolahKu.length > 0 ? (
                <form method="get" action="/konfigurasi/pemeliharaan#pin-pm-henti" className="grid max-w-[var(--measure-narrow)] gap-2" data-henti-kelas="1">
                  <fieldset className="grid gap-1 text-sm">
                    <legend className="text-ink-2">{sl("config.pemeliharaan.darurat.kelas")}</legend>
                    {sekolahKu.map((i) => (
                      <label key={i.id} className="flex items-center gap-2"><input type="radio" name="hk_sekolah" value={i.id} defaultChecked={hkSekolah === i.id} /> {i.name}</label>
                    ))}
                  </fieldset>
                  {hkSekolah && kelasHenti.length > 0 ? (
                    <fieldset className="grid gap-1 text-sm" aria-describedby="pin-hk-petunjuk">
                      <legend className="text-ink-2">{namaSekolahHk}</legend>
                      {kelasHenti.map((k) => (
                        <label key={k.id} className="flex items-center gap-2">
                          <input type="checkbox" name="hk_kelas" value={k.id} defaultChecked={hkKelas.includes(k.id)} /> {k.tahun ? `${k.nama} · ${k.tahun}` : k.nama}
                        </label>
                      ))}
                      <p id="pin-hk-petunjuk" className="text-ink-2">{sl("config.pemeliharaan.darurat.kelas_petunjuk")}</p>
                    </fieldset>
                  ) : null}
                  <div><button type="submit" className={button}>{sl("config.pemeliharaan.periksa")}</button></div>
                </form>
                ) : null}
                {hkDitolak ? (
                  <BarisHasil nada="gagal">{sl("galat.maintenance_node_invalid")}</BarisHasil>
                ) : dampak ? (
                  <p role="status" className="max-w-[var(--measure-narrow)] rounded-[var(--radius-1)] bg-surface-2 px-3 py-2 text-sm" data-dampak="1">
                    {isi(sl("config.pemeliharaan.darurat.dampak"), {
                      kelas: namaKelasHk || TANPA_NAMA,
                      sekolah: namaSekolahHk,
                      n: String(dampak.orang),
                      m: String(dampak.asesmen),
                    })}
                  </p>
                ) : null}
                <FormAksi aksi={hentikanSekarangAction} awalan="henti" id="henti" className="grid max-w-[var(--measure-narrow)] gap-2"
                    hasil={null}>
                    <SimpanIsian form="henti" ditolak={sp.hasil === "gagal" && asalKini === "henti"} pemilik={pemilik} /><input type="hidden" name="asal" value="henti" />
                  {dampak && hkSekolah ? (
                    <>
                      <input type="hidden" name="sekolah" value={hkSekolah} />
                      {hkKelas.map((k) => <input key={k} type="hidden" name="kelas" value={k} />)}
                    </>
                  ) : (
                  <fieldset className="grid gap-1 text-sm">
                    <legend className="text-ink-2">{sl("config.pemeliharaan.cakupan")}</legend>
                    {platformIni ? <label className="flex items-center gap-2"><input type="checkbox" name="platform" value="1" /> {sl("config.pemeliharaan.platform")}</label> : null}
                    {sekolahKu.map((i) => (
                      <label key={i.id} className="flex items-center gap-2"><input type="checkbox" name="sekolah" value={i.id} /> {i.name}</label>
                    ))}
                  </fieldset>
                  )}
                  <TeksAksi nama="alasan" label={sl("config.pemeliharaan.alasan")} kelasLabel={label} kelas={field} required maxLength={300} autoComplete="off" />
                  <label className={label}>{tandaiFrasa(sl("config.pemeliharaan.darurat.ketik"), locale)}
                    <input name="konfirmasi" className={field} required autoComplete="off" pattern={KONFIRMASI_HENTIKAN} />
                  </label>
                  <div><TombolKirim className={bahaya} sibuk={s("tombol.memproses")}>{sl("config.pemeliharaan.darurat.tombol")}</TombolKirim></div>
                </FormAksi>
                {result("pemeliharaan", "henti")}
              </section>
            ) : null}
          </section>
          ) : null}

          {/* DAISY-07 (B6b). THE SCHOOL'S REPORTS, one click away. BOB-06 gave
              every school PINTAR's standard class and school reports; nothing
              linked to them, so an administrator had to type an id. The school
              summary is read at the school's own root node and each class's at
              that class, for the school chosen above. A link decides nothing:
              generate_report decides every figure for this reader. */}
          {/* B1: only the page's own section is drawn */}{tampilDi("laporan") ? (
<section id="laporan" hidden={!tampilDi("laporan") || undefined} className={card}>
            <h2 className="font-medium">{sl("config.laporan.judul")}</h2>
            {sekolahStruktur ? (
              <>
                <p className="mt-1 text-sm text-ink-2">{sl("config.laporan.arti")}</p>
                {/* B1 §1 «Laporan»: link rows, the school's summary first, then each active class's */}
                <nav className="mt-3 grid gap-3 text-sm" aria-label={sl("config.laporan.judul")}>
                  {akar ? (
                    <ul className="grid">
                      <li className="border-b border-line-1 px-3 py-2">
                        <Link href={`/dekan/ringkasan?simpul=${(akar as { id: string }).id}&dari=konfigurasi`} className={tautanTempat}>
                          {sl("config.laporan.sekolah")} · {sekolahStruktur.name}
                          <TandaTautan />
                        </Link>
                      </li>
                    </ul>
                  ) : null}
                  <h2 className="font-medium text-ink-1">{sl("config.laporan.kelas")}</h2>
                  {kelasAktif.length > 0 ? (
                    <ul className="grid">
                      {kelasAktif.map((k) => (
                        <li key={k.node_id} className="border-b border-line-1 px-3 py-2">
                          <Link href={`/edukator/ringkasan?kelas=${k.node_id}&dari=konfigurasi`} className={tautanTempat}>
                            {k.name}{k.academic_year ? ` (${k.academic_year})` : ""}
                            <TandaTautan />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-ink-3">{sl("config.laporan.tanpa_kelas")}</p>
                  )}
                </nav>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-3">{sl("config.struktur.tanpa_sekolah")}</p>
            )}
          </section>
          ) : null}

          {/* System & Configuration: institutions and periods */}
          {/* B1: only the page's own section is drawn */}{tampilDi("system") ? (<>
<section id="system" hidden={!tampilDi("system") || undefined} className={card}>
            <h2 className="font-medium">{s("config.section.system")}</h2>
            {/* B1 §1 «Sistem & Konfigurasi»: read-only records; the state and «data uji» as badges, the years in words */}
            <ul className="mt-2 grid text-sm text-ink-2">
              {(institutions ?? []).map((i) => (
                <li key={i.id} className="border-b border-line-1 px-3 py-2" data-sekolah-baris="">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex flex-wrap items-center gap-2 text-ink-1">{i.name}{i.is_synthetic && platformIni ? <span className="pin-pill pin-info">{s("config.sekolah.sintetis")}</span> : null}</span>
                    <span className="flex flex-wrap items-center gap-2">
                      {/* Sharon F1: the school's own clock, the one its dates are decided on */}
                      <span className="pin-pill pin-neutral" data-zona={zonaSah(i.zona_waktu)}>{s(`config.sekolah.zona.${zonaSah(i.zona_waktu)}` as HleEvent)}</span>
                      <span className={`pin-pill ${i.is_active ? "pin-ok" : "pin-neutral"}`}>{s(i.is_active ? "config.sekolah.aktif" : "config.sekolah.nonaktif")}</span>
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-3">
                    {(periods ?? []).filter((p) => p.institution_id === i.id).map((p) => `${p.name} (${when(p.starts_on, "baca")} – ${when(p.ends_on, "baca")})`).join(" · ") || s("config.empty")}
                  </p>
                </li>
              ))}
              {(institutions ?? []).length === 0 && <li className="text-ink-3">{s("config.empty")}</li>}
            </ul>
            {platformKonteks ? (
              <Penomoran halaman={halSekolah} lagi={lagiSekolah} ke={(n) => tautanHalaman(jalanIni, sp, "hal_sekolah", n, "system")} locale={locale}
                benda={sl("koleksi.benda.sekolah")} jumlah={(institutions ?? []).length} />
            ) : null}
          </section>
          {/* Sharon F1 (7a2c1751): the Admin PINTAR sets a school's own clock, apart from the read-only rows above */}
          {platformIni && (institutions ?? []).length > 0 ? (
            <section id="zona" className={card} aria-labelledby="pin-zona">
              <h2 id="pin-zona" className="font-medium">{s("config.sekolah.zona.label")}</h2>
              <form action={aturZonaWaktuAction} noValidate className="mt-2 flex flex-wrap items-end gap-2" data-zona-form="">
                <input type="hidden" name="asal" value="zona" />
                <label className="grid gap-1 text-xs text-ink-2">
                  {s("config.sekolah.zona.sekolah")}
                  <select name="sekolah" className="pin-input" required defaultValue="">
                    <option value="" disabled>—</option>
                    {(institutions ?? []).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </label>
                <label className="grid gap-1 text-xs text-ink-2">
                  {s("config.sekolah.zona.label")}
                  <select name="zona" className="pin-input" required defaultValue="">
                    <option value="" disabled>—</option>
                    {ZONA_SEKOLAH.map((z) => <option key={z} value={z}>{s(`config.sekolah.zona.${z}` as HleEvent)}</option>)}
                  </select>
                </label>
                <TombolKirim className="pin-btn justify-self-start" sibuk={s("tombol.memproses")}>{s("config.sekolah.zona.simpan")}</TombolKirim>
              </form>
              {result("system", "zona")}
            </section>
          ) : null}
          </>) : null}

          {/* Period rollover (INV-23) */}
          {/* B1: only the page's own section is drawn */}{tampilDi("rollover") ? (
<section id="rollover" hidden={!tampilDi("rollover") || undefined} className={card}>
            <h2 className="font-medium">{s("config.section.rollover")}</h2>
            {/* «Kenaikan kelas dan kelulusan» (Daisy's approved flow; owner, 9 Nov): every learner of the class decided,
                reviewed and confirmed once, replacing the class-to-class run (period_rollover) the demonstration found blind */}
            {myInstitutions.map((inst) => (
              <div key={inst.id} className="mt-3 grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3" data-kenaikan-sekolah={inst.id}>
                {myInstitutions.length > 1 ? <h2 className="text-sm font-medium">{inst.name}</h2> : null}
                <KenaikanKelas sekolah={inst.id} sp={sp} locale={locale} />
              </div>
            ))}
            {result("rollover")}
          </section>
          ) : null}

          {/* Transfers (INV-25; policy hooks only — OD-9) */}
          {/* B1: only the page's own section is drawn */}{tampilDi("transfers") ? (
<section id="transfers" hidden={!tampilDi("transfers") || undefined} className={card}>
            <h2 className="font-medium">{s("config.section.transfers")}</h2>
            <ul className="mt-2 grid gap-1 text-sm text-ink-2">
              {daftarPindah.map((x) => (
                // B1 §1 «Perpindahan murid»: each transfer a record, its status the Badge, its actions at its end and named
                // with it; «Tolak» opens its reason in place (?ubah=)
                <li key={x.id} id={`pindah-${x.id}`} data-terbuka={ubah === x.id ? "" : undefined}
                  className={`grid gap-2 rounded-[var(--radius-1)] px-3 py-2 sm:grid-cols-[1fr_auto] sm:items-center ${ubah === x.id ? "bg-surface-2" : "border-b border-line-1"}`}>
                  <div>
                    <span>{namaPindah.get(x.person_id) ?? namaMasuk.get(x.id) ?? TANPA_NAMA}</span>
                    <span className="text-ink-3"> · {institutionName.get(x.from_institution_id) ?? TANPA_NAMA} → {institutionName.get(x.to_institution_id) ?? TANPA_NAMA}</span>
                    <span className="pin-pill pin-info ml-2">{transferLabel(x.status)}</span>
                    {x.reason ? <p className="text-xs text-ink-3">{x.reason}</p> : null}
                    {/* W2.15: a request this school sent waits on the receiving school, which chooses its school year */}
                    {x.status === "REQUESTED" && x.to_academic_period_id === null && x.from_institution_id === satuSekolah
                      ? <p className="text-xs text-ink-3">{s("pindah.menunggu_tujuan")}</p> : null}
                  </div>
                  {(x.status === "REQUESTED" || x.status === "AUTHORIZED") && (
                    <div className="flex flex-wrap gap-2">
                      {x.status === "REQUESTED" && x.to_academic_period_id !== null && (
                        <form action={transferAuthorizeAction}><input type="hidden" name="asal" value="baris" /><input type="hidden" name="hal_pindah" value={String(halPindah)} /><input type="hidden" name="transfer" value={x.id} /><TombolKirim className={primer} sibuk={s("tombol.memproses")}>{s("config.action.authorize")}<span className="pin-sr"> · {namaPindah.get(x.person_id) ?? namaMasuk.get(x.id) ?? TANPA_NAMA}</span></TombolKirim></form>
                      )}
                      {x.status === "AUTHORIZED" && tindakanPindah.get(x.id) !== undefined && tindakanPindah.get(x.id) !== "TRANSFER_EXECUTABLE" && (
                        <p className="text-xs text-ink-3" data-pindah-tertahan={tindakanPindah.get(x.id)}>
                          {s(tindakanPindah.get(x.id) === "TRANSFER_SOURCE_CLOSED" ? "galat.transfer_source_closed" : "galat.transfer_tak_dapat_dijalankan")}
                        </p>
                      )}
                      {x.status === "AUTHORIZED" && (tindakanPindah.get(x.id) === undefined || tindakanPindah.get(x.id) === "TRANSFER_EXECUTABLE") && (
                        <form action={transferExecuteAction}><input type="hidden" name="asal" value="baris" /><input type="hidden" name="hal_pindah" value={String(halPindah)} /><input type="hidden" name="transfer" value={x.id} /><TombolKirim className={primer} sibuk={s("tombol.memproses")}>{s("config.action.execute")}<span className="pin-sr"> · {namaPindah.get(x.person_id) ?? namaMasuk.get(x.id) ?? TANPA_NAMA}</span></TombolKirim></form>
                      )}
                      {ubah !== x.id ? (
                        <Link href={tautanUbah(x.id, `pindah-${x.id}`)} className={button} data-buka-ubah="">
                          {s("config.action.reject")}<span className="pin-sr"> · {namaPindah.get(x.person_id) ?? namaMasuk.get(x.id) ?? TANPA_NAMA}</span>
                        </Link>
                      ) : (
                        <FormAksi aksi={transferRejectAction} awalan={`tolak-${x.id}`} id={`tolak-${x.id}`} className="flex flex-wrap gap-2" ariaLabel={`${s("config.action.reject")} · ${namaPindah.get(x.person_id) ?? namaMasuk.get(x.id) ?? TANPA_NAMA}`}
                    hasil={null}>
                    <SimpanIsian form={`tolak-${x.id}`} ditolak={sp.hasil === "gagal" && asalKini === "baris"} pemilik={pemilik} /><input type="hidden" name="asal" value="baris" /><input type="hidden" name="hal_pindah" value={String(halPindah)} />
                          <input type="hidden" name="transfer" value={x.id} />
                          <TeksAksi nama="reason" label={s("config.label.reason")} kelasLabel="flex items-center gap-1 text-xs text-ink-3" kelas={field} autoFocus />
                          <TombolKirim className={bahaya} sibuk={s("tombol.memproses")}>{s("config.action.reject")}</TombolKirim>
                          <Link href={tautanUbah(null, `pindah-${x.id}`)} className={tautanTempat}>{s("config.angkat.batal")}</Link>
                        </FormAksi>
                      )}
                    </div>
                  )}
                </li>
              ))}
              {daftarPindah.length === 0 && <li className="text-ink-3">{s("config.empty")}</li>}
            </ul>
            {result("transfers", "baris")}
            <Penomoran halaman={halPindah} lagi={lagiPindah} ke={(n) => tautanHalaman(jalanIni, sp, "hal_pindah", n, "transfers")} locale={locale}
              benda={sl("koleksi.benda.pindah")} jumlah={daftarPindah.length} />
            {/* W2.15: the receiving school's incoming requests, accepted into one of its own school years */}
            {satuSekolah && pindahMasuk.length > 0 ? (
              <div className="mt-3 grid gap-2" data-pindah="masuk">
                <h2 className="text-sm font-medium">{s("pindah.masuk.judul")}</h2>
                {pindahMasuk.map((m) => (
                  <form key={m.transfer_id} action={transferTerimaAction} noValidate className="grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3 sm:grid-cols-2" data-pindah-masuk={m.transfer_id}><input type="hidden" name="asal" value="terima" />
                    <input type="hidden" name="transfer" value={m.transfer_id} />
                    <p className="sm:col-span-2 text-sm">
                      <strong>{m.nama_murid}</strong> · {s("pindah.masuk.dari")} {m.dari_sekolah}{m.dari_kode ? ` (${m.dari_kode})` : ""}
                      {m.alasan ? <span className="block text-xs text-ink-3">{m.alasan}</span> : null}
                    </p>
                    <label className={label}>{s("pindah.masuk.tahun")}
                      <select name="to_period" className={field} required defaultValue="">
                        <option value="" disabled>—</option>
                        {(periods ?? []).filter((p) => p.institution_id === satuSekolah).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </label>
                    <label className={label}>{s("pindah.masuk.program")} <span className="pin-opsional">{s("bentuk.opsional")}</span>
                      <select name="to_programme" className={field} defaultValue="">
                        <option value="">—</option>
                        {(nodes ?? []).filter((n) => n.kind === "PROGRAMME" && n.is_active && n.institution_id === satuSekolah).map((n) => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                    </label>
                    {/* the place the learner is placed in on arrival (20261231100000): an active Kelas or Tingkat of this
                        school; transfer_terima refuses one outside the chosen school year (PLACE_INVALID) */}
                    <label className={label}>{s("pindah.masuk.kelas")}
                      <select name="to_place" className={field} required defaultValue="">
                        <option value="" disabled>—</option>
                        {(nodes ?? []).filter((n) => (n.kind === "CLASS" || n.kind === "COHORT") && n.is_active && n.institution_id === satuSekolah).map((n) => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                    </label>
                    <div><TombolKirim className={primer} sibuk={s("tombol.memproses")}>{s("pindah.masuk.terima")}</TombolKirim></div>
                  </form>
                ))}
              </div>
            ) : null}
            {result("transfers", "terima")}
            {/* W2.15 (F-10): a transfer out, to a school found by its exact name or code */}
            {satuSekolah ? (
              <div className="mt-3 grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3" data-pindah="keluar">
                <h2 className="text-sm font-medium">{s("pindah.keluar.judul")}</h2>
                <p className="text-xs text-ink-3">{s("pindah.keluar.arti")}</p>
                <form method="get" action="/konfigurasi/transfers#transfers" className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="bagian" value="transfers" />
                  <label className={label}>{s("pindah.cari.label")}
                    <input name="cari_sekolah" className={field} defaultValue={cariSekolah} minLength={3} maxLength={120} required autoComplete="off" />
                  </label>
                  <button type="submit" className={button}>{s("pindah.cari.tombol")}</button>
                </form>
                {cariSekolah && galatCari ? <BarisHasil nada="gagal">{s("galat.transfer_search_short")}</BarisHasil> : null}
                {cariSekolah && !galatCari && tujuanDitemukan.length === 0 ? <Kosong jenis="tidak_cocok" kalimat={s("pindah.cari.kosong")} /> : null}
                {tujuanDitemukan.length > 0 ? cariOrangForm("transfers", { cari_sekolah: cariSekolah }) : null}
                {tujuanDitemukan.length > 0 ? (
                  <form action={transferMintaAction} noValidate className="grid gap-2 sm:grid-cols-2">
                    <fieldset className="sm:col-span-2 grid gap-1">
                      <legend className={label}>{s("pindah.tujuan")}</legend>
                      {tujuanDitemukan.map((x, i) => (
                        <label key={x.institution_id} className="flex items-center gap-2 text-sm">
                          <input type="radio" name="to_institution" value={x.institution_id} defaultChecked={i === 0} required />
                          {x.nama}{x.kode ? ` (${x.kode})` : ""}
                        </label>
                      ))}
                    </fieldset>
                    <label className={`${label} sm:col-span-2`}>{s("config.label.enrollment")}
                      <select name="from_enrollment" className={field} required defaultValue="">
                        <option value="" disabled>—</option>
                        {(enrollments ?? []).filter((e) => e.institution_id === satuSekolah && e.member_kind !== "PARTICIPANT").map((e) => (
                          <option key={e.id} value={e.id}>{personName.get(e.person_id) ?? TANPA_NAMA} · {periodName.get(e.academic_period_id) ?? ""}</option>
                        ))}
                      </select>
                    </label>
                    <label className={`${label} sm:col-span-2`}>{s("config.label.reason")}
                      <input name="reason" className={field} required minLength={3} maxLength={500} />
                    </label>
                    <div><TombolKirim className={primer} sibuk={s("tombol.mengirim")}>{s("config.action.request_transfer")}</TombolKirim></div>
                  </form>
                ) : null}
              </div>
            ) : null}
            {/* the evaluation persona's page keeps the platform-wide form it had (C10) */}
            {lama ? (
            <FormAksi aksi={transferRequestAction} awalan="cfg-minta-lama" id="form-minta-lama" className="mt-3 grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3 sm:grid-cols-2" ariaLabel={s("config.action.request_transfer")}
              hasil={asalKini === null ? hasilBidang(sp, "transfers", ["from_enrollment", "to_institution", "to_period"], sl) : null}>
              <SimpanIsian form="form-minta-lama" ditolak={sp.hasil === "gagal" && sp.bagian === "transfers" && asalKini === null && !!sp.bidang} pemilik={pemilik} />
              <PilihAksi nama="from_enrollment" label={s("config.label.enrollment")} kelasLabel={`${label} sm:col-span-2`} kelas={field} required
                pilihan={(enrollments ?? []).filter((e) => (platformIni || sekolahIni.includes(e.institution_id)) && e.member_kind !== "PARTICIPANT").map((e) => ({
                  nilai: e.id, teks: `${personName.get(e.person_id) ?? TANPA_NAMA} · ${institutionName.get(e.institution_id) ?? TANPA_NAMA} · ${periodName.get(e.academic_period_id) ?? ""}` }))} />
              {/* CR-41 (D-140(c)): the destination is chosen by name from the schools, school years and programmes this
                  reader may already read, never typed as an internal id. Nothing new becomes readable: a school the
                  reader cannot see is not offered (the application pass log, CR-41, records that limit). */}
              <PilihAksi nama="to_institution" label={s("config.label.destination_institution")} kelasLabel={label} kelas={field} required
                pilihan={(institutions ?? []).map((i) => ({ nilai: i.id, teks: i.name }))} />
              <PilihAksi nama="to_period" label={s("config.label.destination_period")} kelasLabel={label} kelas={field} required
                pilihan={(periods ?? []).map((p) => ({ nilai: p.id, teks: `${institutionName.get(p.institution_id) ?? TANPA_NAMA} · ${p.name}` }))} />
              <PilihAksi nama="to_programme" label={<>{s("config.label.destination_programme")} <span className="pin-opsional">{s("bentuk.opsional")}</span></>} kelasLabel={label} kelas={field} kosongBoleh
                pilihan={(nodes ?? []).filter((n) => n.kind === "PROGRAMME" && n.is_active).map((n) => ({
                  nilai: n.id, teks: `${institutionName.get(n.institution_id) ?? TANPA_NAMA} · ${n.name}${n.academic_period_id ? ` · ${periodName.get(n.academic_period_id) ?? ""}` : ""}` }))} />
              <TeksAksi nama="reason" label={s("config.label.reason")} kelasLabel={label} kelas={field} />
              <p className="text-xs text-ink-3 sm:col-span-2">{s("config.label.destination_help")}</p>
              <div><TombolKirim className={primer} sibuk={s("tombol.mengirim")}>{s("config.action.request_transfer")}</TombolKirim></div>
            </FormAksi>
            ) : null}
            {result("transfers")}
          </section>
          ) : null}

          {/* Roles (INV-16) */}
          {/* B1: only the page's own section is drawn */}{tampilDi("roles") ? (
<section id="roles" hidden={!tampilDi("roles") || undefined} className={card}>
            <h2 className="font-medium">{s("config.section.roles")}</h2>
            {/* Readiness (Daisy, 8 Nov): what this section is, and the teacher's order (B2) */}
            <p className="mt-1 text-sm text-ink-2" data-peran-arti="">{s("config.roles.arti")}</p>
            {/* B0: the roles ending within 30 days, each by name with its date on the school's clock and its renewal;
                nothing is drawn when none ends */}
            {berakhir.length > 0 ? (
              <div className="pin-banner pin-attention mt-3" role="status" aria-labelledby="pin-peran-berakhir" data-peran-berakhir={berakhir.length}>
                <Ikon nama="triangle-alert" />
                <h3 id="pin-peran-berakhir" className="font-medium">{sl("peran.berakhir.judul")}</h3>
                <p className="text-sm text-ink-1">{isi(sl("peran.berakhir.jumlah"), { n: String(berakhir.length) })}</p>
                <ul className="mt-1 grid gap-1 text-sm">
                  {berakhir.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-2" data-berakhir={r.id} data-sisa-hari={r.sisa_hari}>
                      <span>
                        <strong>{r.nama}</strong> · {roleLabel(r.role)}
                        <span className="text-ink-2"> · {r.tempat ?? sl("config.pemeliharaan.platform")} · {sl("config.label.valid_until").toLowerCase()} {tanggal(r.valid_until, "baca", locale, r.zona)}
                          {r.pemegang_terakhir ? <> · {sl("peran.berakhir.terakhir")}</> : null}</span>
                      </span>
                      {bolehPerpanjangPeran(r) ? (
                        <Link href={tautanPerpanjang(r.id)} className={button} data-buka-perpanjang={r.id}>
                          {sl("peran.perpanjang.aksi")}<span className="pin-sr"> · {r.nama} · {roleLabel(r.role)}</span>
                        </Link>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {diperpanjang ? (
              // «Perpanjang peran», opened in place (?perpanjang=): the role named, its new last day and the reason; one
              // press. Focus arrives on the date (the page's own pattern for a form opened in place).
              <FormAksi aksi={perpanjangPeranAction} awalan="cfg-perpanjang" id="perpanjang" className="mt-3 grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3 sm:grid-cols-2" ariaLabelledby="pin-perpanjang" data={{ "perpanjang": String(diperpanjang.id) }}
                    hasil={asalKini === "perpanjang" && hasilBidang(sp, "roles", ["valid_until", "alasan"], sl)?.bidang === "alasan" ? hasilBidang(sp, "roles", ["valid_until", "alasan"], sl) : null}>
                    <SimpanIsian form="perpanjang" ditolak={sp.hasil === "gagal" && asalKini === "perpanjang"} pemilik={pemilik} />
                <input type="hidden" name="asal" value="perpanjang" /><input type="hidden" name="hal_peran" value={String(halPeran)} />
                <input type="hidden" name="assignment" value={diperpanjang.id} />
                <h3 id="pin-perpanjang" className="font-medium sm:col-span-2">{sl("peran.perpanjang.judul")}</h3>
                <p className="text-sm text-ink-1 sm:col-span-2">
                  <strong>{personName.get(diperpanjang.person_id) ?? TANPA_NAMA}</strong> · {roleLabel(diperpanjang.role)} · {diperpanjang.scope_node_id ? nodeName.get(diperpanjang.scope_node_id) ?? TANPA_NAMA : sl("config.pemeliharaan.platform")}
                  {" · "}{sl("config.label.valid_until").toLowerCase()} {when(diperpanjang.valid_until, "baca", zonaBaris(diperpanjang.institution_id))}
                </p>
                <p className="text-sm text-ink-2 sm:col-span-2">{sl(diperpanjang.person_id === viewer.personId ? "peran.perpanjang.sendiri" : "peran.perpanjang.arti")}</p>
                <div className={`${label} content-start`}>
                  <label htmlFor="cfg-perpanjang-sampai">{sl("peran.perpanjang.sampai_baru")}</label>
                  <span className="text-xs text-ink-3" id="cfg-perpanjang-sampai-arti">
                    {isi(sl("peran.perpanjang.sampai_arti"), {
                      tanggal: when(diperpanjang.valid_until, "baca", zonaBaris(diperpanjang.institution_id)),
                    })}
                  </span>
                  <TanggalDenganGema id="cfg-perpanjang-sampai" name="valid_until" className={field} required locale={locale} galat={hasilBidang(sp, "roles", ["valid_until", "alasan"], sl)?.bidang === "valid_until" && asalKini === "perpanjang" ? hasilBidang(sp, "roles", ["valid_until", "alasan"], sl)?.kalimat : undefined}
                    min={hariSetelah(diperpanjang.valid_until, zonaBaris(diperpanjang.institution_id))} keterangan="cfg-perpanjang-sampai-arti" fokus />
                </div>
                <div className={`${label} content-start`}>
                  <TeksAksi nama="alasan" label={sl("config.label.reason")} kelas={field} required minLength={10} maxLength={300} hint={{ id: "cfg-perpanjang-alasan-arti", teks: sl("peran.perpanjang.alasan_arti") }} />
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <TombolKirim className={primer} sibuk={s("tombol.menyimpan")}>{sl("peran.perpanjang.simpan")}</TombolKirim>
                  <Link href={tautanPerpanjang(null)} className={tautanTempat}>{sl("config.angkat.batal")}</Link>
                </div>
              </FormAksi>
            ) : null}
            {result("roles", "perpanjang")}
            <ul className="mt-2 grid gap-1 text-sm text-ink-2">
              {daftarPeran.map((a) => (
                // CR-94: below 640 px the revoke form wraps below the name instead of past the window; wider, as before
                <li key={a.id} id={`peran-${a.id}`} data-terbuka={ubah === a.id ? "" : undefined}
                  className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-[var(--radius-1)] px-3 py-2 ${ubah === a.id ? "bg-surface-2" : "border-b border-line-1"}`}>
                  <span>
                    {/* E5 and §11 (owner, 9 Nov): the name opens the person's page, where their roles change or end at this school. The
                        product's own text link (colour, weight and underline), since axe's link-in-text-block judged the quiet one
                        indistinct inside the row's sentence (journeys run 42701288416, RB1-B1) */}
                    {a.scope_node_id && a.person_id !== viewer.personId
                      ? <Link href={`/konfigurasi/staf?orang=${a.person_id}`} className="pin-tautan" data-staf-buka={a.person_id}>{personName.get(a.person_id) ?? TANPA_NAMA}</Link>
                      : (personName.get(a.person_id) ?? TANPA_NAMA)} · {roleLabel(a.role)}
                    <span className="text-ink-3"> · {a.scope_node_id ? nodeName.get(a.scope_node_id) ?? TANPA_NAMA : s("role.SYSTEM_ADMIN")} · {s("config.label.valid_until").toLowerCase()} {when(a.valid_until, "baca", zonaBaris(a.institution_id))}</span>
                  </span>
                  {ubah !== a.id && bolehPerpanjangPeran(a) ? (
                    <span className="flex flex-wrap items-center gap-2">
                      {/* B0: a role is renewed where it is listed (whoever may grant it; the platform's only active
                          administrator their own), named with its record like the row's other action */}
                      <Link href={tautanPerpanjang(a.id)} className={button} data-buka-perpanjang={a.id}>
                        {sl("peran.perpanjang.aksi")}<span className="pin-sr"> · {personName.get(a.person_id) ?? TANPA_NAMA}</span>
                      </Link>
                      {a.person_id !== viewer.personId ? (
                        // B1: the row's one action, named with its record so a list of links is unambiguous («Cabut · Citra Lestari»)
                        <Link href={tautanUbah(a.id, `peran-${a.id}`)} className={button} data-buka-ubah="">
                          {s("config.action.revoke")}<span className="pin-sr"> · {personName.get(a.person_id) ?? TANPA_NAMA}</span>
                        </Link>
                      ) : null}
                    </span>
                  ) : null}
                  {a.person_id !== viewer.personId && ubah === a.id ? (
                    // D-097(a): a revocation states why; opened in place, its form is named like its action, and destructive
                    <FormAksi aksi={revokeRoleAction} awalan={`cabut-${a.id}`} id={`cabut-${a.id}`} className="flex flex-wrap items-center gap-2" ariaLabel={`${s("config.action.revoke")} · ${personName.get(a.person_id) ?? TANPA_NAMA}`}
                    hasil={asalKini === "cabut" ? hasilBidang(sp, "roles", ["alasan"], sl) : null}>
                    <SimpanIsian form={`cabut-${a.id}`} ditolak={sp.hasil === "gagal" && asalKini === "cabut"} pemilik={pemilik} /><input type="hidden" name="asal" value="cabut" /><input type="hidden" name="hal_peran" value={String(halPeran)} />
                      <input type="hidden" name="assignment" value={a.id} />
                      {/* B0: a platform admin may release a school's last administrator; the form says what that leaves */}
                      {dibukaTerakhir ? (
                        <p id={`peran-tanpa-admin-${a.id}`} className="flex w-full items-start gap-2 text-sm text-ink-1" data-tanpa-admin="">
                          <Ikon nama="triangle-alert" /><span>{sl("peran.cabut.tanpa_admin")}</span>
                        </p>
                      ) : null}
                      <TeksAksi nama="alasan" label={s("config.label.reason")} kelasLabel="flex items-center gap-1 text-xs text-ink-3" kelas={field} required maxLength={300} autoComplete="off" autoFocus describedBy={dibukaTerakhir ? `peran-tanpa-admin-${a.id}` : undefined} />
                      <TombolKirim className={bahaya} sibuk={s("tombol.memproses")}>{s("config.action.revoke")}</TombolKirim>
                      <Link href={tautanUbah(null, `peran-${a.id}`)} className={tautanTempat}>{s("config.angkat.batal")}</Link>
                    </FormAksi>
                  ) : null}
                </li>
              ))}
              {daftarPeran.length === 0 && <li className="text-ink-3">{s("config.empty")}</li>}
            </ul>
            {result("roles", "cabut")}
            <Penomoran halaman={halPeran} lagi={lagiPeran} ke={(n) => tautanHalaman(jalanIni, sp, "hal_peran", n, "roles")} locale={locale}
              benda={sl("koleksi.benda.peran")} jumlah={daftarPeran.length} ukuran={UKURAN_PERAN} />
            {angkat ? (
              <div className="mt-3 grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3" role="group" aria-labelledby="pin-angkat">
                <h2 id="pin-angkat" className="font-medium">{s("config.angkat.judul")}</h2>
                <p className="text-sm text-ink-1"><strong>{angkat.nama}</strong> · {roleLabel("INSTITUTION_ADMIN")} · {angkat.tempat}</p>
                <p className="text-sm text-ink-2">{s("config.angkat.arti")}</p>
                <form action={grantRoleAction} className="flex flex-wrap items-center gap-3"><input type="hidden" name="asal" value="angkat" />
                  <input type="hidden" name="person" value={angkat.person} />
                  <input type="hidden" name="role" value="INSTITUTION_ADMIN" />
                  <input type="hidden" name="scope" value={angkat.scope} />
                  <input type="hidden" name="valid_until" value={angkat.sampai} />
                  <input type="hidden" name="yakin" value="ya" />
                  <TombolKirim className={primer} sibuk={s("tombol.menyimpan")}>{s("config.angkat.ya")}</TombolKirim>
                  <Link href={alamatBagian("roles", undefined, "roles")} className={tautanTempat}>{s("config.angkat.batal")}</Link>
                </form>
              </div>
            ) : null}
            {result("roles", "angkat")}
            {bukaAdminPertama && satuSekolah ? (
              <div className="mt-3 grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3" role="group" aria-labelledby="pin-admin-pertama" data-admin-pertama="">
                <h2 id="pin-admin-pertama" className="font-medium">{s("config.pertama.judul")}</h2>
                <p className="text-sm text-ink-2">{s("config.pertama.arti")}</p>
                {pertama ? (
                  <form action={tunjukAdminPertamaAction} className="flex flex-wrap items-center gap-3"><input type="hidden" name="asal" value="pertama" />
                    <p className="w-full text-sm text-ink-1">{s("config.pertama.yakin")}</p>
                    <p className="w-full text-sm text-ink-1"><strong>{pertama.display_name}</strong> · {roleLabel("INSTITUTION_ADMIN")} · {institutionName.get(satuSekolah) ?? TANPA_NAMA}</p>
                    <input type="hidden" name="person" value={pertama.person_id} />
                    <input type="hidden" name="sekolah" value={satuSekolah} />
                    <input type="hidden" name="valid_until" value={sp.sampai} />
                    <input type="hidden" name="yakin" value="ya" />
                    <TombolKirim className={primer} sibuk={s("tombol.menyimpan")}>{s("config.angkat.ya")}</TombolKirim>
                    <Link href={alamatBagian("roles", undefined, "roles")} className={tautanTempat}>{s("config.angkat.batal")}</Link>
                  </form>
                ) : (
                  <FormAksi aksi={tunjukAdminPertamaAction} awalan="cfg-pertama" id="form-pertama" className="grid gap-2 sm:grid-cols-2" ariaLabelledby="pin-admin-pertama"
                    hasil={hasilPertama && hasilPertama.bidang !== "valid_until" ? hasilPertama : null}>
                    <SimpanIsian form="form-pertama" ditolak={sp.hasil === "gagal" && asalKini === "pertama"} pemilik={pemilik} />
                    <input type="hidden" name="asal" value="pertama" />
                    <input type="hidden" name="sekolah" value={satuSekolah} />
                    <PilihAksi nama="person" label={s("config.label.person")} kelasLabel={label} kelas={field} required
                      pilihan={calonPertama.map((p) => ({ nilai: p.person_id, teks: p.display_name }))} />
                    <div className={label}>
                      <label htmlFor="cfg-admin-pertama-sampai">{s("config.label.valid_until")}</label>
                      <TanggalDenganGema id="cfg-admin-pertama-sampai" name="valid_until" className={field} required locale={locale} galat={hasilPertama?.bidang === "valid_until" ? hasilPertama.kalimat : undefined} />
                    </div>
                    <div><TombolKirim className={primer} sibuk={s("tombol.menyimpan")}>{s("config.action.grant")}</TombolKirim></div>
                  </FormAksi>
                )}
              </div>
            ) : null}
            {result("roles", "pertama")}
            <div className="mt-3">{cariOrangForm("roles")}</div>
            <FormAksi aksi={grantRoleAction} awalan="cfg-beri" id="form-beri-peran" className="mt-3 grid gap-2 rounded-[var(--radius-1)] bg-surface-2 p-3 sm:grid-cols-2" ariaLabelledby="pin-beri-peran"
              hasil={hasilBeri && hasilBeri.bidang !== "valid_until" ? hasilBeri : null}>
              <SimpanIsian form="form-beri-peran" ditolak={sp.hasil === "gagal" && asalKini === null && sp.bagian === "roles"} pemilik={pemilik} />
              <h2 id="pin-beri-peran" className="font-medium sm:col-span-2">{s("config.action.grant")}</h2>
              {/* Two groups, and the union is total: everyone the reader may see either holds something already or holds nothing yet. A school's first
                  administrator is always in the second group, which is why it had to exist. */}
              <PilihAksi nama="person" label={s("config.label.person")} kelasLabel={label} kelas={field} required
                // W2.17: the picker is a page of at most UKURAN_ORANG, whoever the three reads below it add (the rest is found by the search above it)
                pilihan={[
                  ...awaitingPersons.map((p) => ({ nilai: p.person_id, teks: p.display_name, grup: s("config.label.person_new") })),
                  ...(persons ?? []).filter((p) => p.id !== viewer.personId).map((p) => ({ nilai: p.id, teks: p.display_name, grup: s("config.label.person_known") })),
                ].slice(0, UKURAN_ORANG)} />
              {/* D-101 (2): a School Admin may appoint another, at the school itself; Admin platform stays the platform's */}
              <PilihAksi nama="role" label={s("config.label.role")} kelasLabel={label} kelas={field} required awal="EDUCATOR"
                pilihan={(["EDUCATOR", "HEAD_OF_DEPARTMENT", "DEAN", ...(sekolahIni.length > 0 || (lama && isSys === true) ? ["INSTITUTION_ADMIN"] : []), ...(platformIni ? ["SYSTEM_ADMIN"] : [])]).map((r) => ({ nilai: r, teks: roleLabel(r) }))} />
              {/* a school role needs its place; only the platform's own role (SYSTEM_ADMIN) has none */}
              <PilihAksi nama="scope" label={<>{s("config.label.scope")} <span className="text-xs text-ink-3">{s("config.roles.lingkup_arti")}</span></>} kelasLabel={label} kelas={field} required={!platformIni} kosongBoleh
                pilihan={lingkupPeran(platformKonteks ? [] : nodes ?? [], institutionName).map((o) => ({ nilai: o.id, teks: o.label }))} />
              <div className={label}>
                <label htmlFor="cfg-peran-sampai">{s("config.label.valid_until")}</label>
                <span className="text-xs text-ink-3" id="cfg-peran-sampai-arti">{s("config.roles.sampai_arti")}</span>
                <TanggalDenganGema id="cfg-peran-sampai" name="valid_until" className={field} required locale={locale} galat={hasilBeri?.bidang === "valid_until" ? hasilBeri.kalimat : undefined} />
              </div>
              <div><TombolKirim className={primer} sibuk={s("tombol.menyimpan")}>{s("config.action.grant")}</TombolKirim></div>
            </FormAksi>
            {result("roles")}
          </section>
          ) : null}

          {/* Audit reader (INV-18) — read only */}
          {/* B1: only the page's own section is drawn */}{tampilDi("audit") ? (
<section id="audit" hidden={!tampilDi("audit") || undefined} className={card}>
            <h2 className="font-medium">{s("config.section.audit")}</h2>
            {/* B1 · accountability events: the sign-in and print record is read on its own page, beside the trail */}
            <p className="mt-1 text-sm text-ink-3" data-akuntabilitas-tautan=""><Link className="pin-tautan" href="/konfigurasi/catatan-masuk">{s("akuntabilitas.tautan")}</Link> · {s("akuntabilitas.tautan_arti")}</p>
            {/* B1 (D-166(a)), RV-24: the audit trail is the design system's Table (TableRows: striped, and the stripes
                print), with its caption. «Versi» is a platform operator's diagnostic: drawn for Admin platform only, and
                only when a row on this page carries a build; a row without one leaves its cell empty, never «—». */}
            <div className="pin-tabel-bingkai mt-2" role="region" tabIndex={0} aria-labelledby="pin-jejak-judul">
              <table className="pin-tabel text-sm text-ink-2" data-jejak="">
                <caption id="pin-jejak-judul" className="pin-sr">{s("config.section.audit")}</caption>
                <thead>
                  <tr><th scope="col">{s("config.label.when")}</th><th scope="col">{s("config.label.action")}</th><th scope="col">{s("config.label.target")}</th><th scope="col">{s("audit.kolom.oleh")}</th><th scope="col">{s("audit.kolom.alasan")}</th>{adaVersi ? <th scope="col">{s("config.label.build")}</th> : null}</tr>
                </thead>
                <tbody>
                  {barisJejak.map((r) => {
                    // Daisy (1fad2861, C1/C2): a run's related rows open in a full-width row of their own under the run's
                    // row, never inside its «Alasan» cell; the anchor is the run's own row, kept clear of the sticky bar
                    const runBaris = r.action === "promotion.applied" ? runId(r.summary) : null;
                    const nBaris = runBaris ? nAnakRun.get(runBaris) ?? null : null;
                    const bukaBaris = Boolean(runBaris) && nBaris !== 0 && runDibuka?.run === runBaris && anakRun !== null;
                    return (<Fragment key={r.id}>
                    <tr className={runBaris ? "pin-jejak-induk" : undefined}>
                      {/* Daisy (821d3853, C1): the anchor is the row's first cell, so landing on it brings the frame back to
                          its first columns on a phone (a whole row wider than the screen was scrolled to its far end) */}
                      <td className="whitespace-nowrap" id={runBaris ? `jejak-run-${runBaris}` : undefined} data-jejak-run-terkait={runBaris && nBaris !== 0 ? nBaris ?? "?" : undefined}>{when(r.at, "cap", zonaBaris(r.institution_id))}</td>
                      {/* D-138(c), D-140(c): the action and the record in words; never the code, the table or an id. */}
                      <td>{kataAksiAudit(r.action, locale)}</td>
                      <td className="text-ink-3" data-jejak-sasaran="">{[sasaranJejak(r), ...(lipat.bagianRun.has(r.id)
                        ? [orangRun(r) ? namaPelaku.get(orangRun(r)!) ?? TANPA_NAMA : null, kelasRun(r) ? namaNode.get(kelasRun(r)!) ?? null : null] : [])].filter(Boolean).join(" · ")}</td>
                      {(() => {
                        // E7: who and why, from the summary keys written for it (src/lib/jejak-audit.ts alasanAudit)
                        const a = alasanAudit(r.summary, locale);
                        const nama = r.actor_person_id ? namaPelaku.get(r.actor_person_id as string) ?? null : null;
                        return (<>
                          <td data-jejak-oleh="">{r.actor_person_id ? [nama, a.peran].filter(Boolean).join(" · ")
                            // Sharon (ruling 8 on 7a2c1751): on a transfer row the unnamed actor is the other school's
                            || s(String(r.action).startsWith("transfer.") ? "audit.oleh.sekolah_lain" : "audit.oleh.tidak_terlihat")
                            : s("audit.oleh.sistem")}</td>
                          <td data-jejak-alasan="">{[a.alasan, a.berlaku ? isi(s("audit.berlaku"), { tanggal: when(a.berlaku, "baca", zonaBaris(r.institution_id)) }) : null,
                            lipat.bagianRun.has(r.id) ? (() => {
                              // §4.4.4: which run, and that its own row is on another page
                              const k = kelasRunLain(r);
                              return k && namaNode.get(k) ? isi(s("audit.kenaikan.bagian"), {
                                kelas: namaNode.get(k)!,
                                tanggal: when(r.at as string, "baca", zonaBaris(r.institution_id)),
                              })
                                : s("audit.kenaikan.bagian_umum");
                            })() : null].filter(Boolean).join(" · ") || ""}
                            {r.action === "promotion.applied" ? (() => {
                              // K1: each learner of the run by name with the decision, and the run's other rows counted
                              const hs = hasilRun(r.summary);
                              const ke = namaTahun.get(tahunRun(r.summary).ke ?? "") ?? null;
                              // §4.4.1: the destination with its year, in the review's own phrases
                              const keputusanKata = (h: (typeof hs)[number]) => {
                                const tujuan = h.kelas_tujuan ? kelasDenganTahun(namaNode.get(h.kelas_tujuan) ?? TANPA_NAMA, ke) : null;
                                if (h.keputusan === "NAIK" && tujuan) return isi(s("audit.kenaikan.naik"), { kelas: tujuan });
                                if (h.keputusan === "TINGGAL" && tujuan) return isi(s("audit.kenaikan.tinggal"), { kelas: tujuan });
                                // Daisy (bcecb425, B9.3): in the run's list every decision is lowercase («keluar: mengundurkan diri»,
                                // beside «lulus» and «naik ke …»); the reason's own words begin with a capital on the review
                                if (h.keputusan === "KELUAR" && h.alasan) { const k = s(`kenaikan.alasan.${h.alasan.toLowerCase()}` as HleEvent); return k.charAt(0).toLocaleLowerCase(locale) + k.slice(1); }
                                return s(`kenaikan.keputusan.${h.keputusan.toLowerCase()}` as HleEvent);
                              };
                              // §4.4.2: the counts by outcome, as approved («6 murid: 4 naik, 1 tinggal kelas, 1 keluar»)
                              const rincian = hitungKeputusan(hs).map(([k, n]) => isi(s(`audit.kenaikan.n.${k.toLowerCase()}` as HleEvent), { n: String(n) })).join(", ");
                              return (<>
                                {hs.length ? (<details className="pin-disclosure mt-1" data-jejak-run={hs.length}>
                                  <summary className="cursor-pointer text-ink-3">{isi(s("audit.kenaikan.ringkas"), { n: String(hs.length), rincian })}<Ikon nama="chevron-down" kelas="pin-chevron" /></summary>
                                  <ul className="mt-1 grid gap-1 text-ink-2">{hs.map((h) => (
                                    <li key={h.person_id} data-murid={h.person_id}>{namaPelaku.get(h.person_id) ?? TANPA_NAMA} · {keputusanKata(h)}</li>
                                  ))}</ul>
                                </details>) : null}
                                {/* §4.4.3 (Sharon: «fold, don't hide»), paged as Sharon ruled (10 Nov): the run's related rows are counted
                                    exactly and opened under it, a sub-page at a time, each in the table's own words: when, the action, the
                                    record, the learner and the Kelas. A link, so the open run has an address and the page returns to it */}
                                {runBaris && nBaris !== 0 && !bukaBaris ? (
                                  // a count that could not be read hides nothing: the run still offers its related rows, unnumbered
                                  <p className="mt-1"><Link className="pin-tautan" href={tautanRun(jalanIni, sp, runBaris, 1)} data-jejak-run-buka-tautan="">{nBaris === null ? s("audit.kenaikan.terkait_buka") : isi(s("audit.kenaikan.terkait"), { n: String(nBaris) })}</Link></p>
                                ) : null}
                              </>);
                            })() : null}</td>
                        </>);
                      })()}
                      {adaVersi ? <td className="pin-num text-ink-3">{r.build_sha ? short(r.build_sha) : ""}</td> : null}
                    </tr>
                    {bukaBaris && runBaris ? (
                      // §4.4.3 (Sharon: «fold, don't hide»), paged as Sharon ruled (10 Nov): the run's related rows, counted
                      // exactly, a sub-page at a time, each in the table's own words: when, the action, the record, the
                      // learner and the Kelas
                      <tr className="pin-jejak-anak-baris" data-jejak-run-baris={runBaris}>
                        <td colSpan={adaVersi ? 6 : 5}>
                          <p className="text-ink-3" data-jejak-run-buka="">{nBaris === null ? s("audit.kenaikan.terkait_buka") : isi(s("audit.kenaikan.terkait"), { n: String(nBaris) })} · <Link className="pin-tautan" href={tautanTutupRun(jalanIni, sp, runBaris)}>{s("audit.kenaikan.tutup")}</Link></p>
                          <ul className="pin-jejak-anak mt-1 grid gap-1 text-ink-2">{anakRun!.baris.map((x) => (
                            <li key={String(x.id)} data-jejak-anak="">{[when(x.at as string, "cap", zonaBaris(r.institution_id)), kataAksiAudit(x.action as string, locale), kataTabelAudit(x.target_table as string, locale),
                              orangRun(x as never) ? namaPelaku.get(orangRun(x as never)!) ?? TANPA_NAMA : null, kelasRun(x as never) ? namaNode.get(kelasRun(x as never)!) ?? null : null].filter(Boolean).join(" · ")}</li>
                          ))}</ul>
                          <Penomoran halaman={halamanDiminta(sp.hal_run)} lagi={anakRun!.lagi} ke={(h) => tautanRun(jalanIni, sp, runBaris, h)} locale={locale}
                            benda={sl("koleksi.benda.jejak")} jumlah={anakRun!.baris.length} ukuran={UKURAN_ANAK_RUN} total={nBaris ?? undefined} />
                        </td>
                      </tr>
                    ) : null}
                    </Fragment>);
                  })}
                  {barisJejak.length === 0 && <tr className="pin-tabel-kosong"><td className="text-ink-3" colSpan={adaVersi ? 6 : 5}>{s("config.empty")}</td></tr>}
                </tbody>
              </table>
            </div>
            <Penomoran halaman={halamanDiminta(sp.hal_jejak)} lagi={(audit ?? []).length > UKURAN_JEJAK}
              ke={(n) => tautanHalaman(jalanIni, sp, "hal_jejak", n, "audit")} locale={locale}
              benda={sl("koleksi.benda.jejak")} jumlah={Math.min((audit ?? []).length, UKURAN_JEJAK)} ukuran={UKURAN_JEJAK} />
          </section>
          ) : null}

          {/* W8-02 — REPORT CONFIGURATION.
              PINTAR owns the metrics; the school owns the selection. The form
              below can send a metric id, an order and a visualization, and
              nothing else: there is no field for a formula, a meaning, an
              audience or a minimum sample, because those are not an
              institution's to set. `save_report_template` asks for
              CAN_MANAGE_REPORT_TEMPLATES before it resolves anything, and the
              row guards ask again on every write — this panel is a form, not
              an authority. */}
          {/* B1: only the page's own section is drawn */}{tampilDi("intelligence") ? (
<section id="intelligence" hidden={!tampilDi("intelligence") || undefined} className={card}>
            <h2 className="font-medium">{s("laporan.templat.judul")}</h2>
            <p className="mt-2 text-sm text-ink-3">{s("laporan.templat.penjelasan")}</p>

            {myTemplates.length === 0 ? (
              <Kosong jenis="belum" kalimat={s("laporan.templat.kosong")} />
            ) : (
              <ul className="mt-3 grid text-sm">
                {myTemplates.map((tpl) => (
                  <li key={tpl.id} className="border-b border-line-1 px-3 py-2">
                    <span className="font-medium">{kata(tpl.title_key) ?? TANPA_NAMA}</span>
                    <span className="text-ink-3"> · {kataLaporan("standar", tpl.standard_report)} · {s("laporan.templat.versi")} {tpl.template_version}</span>
                    <p className="mt-1 text-ink-2">
                      {(metricsByTemplate.get(tpl.id) ?? []).map((m) => `${namaMetrik.get(m.metric_id) ?? TANPA_NAMA} (${kataLaporan("tampilan", m.visualization)})`).join(", ")}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {myInstitutions.length === 0 || (metricDefs ?? []).length === 0 ? (
              <p className="mt-3 text-sm text-ink-3">{s("laporan.templat.tak_berwenang")}</p>
            ) : (
              <form action={saveReportTemplateAction} noValidate className="mt-4 grid max-w-[var(--measure-narrow)] gap-3">
                <div className="pin-baris-isian">
                <label className={label}>{s("laporan.templat.institusi")}
                  <select name="institution" className={field} required defaultValue={myInstitutions[0]?.id}>
                    {myInstitutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </label>
                <label className={label}>{s("laporan.templat.jenis")}
                  <select name="standard_report" className={field} required>
                    {STANDARD_REPORTS.map((r) => <option key={r} value={r}>{kataLaporan("standar", r)}</option>)}
                  </select>
                </label>
                </div>
                <label className={label}>{s("laporan.templat.judul_kunci")}
                  {/* D-140(c): the title is chosen by its words; the copy key it stores is never typed */}
                  <select name="title_key" className={field} required defaultValue="laporan.kelas.judul">
                    {JUDUL_LAPORAN.map((k) => <option key={k} value={k}>{s(k)}</option>)}
                  </select>
                </label>
                <fieldset className="grid gap-1">
                  <legend className="text-sm text-ink-2">{s("laporan.templat.pilih")}</legend>
                  <p className="text-xs text-ink-3">{s("laporan.templat.batas")}</p>
                  {(metricDefs ?? []).map((d) => (
                    <label key={d.metric_id} className="flex flex-wrap items-center gap-2 text-sm">
                      {/* The metric id, which is PINTAR's own name for it and
                          already carries its scope ("class.", "institution.").
                          The scope column itself is an enum and §7 does not
                          let one be rendered raw to a human. */}
                      <span className="min-w-[14rem] text-ink-2">{namaMetrik.get(d.metric_id) ?? TANPA_NAMA}{/* D-140 (RV-6): a class
                        figure and a school figure can share a name, so the scope is said beside it */}
                        {d.metric_id.startsWith("class.") ? <span className="text-ink-3"> · {s("laporan.templat.lingkup.kelas")}</span>
                          : d.metric_id.startsWith("institution.") ? <span className="text-ink-3"> · {s("laporan.templat.lingkup.sekolah")}</span> : null}</span>
                      {/* No selection is the default: an empty visualization
                          is how a metric is left out, so the form cannot
                          silently include one nobody ticked. */}
                      <select name={`metric[${d.metric_id}]`} className={field} defaultValue="">
                        <option value="">{s("laporan.templat.tidak_dipakai")}</option>
                        {(d.allowed_visualizations ?? []).map((v: string) => <option key={v} value={v}>{kataLaporan("tampilan", v)}</option>)}
                      </select>
                    </label>
                  ))}
                </fieldset>
                <div><TombolKirim className={primer} sibuk={s("tombol.menyimpan")}>{s("laporan.templat.simpan")}</TombolKirim></div>
              </form>
            )}
            {result("intelligence")}
          </section>
          ) : null}
        </div>
        {/* B1: the index's sections, in five groups, each row the section's own title opening its page; the rows are
            the menu that was (navSemua through tampil, so the index and the sections agree, E-B1-5). The index is the
            page's navigation and never reaches the paper (W3.22). */}
        {bagianIni === null ? (
          <nav className="grid gap-4 pin-noprint" data-menu-bagian="" aria-label={sl("config.title")}>
            {KELOMPOK_KONFIGURASI.map((g) => {
              const baris = g.bagian.filter((b) => nav.some(([k]) => k === b));
              return baris.length === 0 ? null : (
                <section key={g.kunci} className={card} aria-labelledby={`pin-kelompok-${g.kunci.split(".").pop()}`} data-kelompok={g.kunci}>
                  <h2 id={`pin-kelompok-${g.kunci.split(".").pop()}`} className="font-medium">{sl(g.kunci as HleEvent)}</h2>
                  <ul className="mt-2 grid gap-1">
                    {baris.map((b) => (
                      <Fragment key={b}>
                      <li>
                        <BarisTautan href={alamatBagian(b, sp.sekolah ? `sekolah=${encodeURIComponent(sp.sekolah)}` : undefined)} dataAttr={{ "data-bagian-ke": b }}>
                          {judulBagian(b)}
                        </BarisTautan>
                      </li>
                      {/* B1-R3 (Daisy): the sign-in record, after «Jejak audit», for its readers only (a school's admin for that
                          school, the Admin PINTAR), so nobody is offered a link that ends in a refusal */}
                      {b === "audit" && (isSys === true || (satuSekolah ? adminInstitutionIds.includes(satuSekolah) : false)) ? (
                        <li>
                          <BarisTautan href="/konfigurasi/catatan-masuk" dataAttr={{ "data-catatan-masuk-ke": "" }}>
                            {s("akuntabilitas.judul")}
                          </BarisTautan>
                        </li>
                      ) : null}
                      </Fragment>
                    ))}
                  </ul>
                </section>
              );
            })}
          </nav>
        ) : null}
      </div>
    </main>
    </>
  );
}
