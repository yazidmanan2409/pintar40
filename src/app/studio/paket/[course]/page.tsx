import { redirect } from "next/navigation";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import Link from "next/link";
import Ikon from "@/components/Ikon";
import { supabaseServer } from "@/lib/supabase/server";
import { currentViewer } from "@/lib/auth";
import { currentLocale } from "@/lib/locale";
import LangkahTerbit from "@/components/studio/LangkahTerbit";
import { LANGKAH, bolehMengambil, kunciSalinan, posisiPaket } from "@/components/studio/langkah";
import { enumLabel, format, t, type HleEvent } from "@/lib/hle";
import { KODE_HAMBATAN, kalimatHambatan, type Hambatan } from "@/lib/terbitan-kontrak";
import { bacaHasil, kalimatHasil, kunciKode, rujukan, KODE_PINDAH } from "@/lib/galat-kontrak";
import { tanggal } from "@/lib/tanggal";
import { zonaSekolah } from "@/lib/zona-sekolah";
import { button, can, card, field, label, studioInstitutions } from "../../_lib";
import {
  moveReleaseAction, runValidationAction,
} from "../../actions";
import TombolKirim from "@/components/TombolKirim";
import AlasanNonaktif from "@/components/AlasanNonaktif";
import HasilDi from "@/components/HasilDi";
import { barisHasilTanpaFormulir } from "@/lib/koreksi-hasil";
import BarisHasil from "@/components/BarisHasil";
import Kosong from "@/components/Kosong";
import TemuanKelompok from "@/components/studio/TemuanKelompok";
import type { Temuan } from "@/lib/temuan";
import SimpanIsian from "@/components/SimpanIsian";
import { TeksBaris } from "@/components/teks/Teks";
import { soalPaket } from "@/lib/soal-tinjauan";
import FokusSoal from "@/components/studio/FokusSoal";
import FokusJudul from "@/components/studio/FokusJudul";
import { akarGaris } from "@/lib/pengajar";
import { jalurIni, konteksHalaman, tempatSaya } from "@/lib/konteks-server";
import { alamatPilih, melayani } from "@/lib/konteks";
import { judulHalaman } from "@/lib/judul-halaman";
import KonfirmasiBahaya from "@/components/KonfirmasiBahaya";
import {
  BarisKoreksi, FormSoal, PerbaikiKunci, RiwayatSoal,
  type KoreksiTerakhir, type Suntingan, type Tujuan, type VersiSoal,
} from "@/components/studio/SoalKerja";
import { buangDrafAksi } from "../../soal-actions";
import { bacaMasalah, kalimatKodeC1 } from "@/lib/soal-layar";
import { kodeKoreksiDariGalat, kunciKodeKoreksi, type DampakKoreksi } from "@/lib/soal-kontrak";
import CatatanPeninjau from "@/components/studio/CatatanPeninjau";
import DrafAi from "@/components/studio/DrafAi";
import { kalimatBelumDiterima } from "@/components/studio/ai-kata";
import AsalAiKartu, { bacaAsalAi, type AsalAi } from "@/components/studio/AsalAi";
import { KODE_CATATAN, bacaCatatan, bacaSasaranCatatan, kunciKodeCatatan, tanggalUtuh, type Catatan, type KodeCatatan } from "@/lib/catatan-kontrak";

export const generateMetadata = judulHalaman("/studio/paket/[course]");

/**
 * Package detail — Publish Readiness (§5), freeze & publish (§6), release
 * correction (§7), revision (this phase's §6).
 *
 * The state and its reasons come from `studio_package_state`, which composes
 * the findings gate with the lifecycle facts server-side. The page renders
 * what it is told: it does not compute readiness, and it does not translate a
 * lifecycle enum, because none reaches it.
 *
 * Controls are shown by capability, but that is courtesy rather than security:
 * every one of them calls a database path that re-decides the same question.
 *
 * DAISY-06, THE TERBIT STEP (audit M11). The lifecycle used to be six buttons
 * side by side -- "Konfirmasi" three times among them -- with nothing to say
 * which came first or whose turn it was. It is now one ordered list of seven
 * named steps (LangkahTerbit, from components/studio/langkah.ts): the current
 * one marked, the roles that take each beside it, a button only on the
 * current step and only for a reader who may take it, and the author told
 * that approving and locking are a second person's. The content check is
 * "Periksa isi sekarang" beside the findings it writes.
 *
 * D-085 M10, A CORRECTION. «Perbaiki kursus ini» used to make a copy "to edit
 * freely", which no screen can edit, and a copy left the line's newest course a
 * draft no workbook could correct. A locked course that is the newest of its
 * line now links to the upload, which brings the corrected workbook in as its
 * next version with what changed and why; «Riwayat perbaikan» lists the line,
 * each version with its release, its summary, who wrote it and when.
 *
 * BATCH 3 (W1.1, W1.6, W1.8, W1.9, W1.12). The steps are Daisy's J1Terbit composition (LangkahTerbit), and a content
 * step's result is said in the current step's panel rather than above it. A reviewer may send the package back with a
 * reason (kembalikan_paket); its author sees the reason there, with the correction upload in the package's line.
 * «Riwayat perbaikan» names every review outcome of each version, who sent it back and why, and who approved it
 * (content_review_outcomes). The author of a package is never offered «Sudah saya tinjau» on its findings (the
 * database refuses it). Every word is in the reader's language (UX-25).
 */

type Params = Promise<{ course: string }>;
type Search = Promise<{ hasil?: string; kode?: string; ref?: string; n?: string; masalah?: string; bagian?: string; baris?: string; pelajaran?: string;
  // C1w: the editor and the key correction, carried in the address (Daisy Q5, Q6)
  ubah?: string; tambah?: string; kunci?: string; langkah?: string; baru?: string; alasan?: string;
  c1?: string; c1h?: string; c1s?: string; c1m?: string;
  // C2w: the note form the address opens, and a note's answer (Daisy, C2W-CATATAN-KATA.md)
  catatan?: string; c2?: string; c2h?: string; c2s?: string }>;

type Finding = Temuan;

export default async function Paket({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { course: courseId } = await params;
  const sp = await searchParams;
  const supabase = await supabaseServer();
  // CR-84 (3): what a refused form sent comes back to it, for the same person only (src/lib/isian.ts)
  const pemilik = (await currentViewer())?.personId ?? "";
  const ditolak = (bagian: string) => sp.hasil === "gagal" && sp.bagian === bagian;
  // UX-25 (W1.9): every word on this page in the reader's language
  const locale = await currentLocale();
  const s = (k: HleEvent) => t(k, "staff", { locale });

  const { data: course } = await supabase
    .from("courses")
    .select("id, title, subject, stage, grade_label, institution_id, supersedes_course_id, status, author_person_id")
    .eq("id", courseId).maybeSingle();

  if (!course) {
    // a package that is not there, or not this reader's (row security hides both alike), is refused, never said as
    // empty (Kosong's rule; the same answer Mengajar gives a class it cannot read)
    return <HalamanPenolakan locale={locale} persona="staff" backHref="/studio" backKey="studio.nav.beranda" dalamBingkai />;
  }
  // the owner's ruling (10 Nov): every moment of the package on its school's clock
  const zona = await zonaSekolah(supabase, course.institution_id);
  const when = (iso: string | null) => tanggal(iso, "cap", locale, zona) || "—";

  const [institutions, { data: saya }] = await Promise.all([
    studioInstitutions(), supabase.rpc("current_person_id"),
  ]);
  const inst = institutions.find((i) => i.id === course.institution_id);
  // L3 (§2.6): a package of another school is never worked on in this context, and the context never switches
  // silently: the chooser offers that school's Studio when the reader holds it there, and continues here
  if (!inst && (await konteksHalaman()) !== "TANPA_KONTEKS") {
    const jalur = await jalurIni();
    const di = (await tempatSaya()).find((p) => p.tempat === course.institution_id && melayani(p, jalur));
    if (di) redirect(alamatPilih({ untuk: di.tujuan, tempat: di.tempat, alasan: "lain", lanjut: jalur }));
  }

  const [{ data: stateRows }, { data: releases }, { data: mcq }, { data: coach }, { data: garisRows }] =
    await Promise.all([
      supabase.rpc("studio_package_state", { p_course: courseId }),
      supabase.from("plp_releases").select("id, version_label, status, published_at, frozen_at, supersedes_release_id")
        .eq("course_id", courseId).order("created_at", { ascending: true }),
      supabase.from("mcq_quality_findings")
        .select("id, severity, lokasi, masalah, mengapa_penting, cara_memperbaiki, acknowledged_at")
        .eq("course_id", courseId).order("created_at", { ascending: true }),
      supabase.from("coaching_findings")
        .select("id, severity, lokasi, masalah, mengapa_penting, cara_memperbaiki, acknowledged_at")
        .eq("course_id", courseId).order("created_at", { ascending: true }),
      supabase.from("courses").select("id, supersedes_course_id").eq("institution_id", course.institution_id),
    ]);

  // D-085 M10: a correction is a new course superseding the one it corrects, so «Koreksi» reads the whole line --
  // every published release of it, and every class given one -- not this course alone (one course has one release,
  // so read alone it never had two to choose between)
  const akar = akarGaris((garisRows ?? []) as Array<{ id: string; supersedes_course_id: string | null }>);
  const garis = [...akar.entries()].filter(([, r]) => r === (akar.get(courseId) ?? courseId)).map(([id]) => id);
  const [{ data: rilisGaris }, { data: assignments }] = await Promise.all([
    supabase.from("plp_releases").select("id, course_id, version_label, status, published_at")
      .in("course_id", garis.length > 0 ? garis : [courseId]).order("published_at", { ascending: true }),
    supabase.from("learning_assignments").select("id, plp_release_id, status, node_id, institution_id")
      .in("course_id", garis.length > 0 ? garis : [courseId]).eq("status", "ACTIVE"),
  ]);
  // a course this one has been corrected by: the newest of the line after it, when there is one
  const sesudah = ((garisRows ?? []) as Array<{ id: string; supersedes_course_id: string | null }>);
  const penerus = (() => {
    let kini = courseId;
    for (let n = 0; n < 64; n++) {
      const anak = sesudah.find((k) => k.supersedes_course_id === kini);
      if (!anak) break;
      kini = anak.id;
    }
    return kini === courseId ? null : kini;
  })();

  // D-085 M10: the line in order, first version first, each with its release and the note its correction carried
  const urutGaris: string[] = [];
  for (let kini: string | undefined = akar.get(courseId) ?? courseId, n = 0; kini && n < 64; n++) {
    urutGaris.push(kini);
    const k: string = kini;
    kini = sesudah.find((x) => x.supersedes_course_id === k)?.id;
  }
  const [{ data: catatanRows }, { data: tinjauanRows }] = await Promise.all([
    urutGaris.length > 1
      ? supabase.from("course_revision_notes").select("course_id, summary, written_by_person_id, written_at").in("course_id", urutGaris)
      : Promise.resolve({ data: [] as Array<{ course_id: string; summary: string; written_by_person_id: string | null; written_at: string }> }),
    // W1.8 (J4.12): every review outcome of the line's versions, in order: who sent it back and why, who approved it
    supabase.from("content_review_outcomes").select("course_id, outcome, reason, reviewer_person_id, decided_at")
      .in("course_id", urutGaris.length > 0 ? urutGaris : [courseId]).order("decided_at", { ascending: true }),
  ]);
  const catatan = new Map(((catatanRows ?? []) as Array<{ course_id: string; summary: string; written_by_person_id: string | null; written_at: string }>)
    .map((r) => [r.course_id, r]));
  type Tinjauan = { course_id: string; outcome: "SENT_BACK" | "APPROVED"; reason: string | null; reviewer_person_id: string; decided_at: string };
  const tinjauan = (tinjauanRows ?? []) as Tinjauan[];
  const penulisIds = [...new Set([...[...catatan.values()].map((r) => r.written_by_person_id), ...tinjauan.map((o) => o.reviewer_person_id)]
    .filter((x): x is string => !!x))];
  // W1.8: the names the history needs, read through nama_riwayat_paket, so the author sees who sent their version back
  // (their own row security does not reach the reviewer's person row); only the people recorded on these packages
  const { data: penulisRows } = penulisIds.length > 0
    ? await supabase.rpc("nama_riwayat_paket", { p_courses: urutGaris.length > 0 ? urutGaris : [courseId] })
    : { data: [] as Array<{ person_id: string; display_name: string }> };
  const penulis = new Map(((penulisRows ?? []) as Array<{ person_id: string; display_name: string }>).map((p) => [p.person_id, p.display_name]));
  const TERSEGEL = ["FROZEN", "PUBLISHED", "SUPERSEDED"];
  const terkunci = TERSEGEL.includes(course.status as string) || (releases ?? []).some((r) => TERSEGEL.includes(r.status as string));

  // D-088(h): the package's questions with their key and rationale, read under the reader's own row security
  // (CAN_DRAFT in the school, which every reviewer holds), so the person who approves sees what they approve
  const soal = can(inst, "CAN_DRAFT") ? await soalPaket(supabase, courseId) : null;
  // A1 (D-166(b)): one whole lesson on screen at a time, carried in the address (?pelajaran=n#soal)
  const pelajaranSoal = soal?.ok ? soal.pelajaran : [];
  const totalSoal = pelajaranSoal.reduce((n, l) => n + l.soal.length, 0);
  const iniPelajaran = Math.min(Math.max(1, Number.parseInt(sp.pelajaran ?? "1", 10) || 1), Math.max(1, pelajaranSoal.length));
  const sebelumIni = pelajaranSoal.slice(0, iniPelajaran - 1).reduce((n, l) => n + l.soal.length, 0);

  // ── C1w (Daisy Q5, Q6): the workbench's reads, only for the lesson on screen and only for the people they are for
  const lessonKini = pelajaranSoal[iniPelajaran - 1] ?? null;
  const idSoalKini = lessonKini?.soal.map((q) => q.id) ?? [];
  const UUIDRE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const rilisIni = (releases ?? []).at(-1) ?? null;
  const terbitIni = rilisIni?.status === "PUBLISHED" || rilisIni?.status === "SUPERSEDED";
  const [{ data: suntinganData }, { data: tujuanRows }, { data: objRows }, { data: koreksiData }] = await Promise.all([
    can(inst, "CAN_DRAFT") ? supabase.rpc("suntingan_draf", { p_course: courseId }) : Promise.resolve({ data: null }),
    can(inst, "CAN_DRAFT") && lessonKini
      ? supabase.from("learning_objectives").select("id, code, statement, lesson_id").eq("lesson_id", lessonKini.id).order("code")
      : Promise.resolve({ data: [] }),
    idSoalKini.length > 0 ? supabase.from("items").select("id, objective_ids").in("id", idSoalKini) : Promise.resolve({ data: [] }),
    terbitIni && idSoalKini.length > 0 ? supabase.rpc("koreksi_kunci_terakhir", { p_items: idSoalKini }) : Promise.resolve({ data: [] }),
  ]);
  // C3w-1: the package's AI provenance (staff only, ai_asal_paket decides) and whether drafting with AI is offered here
  const lessonIds = pelajaranSoal.map((x) => x.id);
  const [{ data: asalData }, { data: tersediaData }, { data: teksRows }, { data: tujuanSemua }] = await Promise.all([
    can(inst, "CAN_DRAFT") || can(inst, "CAN_REVIEW") ? supabase.rpc("ai_asal_paket", { p_course: courseId }) : Promise.resolve({ data: [] }),
    can(inst, "CAN_DRAFT") ? supabase.rpc("ai_tersedia", { p_course: courseId }) : Promise.resolve({ data: false }),
    can(inst, "CAN_DRAFT") && lessonIds.length > 0 ? supabase.from("lessons").select("id, body_markdown").in("id", lessonIds) : Promise.resolve({ data: [] }),
    // C-1: every lesson's objectives, so the form's list follows the chosen target
    can(inst, "CAN_DRAFT") && lessonIds.length > 0
      ? supabase.from("learning_objectives").select("lesson_id, code, statement").in("lesson_id", lessonIds).order("code")
      : Promise.resolve({ data: [] }),
  ]);
  const tujuanPer: Record<string, string[]> = {};
  for (const x of (tujuanSemua ?? []) as Array<{ lesson_id: string; statement: string }>) (tujuanPer[x.lesson_id] ??= []).push(x.statement);
  const asalAi = bacaAsalAi(asalData);
  const asalDari = new Map<string, AsalAi>(asalAi.map((a) => [a.item, a]));
  const drafAiBelum = asalAi.filter((a) => a.keputusan === null).length;
  const adaTeks = Object.fromEntries(((teksRows ?? []) as Array<{ id: string; body_markdown: string | null }>)
    .map((x) => [x.id, (x.body_markdown ?? "").trim().length > 0]));
  const suntingan = (suntinganData ?? null) as { dapat_diubah: boolean; status: string; soal: Suntingan[] } | null;
  const dapatDiubah = can(inst, "CAN_DRAFT") && suntingan?.dapat_diubah === true;
  // Daisy §1.1 and TAMBAHAN §4: the button only where the school has it, the package is being drafted and not checked
  const bolehDrafAi = dapatDiubah && tersediaData === true && course.status !== "VALIDATED";
  const suntinganDari = new Map((suntingan?.soal ?? []).map((x) => [x.item, x]));
  const tujuanPaket = (tujuanRows ?? []) as Tujuan[];
  const objektif = new Map(((objRows ?? []) as Array<{ id: string; objective_ids: string[] | null }>).map((x) => [x.id, x.objective_ids ?? []]));
  const koreksiDari = new Map(((koreksiData ?? []) as KoreksiTerakhir[]).map((k) => [k.item, k]));
  // «Riwayat soal», per published or sealed question (Daisy Q5); a read refused or failed is said, never left out
  const riwayatDari = new Map<string, VersiSoal[] | null>();
  // C2w «Catatan peninjau», per published or sealed question: riwayat_soal's readers (catatan_peninjau_studio decides)
  const catatanDari = new Map<string, Catatan[] | null>();
  if (terkunci) {
    await Promise.all(idSoalKini.map(async (q) => {
      const [{ data, error }, { data: cd, error: ce }] = await Promise.all([
        supabase.rpc("riwayat_soal", { p_item: q }),
        supabase.rpc("catatan_peninjau_studio", { p_item: q }),
      ]);
      riwayatDari.set(q, error ? null : ((data as { versi?: VersiSoal[] } | null)?.versi ?? []));
      catatanDari.set(q, ce ? null : bacaCatatan(cd));
    }));
  }
  // the forms are for a reviewer of the package's school (catatan_peninjau_tulis decides); one open at a time
  const bolehCatatan = can(inst, "CAN_REVIEW");
  const bukaCatatan = bolehCatatan ? bacaSasaranCatatan(sp.catatan) : null;
  const simpanCatatan = bolehCatatan && sp.c2h === "ok" ? bacaSasaranCatatan(sp.c2s) : null;
  const kodeCatatan = sp.c2h === "gagal" && (KODE_CATATAN as readonly string[]).includes(sp.c2 ?? "") ? (sp.c2 as KodeCatatan) : null;
  // «Kunci jawaban keliru?» is the owner's (ajukan_koreksi_kunci decides): the newest version of a published package
  const bolehKoreksi = can(inst, "CAN_PUBLISH") && terbitIni && !penerus;
  const ubahIni = dapatDiubah && sp.ubah && UUIDRE.test(sp.ubah) ? sp.ubah : null;
  const tambahIni = dapatDiubah && sp.tambah && UUIDRE.test(sp.tambah) ? sp.tambah : null;
  const kunciIni = bolehKoreksi && sp.kunci && idSoalKini.includes(sp.kunci) ? sp.kunci : null;
  const langkahKunci = (sp.langkah === "2" ? 2 : sp.langkah === "3" ? 3 : 1) as 1 | 2 | 3;
  const baruKunci = /^[A-E]$/.test(sp.baru ?? "") ? sp.baru! : "";
  const alasanKunci = (sp.alasan ?? "").slice(0, 300);
  let dampakKunci: DampakKoreksi | null = null;
  let galatKunci: string | null = null;
  if (kunciIni && langkahKunci > 1) {
    const { data, error } = await supabase.rpc("pratinjau_koreksi_kunci", { p_item: kunciIni, p_kunci: baruKunci ? [baruKunci] : [] });
    if (error) galatKunci = s(kunciKodeKoreksi(kodeKoreksiDariGalat(error)));
    else if (alasanKunci.trim().length < 10) galatKunci = s("studio.koreksi.galat.correction_reason_required");
    else dampakKunci = data as DampakKoreksi;
  }
  // a refused key proposal comes back to step 1 with its sentence
  if (kunciIni && sp.c1h === "gagal" && sp.c1s === kunciIni && !galatKunci) galatKunci = kalimatKodeC1(sp.c1, s);
  const c1Kalimat = sp.c1h === "ok" || sp.c1h === "gagal" ? kalimatKodeC1(sp.c1, s) : null;
  const c1Masalah = sp.c1h === "gagal" && sp.c1 === "MASALAH" ? bacaMasalah(sp.c1m) : [];
  // the stale save (Daisy, missing state 1): who saved this question since the form was opened
  const basiOleh = sp.c1h === "gagal" && sp.c1 === "DRAFT_EDIT_CONFLICT" && ubahIni
    ? (suntinganDari.get(ubahIni)?.nama_pengubah ?? "—") : null;
  const adaKegunaan = [...new Set(pelajaranSoal.flatMap((l) => l.soal.map((q) => q.peran)).filter((x): x is "PRE_TEST" | "POST_TEST" => x === "PRE_TEST" || x === "POST_TEST"))];
  const day = (iso: string | null | undefined) => (iso ? tanggal(iso, "baca", locale, zona) : "—");

  const isiK = (k: HleEvent, v: Record<string, string>) => Object.entries(v).reduce((x, [a2, b2]) => x.split(`{${a2}}`).join(b2), s(k));
  const state = (Array.isArray(stateRows) ? stateRows[0] : stateRows) as
    | { surface_state: string; reasons: Hambatan[]; preview_lesson_id: string | null } | undefined;

  const banner = kalimatHasil(sp, s, { ok: "studio.hasil.ok", gagal: "studio.hasil.gagal" });
  // a content step's result is said in the current step's panel (W1.4; Daisy, Action feedback), codes only
  const dibaca = sp.bagian === "paket" ? bacaHasil(sp) : null;
  // C3w-1: the submit gate's sentence carries the server's count now (Daisy, TAMBAHAN §3), its bold dropped in a line
  const kalimatIsi = dibaca?.kode === "AI_BELUM_DITERIMA" ? kalimatBelumDiterima(drafAiBelum, s, locale).replace(/\*\*/g, "") : banner;
  const hasilIsi = dibaca && kalimatIsi ? { ok: dibaca.ok, kode: dibaca.kode, kalimat: kalimatIsi } : null;
  // W1.6: the package a reviewer sent back, the reason last given, and the author's correction in the line
  const dikembalikanOleh = course.status === "VALIDATION_FAILED"
    ? tinjauan.filter((o) => o.course_id === courseId && o.outcome === "SENT_BACK").at(-1) ?? null : null;
  const kembali = dikembalikanOleh && dikembalikanOleh.reason ? {
    alasan: dikembalikanOleh.reason,
    oleh: penulis.get(dikembalikanOleh.reviewer_person_id) ?? null,
    pada: when(dikembalikanOleh.decided_at),
  } : null;
  const unggahPerbaikan = can(inst, "CAN_DRAFT") && dikembalikanOleh && !penerus ? `/studio/unggah?revisi=${courseId}#buku-kerja` : null;
  // W1.12: «Sudah saya tinjau» is a second person's; the database refuses the author acknowledging their own finding
  const bukanPenyusun = typeof saya === "string" && typeof course.author_person_id === "string" && saya !== course.author_person_id;
  // DAISY-16: a reason whose code the catalogue does not know shows the general
  // line and a reference; the code goes to the server log under it, never to the page
  const dikenal = (r: Hambatan) => (KODE_HAMBATAN as readonly string[]).includes(r?.code);
  const asing = (state?.reasons ?? []).filter((r) => !dikenal(r));
  const refAlasan = asing.length > 0 ? rujukan() : null;
  // the reasons speak the reader's language, as the Terbit step below them does
  const sl = (k: HleEvent) => t(k, "staff", { locale });
  if (refAlasan) console.error(`[studio ${refAlasan}] studio_package_state returned blocker code(s) the catalogue does not know`, asing.map((r) => r?.code));
  const published = (rilisGaris ?? []).filter((r) => r.status === "PUBLISHED");
  const terakhir = (releases ?? []).at(-1) ?? null;
  const terbitSiap = state?.surface_state === "READY" && terakhir?.status === "PUBLISHED";
  // Readiness B1 (Daisy, 8 Nov): when the package's next step is not this reader's to take (the author at a second
  // person's step, or a step outside their grants), the head says it is waiting on someone else, who, and that PINTAR
  // sends no notification: never «Ada yang bisa Anda selesaikan sekarang». The same rule as the steps (bolehMengambil)
  const langkahKini = LANGKAH.find((l) => l.kunci === posisiPaket({ statusKursus: course.status as string,
    terbitan: terakhir ? { status: terakhir.status as string } : null }).kini) ?? null;
  const menunggu = langkahKini && bolehMengambil(langkahKini, inst?.capabilities ?? [], typeof saya === "string" ? saya : null,
    (course.author_person_id as string | null) ?? null) !== "boleh" ? langkahKini : null;
  const namaPeran = (peran: readonly string[]) => peran.map((p) => sl(`role.${p}` as HleEvent)).join(` ${sl("studio.langkah.atau")} `);
  const tersegel = terakhir !== null && !["INGESTED", "STRUCTURED", "VALIDATED", "IN_REVIEW", "APPROVED"].includes(terakhir.status);
  const findings = ((mcq ?? []) as Finding[]).filter((f) => f.acknowledged_at === null);
  const coaching = ((coach ?? []) as Finding[]).filter((f) => f.acknowledged_at === null);

  // Polish batch 2 (UX-16): each move form names the class it moves, and where
  // it is now. The names are read only when the move section is on the page.
  // C1w (C1-R2): a published correction REPLACES its predecessor (C1w's publish_release), which then no longer reads as
  // published, so «two published releases» stopped being the condition: an assignment may move when the line holds a
  // published release other than the one it is on
  // E4a: the move is the ASSIGNMENT's school's act (the database's move asks CAN_ASSIGN_LEARNING there, on content the school owns
  // or holds by distribution), so the page asks the same can() in each assignment's own school, never in the course owner's; an
  // assignment of a school the reader holds no such capability in is not drawn at all (no form, no class name)
  const pindahan = (assignments ?? []).filter((a) =>
    can(institutions.find((i) => i.id === a.institution_id), "CAN_ASSIGN_LEARNING"));
  const bolehPindah = pindahan.some((a) => published.some((r) => r.id !== a.plp_release_id));
  // Sharon's Addendum 2 (E4a): the same cause as Pustaka's: a press answered for a class whose last option has gone leaves no form, so no
  // section, and the answer stood nowhere. ONE rule (src/lib/koreksi-hasil.ts): the heading and that one line, for a row the page lists
  const hasilTanpaForm = barisHasilTanpaFormulir(sp, pindahan.map((a) => a.id as string), bolehPindah ? pindahan.map((a) => a.id as string) : []);
  const kelasIds = bolehPindah ? [...new Set(pindahan.map((a) => a.node_id as string))] : [];
  const { data: kelasRows } = kelasIds.length > 0
    ? await supabase.from("org_nodes").select("id, name").in("id", kelasIds)
    : { data: [] as Array<{ id: string; name: string }> };
  const namaKelas = new Map(((kelasRows ?? []) as Array<{ id: string; name: string }>).map((k) => [k.id, k.name]));
  // E2a: whether the content check still holds on the package as it is now (the database's own read; null for a reader who may not ask)
  const periksaKeadaan = await supabase.rpc("content_check_state", { p_course: courseId })
    .then(({ data, error }) => (!error && (data === "FRESH" || data === "STALE" || data === "NONE") ? data : null));
  // E3a: the move's OWN refusal codes, asked of the database before the button is drawn (release_move_readiness); the database still
  // decides when the button is pressed, and a refusal then is the same code, shown by name. A read that fails or says nothing
  // draws the button as before.
  const pindahKode = new Map<string, string[]>();
  if (bolehPindah) {
    await Promise.all(pindahan.flatMap((a) => published.filter((r) => r.id !== a.plp_release_id).map(async (r) => {
      const { data, error } = await supabase.rpc("release_move_readiness", { p_assignment: a.id as string, p_to_release: r.id as string });
      const kode = error || !Array.isArray(data) ? [] : (data as unknown[]).filter((k): k is string => typeof k === "string" && (KODE_PINDAH as readonly string[]).includes(k));
      pindahKode.set(`${a.id}|${r.id}`, kode);
    })));
  }
  const sekarangDi = (rilis: string) => (rilisGaris ?? []).find((r) => r.id === rilis)?.published_at as string | null | undefined;

  return (
    <div className="pin-studio-halaman">
      {/* A5 B10 (J1Terbit): the package's own head, the back link «Studio» above its title as the page's one h1;
          Studio's head and tabs are Studio's index pages' (KepalaStudio). Every heading below is one level under it. */}
      <header className="pin-head">
        <p><Link className="pin-back" href="/studio"><Ikon nama="chevron-left" />{s("studio.nav.beranda")}</Link></p>
        <h1 className="pin-h1">{course.title}</h1>
      </header>
      <section className={card} id="paket" aria-label={course.title}>
        <p className="pin-ket-3">{course.subject} · {course.stage} · {course.grade_label}</p>
        {course.supersedes_course_id ? (
          <p className="pin-ket">
            <Link href={`/studio/paket/${course.supersedes_course_id}`} className="pin-studio-tautan">
              ← {s("studio.paket.revisi_sebelum")}
            </Link>
          </p>
        ) : null}
        {/* D-085 M10: forward too -- this course has been corrected; new learning uses the correction */}
        {penerus ? (
          <p className="pin-ket" data-penerus={penerus}>
            <Link href={`/studio/paket/${penerus}`} className="pin-studio-tautan">
              {s("studio.paket.revisi_terbaru")} →
            </Link>
          </p>
        ) : null}

        {/* C3w-1 (Daisy §4): how many of the package's questions were drafted with AI, staff only, when any */}
        {asalAi.length > 0 ? (
          <p className="pin-meta" data-draf-ai-jumlah="">{s("studio.ai.jumlah_ai").replace("{a}", format.number(asalAi.length, locale)).replace("{b}", format.number(totalSoal, locale))}</p>
        ) : null}
        <p className="pin-studio-h2">
          {/* RV-10 (D-140): a published package with nothing to fix reads as published, not «siap diterbitkan» */}
          {menunggu ? s("studio.state.MENUNGGU")
            : state ? (terbitSiap ? s("studio.langkah.terbit.judul") : s(`studio.state.${state.surface_state}` as never)) : "—"}
        </p>
        <p className="pin-ket" data-menunggu={menunggu ? menunggu.kunci : undefined}>
          {menunggu
            ? s("studio.state.explain.MENUNGGU").replace("{langkah}", s(kunciSalinan(menunggu.kunci, "judul")))
                .replace("{siapa}", namaPeran(menunggu.peran) + (menunggu.orangKedua ? `, ${s("studio.langkah.bukan_penyusun")}` : ""))
            : state ? (terbitSiap ? s("studio.state.explain.TERBIT")
              // AR-D (L-83, Daisy §5): in «Perlu tindakan» the head names the next step, the one the steps below show as
              // current (langkahKini); with no step to name it says nothing rather than an unfilled placeholder
              : state.surface_state === "ACTION_REQUIRED"
                ? (langkahKini ? s("studio.state.explain.ACTION_REQUIRED").split("{langkah}").join(s(kunciSalinan(langkahKini.kunci, "judul"))) : "")
                : s(`studio.state.explain.${state.surface_state}` as never)) : ""}
        </p>

        {/* what is left to finish is said to the one who can finish it; a reader waiting on another reads the steps.
            Daisy F4 (8 Nov): publish readiness speaks only once a release exists. Before it, the steps below are the
            one next step («Setujui isi», then «Buat terbitan»); the reasons («… menunggu langkah Setujui isi», «mulai
            dari langkah Buat terbitan») would compete with it */}
        {state && state.reasons.length > 0 && !menunggu && terakhir !== null ? (
          <>
            <p className="pin-judul-baris">{sl("studio.paket.alasan")}</p>
            <ul className="pin-daftar-titik pin-ket">
              {/* BOB-17 (D-011): each reason is a blocker code; its line comes from the copy table */}
              {state.reasons.map((r, i) => (
                <li key={`${r?.code}-${r?.lesson_id ?? ""}-${r?.pattern ?? ""}-${i}`}>{kalimatHambatan(r, sl, (n) => format.number(n, locale))}{refAlasan && !dikenal(r) ? ` (${sl("galat.rujukan")}: ${refAlasan})` : null}</li>
              ))}
            </ul>
          </>
        ) : null}

        <div className="pin-baris-aksi">
          {state?.preview_lesson_id ? (
            <Link className={button} href={`/studio/pratinjau/${state.preview_lesson_id}`}>
              {s("studio.paket.pratinjau")}
            </Link>
          ) : null}
        </div>
      </section>

      {/* D-088(h): before the steps, so «Setujui» comes after the questions were in front of the reviewer. The
          learner preview above stays the sanitised learner view (§5); this is the Studio staff's own view. */}
      {can(inst, "CAN_DRAFT") && soal ? (
        <section className={card} id="soal" aria-labelledby="pin-soal-judul">
          <h2 id="pin-soal-judul" className="pin-studio-h3">{sl("studio.soal.judul")}</h2>
          <p className="pin-ket">{sl("studio.soal.arti")}</p>
          {/* Daisy Q5: a submitted draft offers no «Ubah», and says why */}
          {course.status === "IN_REVIEW" && can(inst, "CAN_DRAFT") ? <p className="pin-meta" data-soal-ditinjau="">{sl("studio.soal.sedang_ditinjau")}</p> : null}
          {c1Kalimat && !sp.c1s && !ubahIni && !tambahIni && sp.c1 !== "MASALAH" ? (
            <BarisHasil nada={sp.c1h === "ok" ? "ok" : "gagal"}>{c1Kalimat}{sp.ref && /^[A-Z0-9]{6}$/.test(sp.ref) ? ` ${sl("galat.rujukan")}: ${sp.ref}.` : ""}</BarisHasil>
          ) : null}
          {!soal.ok ? (
            // A1 «gagal»: a read that failed is said so; no partial list, which could be mistaken for the whole
            <BarisHasil nada="gagal">{sl("studio.soal.gagal")}</BarisHasil>
          ) : totalSoal === 0 ? (
            <Kosong jenis="belum" kalimat={sl("studio.soal.kosong")} />
          ) : (() => {
            const l = pelajaranSoal[iniPelajaran - 1];
            const ke = (n: number) => `/studio/paket/${encodeURIComponent(courseId)}?pelajaran=${n}#pin-soal-pelajaran`;
            const isi = (k: HleEvent, v: Record<string, string>) => Object.entries(v).reduce((x, [a, b]) => x.split(`{${a}}`).join(b), sl(k));
            const gerak = (arah: "sebelum" | "sesudah") => {
              const n = arah === "sebelum" ? iniPelajaran - 1 : iniPelajaran + 1;
              const kata = sl(arah === "sebelum" ? "koleksi.sebelumnya" : "koleksi.berikutnya");
              const tanda = arah === "sebelum"
                ? <><Ikon nama="chevron-left" /><span className="pin-pager-teks">{kata}</span></>
                : <><span className="pin-pager-teks">{kata}</span><Ikon nama="chevron-right" /></>;
              return n >= 1 && n <= pelajaranSoal.length
                ? <Link href={ke(n)} className="pin-btn" aria-label={kata} rel={arah === "sebelum" ? "prev" : "next"} data-pager={arah}>{tanda}</Link>
                : <a role="link" aria-disabled="true" className="pin-btn" aria-label={kata} data-pager={arah}>{tanda}</a>;
            };
            return (
              <>
                <p className="pin-meta" data-soal-ringkas="">{isi("studio.soal.ringkas", { soal: format.number(totalSoal, locale), pelajaran: format.number(pelajaranSoal.length, locale) })}</p>
                {/* the jump: a labelled Select and a button (never on change, WCAG 3.2.2); a plain GET to this page, so it works
                    with no script; FokusSoal then puts focus on the lesson's heading */}
                <form method="get" className="pin-soal-lompat">
                  <label htmlFor="pin-soal-pilih">{sl("studio.soal.pelajaran_label")}</label>
                  <select id="pin-soal-pilih" name="pelajaran" className={field} defaultValue={String(iniPelajaran)}>
                    {pelajaranSoal.map((x, n) => (
                      <option key={x.id} value={String(n + 1)}>{x.judul} ({format.number(x.soal.length, locale)} {sl("studio.soal.jumlah")})</option>
                    ))}
                  </select>
                  <button type="submit" className={button}>{sl("studio.soal.buka")}</button>
                </form>
                {sp.pelajaran ? <FokusSoal pelajaran={iniPelajaran} /> : null}
                <section className="pin-soal-pelajaran" aria-labelledby="pin-soal-pelajaran">
                  {sp.c1h === "ok" && sp.c1 === "AI_DIHAPUS" ? <BarisHasil nada="ok">{sl("studio.ai.dihapus")}</BarisHasil> : null}
                  <h3 id="pin-soal-pelajaran" tabIndex={-1} className="pin-soal-pelajaran-judul">
                    {l.judul} <span className="pin-meta">· {format.number(l.soal.length, locale)} {sl("studio.soal.jumlah")}</span>
                  </h3>
                  {bolehDrafAi ? (
                    <DrafAi locale={locale} course={courseId} lessonKini={l.id}
                      pelajaran={pelajaranSoal.map((x, n) => ({ id: x.id, judul: x.judul, ke: n + 1 }))}
                      tujuanPer={tujuanPer} adaTeks={adaTeks} />
                  ) : null}
                  {l.soal.length === 0 ? <p className="pin-ket">{sl("studio.soal.kosong")}</p> : (
                    <ol className="pin-soal-daftar">
                      {l.soal.map((q, qi) => {
                        const posisi = isi("studio.soal.posisi", { i: format.number(sebelumIni + qi + 1, locale), n: format.number(totalSoal, locale) });
                        const sunt = suntinganDari.get(q.id) ?? null;
                        const koreksiQ = koreksiDari.get(q.id) ?? null;
                        if (ubahIni === q.id) {
                          return (
                            <li key={q.id} className="pin-soal" id={`soal-${q.id}`}>
                              <FormSoal s={sl} course={courseId} pelajaran={iniPelajaran}
                                judul={isi("studio.soal.ubah.judul", { posisi })} soal={q} lesson={l.id} suntingan={sunt}
                                tujuan={tujuanPaket} objektifKini={objektif.get(q.id) ?? []} masalah={c1Masalah} basi={basiOleh}
                                pemilik={pemilik} ditolak={sp.c1h === "gagal" && sp.c1s === q.id} bolehHapus adaKegunaan={[]} />
                            </li>
                          );
                        }
                        return (
                          <li key={q.id} className="pin-soal" id={`soal-${q.id}`}>
                            {c1Kalimat && sp.c1s === q.id && !(kunciIni === q.id && sp.c1h === "gagal") ? (
                              <BarisHasil nada={sp.c1h === "ok" ? "ok" : "gagal"}>{c1Kalimat}{sp.ref && /^[A-Z0-9]{6}$/.test(sp.ref) ? ` ${sl("galat.rujukan")}: ${sp.ref}.` : ""}</BarisHasil>
                            ) : null}
                            {/* after a save, the keyboard lands on the question it changed (its heading), not the page's top */}
                            {sp.c1h === "ok" && sp.c1s === q.id ? <FokusJudul id={`pin-soal-${q.id}`} /> : null}
                            <article aria-labelledby={`pin-soal-${q.id}`}>
                              {/* package-wide numbering, the use and the band as text (A1 decisions 1 and 5) */}
                              <p className="pin-soal-meta">
                                {posisi} · {q.peran ? enumLabel("mode", q.peran, locale) : enumLabel("bank", q.bank, locale)}
                                {q.pita ? <> · {sl(`mengajar.cepat.tingkat.${q.pita}` as HleEvent)}</> : null}
                              </p>
                              {q.stimulus ? (
                                <div className="pin-soal-bacaan"><p className="pin-soal-bacaan-label">{sl("studio.soal.bacaan")}</p><p><TeksBaris teks={q.stimulus} /></p></div>
                              ) : null}
                              <h4 id={`pin-soal-${q.id}`} tabIndex={-1} className="pin-soal-stem"><TeksBaris teks={q.pertanyaan} /></h4>
                              <ol className="pin-opsi-daftar" aria-label={posisi}>
                                {q.opsi.map((o) => (
                                  <li key={o.label} className={o.kunci ? "pin-opsi pin-opsi-kunci" : "pin-opsi"}>
                                    <span className="pin-opsi-huruf" aria-hidden="true">{o.label}</span>
                                    <div className="pin-opsi-isi">
                                      <p className="pin-opsi-teks">
                                        <span className="pin-sr">{o.label}. </span><TeksBaris teks={o.isi} />
                                        {/* the key: icon, word, edge and ground; never colour alone (A1 decision 2) */}
                                        {o.kunci ? <> <strong className="pin-pill pin-ok pin-pill-ikon pin-studio-kunci"><Ikon nama="check" />{sl("studio.soal.kunci")}</strong></> : null}
                                      </p>
                                      {/* F1-R1b: a rationale a confirmed key correction withdrew is owed, and says so (INV-03 as amended) */}
                                      {o.alasan === null ? (
                                        <p className="pin-opsi-alasan" data-alasan-ditarik=""><strong>{sl("studio.soal.alasan_ditarik").replace("{x}", o.label)}</strong></p>
                                      ) : (
                                        <p className="pin-opsi-alasan">{sl("studio.soal.alasan")}: <TeksBaris teks={o.alasan} /></p>
                                      )}
                                      {/* E-A1-1: the misconception the option is coded with, by its name in the school's taxonomy */}
                                      {o.miskonsepsi ? (
                                        <p className="pin-opsi-alasan" data-miskonsepsi={o.miskonsepsi.kode}>
                                          {sl("studio.soal.miskonsepsi")}: {o.miskonsepsi.nama ?? o.miskonsepsi.kode}
                                          {o.miskonsepsi.nama ? <> <span className="pin-kode">{o.miskonsepsi.kode}</span></> : null}
                                        </p>
                                      ) : !o.kunci ? (
                                        /* F1-R1b, Daisy §6a: a wrong option with no code reads in the same place, «belum dikaitkan» */
                                        <p className="pin-opsi-alasan" data-miskonsepsi-belum="">{sl("studio.soal.miskonsepsi")}: {sl("studio.soal.belum_dikaitkan")}</p>
                                      ) : null}
                                    </div>
                                  </li>
                                ))}
                              </ol>
                              {/* F1-R1b (Sharon §3a.1; Daisy §6a): any wrong option not linked to a misconception, said under the options */}
                              {q.opsi.some((o) => !o.kunci && !o.miskonsepsi) ? (
                                <p className="pin-meta" data-tak-terkait="">{sl("soal.tak_terkait")}</p>
                              ) : null}
                              {/* Daisy Q5: the attribution the page requires, once a question was changed in the app */}
                              {sunt?.diubah_pada ? (
                                <p className="pin-ket-3" data-soal-diubah={q.id}>{isi("studio.soal.diubah_oleh", { nama: sunt.nama_pengubah ?? "—", waktu: when(sunt.diubah_pada) })}</p>
                              ) : null}
                              {asalDari.has(q.id) ? (
                                <AsalAiKartu s={sl} a={asalDari.get(q.id)!} course={courseId} pelajaran={iniPelajaran} posisi={posisi}
                                  bolehPutuskan={dapatDiubah} waktu={(iso) => when(iso)} />
                              ) : null}
                              {koreksiQ ? <BarisKoreksi s={sl} k={koreksiQ} when={when} /> : null}
                              {(dapatDiubah || (bolehKoreksi && koreksiQ?.status !== "PENDING" && kunciIni !== q.id)) ? (
                                <p className="pin-soal-tindakan">
                                  {dapatDiubah ? (
                                    <Link className="pin-studio-tautan" data-soal-ubah={q.id}
                                      href={`/studio/paket/${encodeURIComponent(courseId)}?pelajaran=${iniPelajaran}&ubah=${q.id}#soal-${q.id}`}>
                                      {sl("studio.soal.ubah")}<span className="pin-sr"> · {posisi}</span>
                                    </Link>
                                  ) : null}
                                  {bolehKoreksi && koreksiQ?.status !== "PENDING" && kunciIni !== q.id ? (
                                    <Link className="pin-studio-tautan" data-kunci-keliru={q.id}
                                      href={`/studio/paket/${encodeURIComponent(courseId)}?pelajaran=${iniPelajaran}&kunci=${q.id}&langkah=1#kunci-${q.id}`}>
                                      {sl("studio.kunci.keliru")}<span className="pin-sr"> · {posisi}</span>
                                    </Link>
                                  ) : null}
                                </p>
                              ) : null}
                              {terkunci ? <RiwayatSoal s={sl} versi={riwayatDari.has(q.id) ? riwayatDari.get(q.id)! : []} day={day} /> : null}
                              {/* C2w: a sibling of «Riwayat soal», after it (Daisy §5) */}
                              {terkunci ? (
                                <CatatanPeninjau s={sl} mode="studio" item={q.id} label={q.opsi.map((o) => o.label)}
                                  catatan={catatanDari.get(q.id) ?? null} day={(iso) => (iso ? tanggalUtuh(tanggal(iso, "baca", locale, zona)) : "—")}
                                  form={bolehCatatan ? {
                                    course: courseId, pelajaran: iniPelajaran, pemilik,
                                    buka: bukaCatatan?.item === q.id ? bukaCatatan.label : null,
                                    galat: bukaCatatan?.item === q.id && kodeCatatan
                                      ? `${sl(kunciKodeCatatan(kodeCatatan))}${sp.ref && /^[A-Z0-9]{6}$/.test(sp.ref) ? ` ${sl("galat.rujukan")}: ${sp.ref}.` : ""}` : null,
                                    tersimpan: simpanCatatan?.item === q.id ? simpanCatatan.label : null,
                                    alamat: (x, jangkar) => `/studio/paket/${encodeURIComponent(courseId)}?pelajaran=${iniPelajaran}${x.catatan ? `&catatan=${x.catatan}` : ""}#${jangkar}`,
                                  } : null} />
                              ) : null}
                            </article>
                            {kunciIni === q.id ? (
                              <PerbaikiKunci s={sl} locale={locale} course={courseId} pelajaran={iniPelajaran} soal={q}
                                langkah={galatKunci ? 1 : langkahKunci} baru={baruKunci} alasan={alasanKunci} dampak={dampakKunci} galat={galatKunci} />
                            ) : null}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                  {/* Daisy Q5: «Tambah soal» at the end of the lesson's list opens the same form, empty */}
                  {dapatDiubah ? (
                    tambahIni === l.id ? (
                      <div id={`tambah-${l.id}`}>
                        <FormSoal s={sl} course={courseId} pelajaran={iniPelajaran}
                          judul={isi("studio.soal.tambah.judul", { pelajaran: l.judul })} soal={null} lesson={l.id} suntingan={null}
                          tujuan={tujuanPaket} objektifKini={[]} masalah={c1Masalah} basi={null}
                          pemilik={pemilik} ditolak={sp.c1h === "gagal" && sp.tambah === l.id} bolehHapus={false} adaKegunaan={adaKegunaan} />
                      </div>
                    ) : (
                      <p id={`tambah-${l.id}`}>
                        <Link className={button} data-soal-tambah={l.id}
                          href={`/studio/paket/${encodeURIComponent(courseId)}?pelajaran=${iniPelajaran}&tambah=${l.id}#tambah-${l.id}`}>
                          {sl("studio.soal.tambah")}
                        </Link>
                      </p>
                    )
                  ) : null}
                </section>
                {pelajaranSoal.length > 1 ? (
                  // the pager's narrow form (its words out of sight, still its name) is a container rule, as Penomoran's
                  <div className="pin-penomoran">
                  <nav className="pin-pager" aria-label={sl("studio.soal.pager_label")} data-soal-pager="">
                    <span className="pin-pager-gerak">
                      {gerak("sebelum")}
                      <span className="pin-pager-posisi" aria-live="polite">{isi("studio.soal.pelajaran_dari", { i: format.number(iniPelajaran, locale), n: format.number(pelajaranSoal.length, locale) })}</span>
                      {gerak("sesudah")}
                    </span>
                  </nav>
                  </div>
                ) : null}
              </>
            );
          })()}
        </section>
      ) : null}

      <HasilDi q={sp} bagian="terbitan" kalimat={banner} />

      <LangkahTerbit
        locale={locale}
        course={courseId}
        fakta={{ statusKursus: course.status as string, terbitan: terakhir ? { status: terakhir.status as string } : null }}
        terbitan={terakhir ? { id: terakhir.id as string, status: terakhir.status as string, terbitPada: (terakhir.published_at as string | null) ?? null } : null}
        kemampuan={inst?.capabilities ?? []}
        saya={typeof saya === "string" ? saya : null}
        penyusun={(course.author_person_id as string | null) ?? null}
        zona={zona}
        hasilIsi={hasilIsi}
        drafAiBelum={drafAiBelum}
        periksa={periksaKeadaan}
        kembali={kembali}
        unggahPerbaikan={unggahPerbaikan}
      />

      <section className="pin-studio-halaman" id="temuan">
        {/* Polish batch 2 (UX-14): named «Temuan», as both steps above call it */}
        <h2 className="pin-studio-h3">{s("studio.temuan.judul")}</h2>
        {typeof saya === "string" && saya === course.author_person_id ? <p className="pin-meta" data-temuan-orang-kedua="">{s("studio.temuan.orang_kedua")}</p> : null}
        {can(inst, "CAN_DRAFT") && !tersegel ? (
          <form action={runValidationAction} className="pin-baris-aksi">
            <input type="hidden" name="course" value={courseId} />
            <TombolKirim className={button} sibuk={s("tombol.memeriksa")}>{s("studio.paket.periksa_isi")}</TombolKirim>
            <span className="pin-ket">{s("studio.paket.periksa_isi_arti")}</span>
          </form>
        ) : null}
        <HasilDi q={sp} bagian="temuan" kalimat={banner} />
        {findings.length + coaching.length === 0 ? (
          <Kosong jenis="belum" kalimat={s("studio.temuan.kosong")} />
        ) : (
          // W1.5: one group per kind of finding, acknowledged together; W1.12: never offered to the package's author
          <TemuanKelompok course={courseId} mcq={findings} coaching={coaching}
            bolehAkui={can(inst, "CAN_REVIEW") && bukanPenyusun} pemilik={pemilik} ditolak={ditolak("temuan")} locale={locale} />
        )}
      </section>

      {urutGaris.length > 1 || tinjauan.length > 0 ? (
        <section className={card} id="riwayat">
          <h2 className="pin-studio-h3">{sl("studio.paket.riwayat.judul")}</h2>
          <ol className="pin-daftar">
            {urutGaris.map((id, i) => {
              const r = (rilisGaris ?? []).filter((x) => x.course_id === id).at(-1);
              const n = catatan.get(id);
              return (
                <li key={id} className="pin-riwayat" data-versi={id}>
                  <p className="pin-judul-baris">
                    {r?.version_label ?? sl("studio.paket.riwayat.versi_pertama")}
                    {" · "}
                    {r?.published_at ? when(r.published_at as string) : sl("studio.paket.riwayat.belum_terbit")}
                    {" · "}
                    {id === courseId
                      ? <span className="pin-ket-3">{sl("studio.paket.riwayat.ini")}</span>
                      : <Link href={`/studio/paket/${id}`} className="pin-studio-tautan">{sl("studio.paket.riwayat.buka")}</Link>}
                  </p>
                  {i === 0 ? (
                    <p className="pin-ket">{sl("studio.paket.riwayat.asli")}</p>
                  ) : n ? (
                    <>
                      <p className="pin-ket"><TeksBaris teks={n.summary} /></p>
                      <p className="pin-ket-3">
                        {when(n.written_at)}
                        {n.written_by_person_id && penulis.get(n.written_by_person_id)
                          ? ` · ${sl("studio.paket.riwayat.oleh")} ${penulis.get(n.written_by_person_id)}` : ""}
                      </p>
                    </>
                  ) : null}
                  {/* W1.8: who sent this version back and why, and who approved it, in order */}
                  {tinjauan.some((o) => o.course_id === id) ? (
                    <ul className="pin-riwayat-tinjauan">
                      {tinjauan.filter((o) => o.course_id === id).map((o) => (
                        <li key={`${o.outcome}-${o.decided_at}`} data-hasil-tinjauan={o.outcome}>
                          <p className="pin-ket">
                            {sl(o.outcome === "APPROVED" ? "studio.paket.riwayat.disetujui" : "studio.paket.riwayat.dikembalikan")}
                            {penulis.get(o.reviewer_person_id) ? ` · ${sl("studio.paket.riwayat.oleh")} ${penulis.get(o.reviewer_person_id)}` : ""}
                          </p>
                          {o.outcome === "SENT_BACK" && o.reason ? <p className="pin-riwayat-alasan pin-ket">{o.reason}</p> : null}
                          <p className="pin-ket-3">{when(o.decided_at)}</p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {can(inst, "CAN_DRAFT") && terkunci && !penerus ? (
        <section className={card} id="revisi">
          <h2 className="pin-studio-h3">{s("studio.paket.revisi")}</h2>
          <p className="pin-ket">{s("studio.paket.revisi_penjelasan")}</p>
          <p>
            <Link className={button} href={`/studio/unggah?revisi=${courseId}#buku-kerja`}>{sl("studio.paket.revisi_unggah")}</Link>
          </p>
          <HasilDi q={sp} bagian="revisi" kalimat={banner} />
        </section>
      ) : null}

      {/* Daisy Q5: «Buang draf ini», at the bottom of the page, through KonfirmasiBahaya; buang_draf decides */}
      {dapatDiubah ? (
        <section className={card} id="buang" aria-labelledby="pin-buang-judul">
          <h2 id="pin-buang-judul" className="pin-studio-h3">{sl("studio.soal.buang")}</h2>
          {sp.c1h === "gagal" && !sp.c1s && !ubahIni && !tambahIni && c1Kalimat && sp.c1 === "DRAFT_IN_USE" ? <BarisHasil nada="gagal">{c1Kalimat}</BarisHasil> : null}
          <form action={buangDrafAksi} className="pin-actions">
            <input type="hidden" name="course" value={courseId} />
            <KonfirmasiBahaya id="buang-draf" tombol={sl("studio.soal.buang")}
              tanya={isiK("studio.soal.buang.tanya", { judul: course.title, n: format.number(totalSoal, locale) })}
              ya={sl("studio.soal.buang.ya")} batal={sl("studio.soal.batal")} sibuk={s("tombol.memproses")} />
          </form>
        </section>
      ) : null}

      {bolehPindah || hasilTanpaForm.length > 0 ? (
        <section className={card} id="koreksi">
          {/* Polish batch 2 (UX-16): this moves an assignment that exists, and
              each form says which class it moves and where that class is now. */}
          <h2 className="pin-studio-h3">{s("studio.paket.pindah.judul")}</h2>
          {/* E-K4: a move is answered in its assignment's block; here only when it names none on this page */}
          {hasilTanpaForm.map((id) => <HasilDi key={id} q={sp} bagian="koreksi" baris={id} kalimat={banner} />)}
          {bolehPindah ? pindahan.map((a) => {
            const tujuanA = published.filter((r) => r.id !== a.plp_release_id);
            const kodeDi = (r: { id: unknown }) => pindahKode.get(`${a.id}|${r.id}`) ?? [];
            // a started class cannot move to any release; a release with no cycle definition is refused as a target
            const sudahMulai = tujuanA.some((r) => kodeDi(r).includes("RELEASE_MOVE_STARTED"));
            const tanpaSiklus = tujuanA.some((r) => kodeDi(r).includes("RELEASE_MOVE_NO_CYCLE_DEFINITION"));
            const semuaTertutup = tujuanA.length > 0 && tujuanA.every((r) => kodeDi(r).length > 0);
            return (
            <div key={a.id}>
            <form action={moveReleaseAction} id={`koreksi-${a.id}`} className="pin-baris-aksi">
              <input type="hidden" name="course" value={courseId} />
              <input type="hidden" name="assignment" value={a.id} />
              <p className="pin-ket">
                {namaKelas.get(a.node_id as string) ?? "—"}
                {sekarangDi(a.plp_release_id as string)
                  ? ` · ${s("studio.paket.pindah.sekarang")} ${when(sekarangDi(a.plp_release_id as string) ?? null)}`
                  : ""}
              </p>
              <label className={label}>
                <span>{s("studio.paket.pindah.tujuan")}</span>
                <select className={field} name="release" defaultValue="" disabled={sudahMulai} aria-describedby={sudahMulai || semuaTertutup ? `koreksi-alasan-${a.id}` : undefined}>
                  <option value="" disabled>—</option>
                  {tujuanA.map((r) => (
                    <option key={r.id} value={r.id} disabled={kodeDi(r).length > 0}>{when(r.published_at)}</option>
                  ))}
                </select>
              </label>
              <label className={label}>
                <span>{s("studio.paket.koreksi_alasan")}</span>
                <input className={field} name="alasan" required />
              </label>
              <TombolKirim className={button} sibuk={s("tombol.menyimpan")} disabled={sudahMulai || semuaTertutup} aria-describedby={sudahMulai || semuaTertutup ? `koreksi-alasan-${a.id}` : undefined}>{s("studio.paket.pindah.tombol")}</TombolKirim>
            </form>
            {/* E3a, E4b1: the offered state says why, by the move's own code (the words the refusal uses), through AlasanNonaktif and named by the button and the select */}
            {sudahMulai ? <AlasanNonaktif id={`koreksi-alasan-${a.id}`}>{s(kunciKode("RELEASE_MOVE_STARTED"))}</AlasanNonaktif>
              : tanpaSiklus ? <AlasanNonaktif id={`koreksi-alasan-${a.id}`}>{s(kunciKode("RELEASE_MOVE_NO_CYCLE_DEFINITION"))}</AlasanNonaktif> : null}
            <SimpanIsian form={`koreksi-${a.id}`} ditolak={ditolak("koreksi")} pemilik={pemilik} />
            <HasilDi q={sp} bagian="koreksi" baris={a.id as string} kalimat={banner} />
            </div>
            );
          }) : null}
        </section>
      ) : null}
    </div>
  );
}
