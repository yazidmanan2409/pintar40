/**
 * AR-79 · AR-C, L-166, the app side finished to Daisy's words (ARC-KATA: kesempatan_tersedia; after a pass, ux-1
 * `1b36047c`, 07:56Z) and Sharon's L166-1 as accepted 08:08Z (ulangDalamBatas reads may_start_assessment(post).ok
 * directly; /penguasaan names the refusal in Daisy's words).
 *
 *   ARC-L1665  the offer's words and its one source:
 *              - siklus.kartu.kesempatan_tersedia, word for word in ID and EN; the provisional keys
 *                (siklus.di.penguasaan_ulang, siklus.kartu.ulang_dalam_batas, hasil.ulang_dalam_batas) gone from the
 *                copy table and from src;
 *              - the «ulang» step's heading is siklus.di.penguasaan (Daisy: no new heading) and its line
 *                kesempatan_tersedia;
 *              - kalimatKesempatan (pure, executed) fills {n} and {batas}, and says nothing when either is unknown (a
 *                limit of null has no «dari»; Daisy's null-limit words are pending);
 *              - ulangDalamBatas asks may_start_assessment and decides on its `ok`, not on whether the orientation
 *                answered (the orientation also answers a maintenance refusal); the numbers it hands back are the
 *                orientation's, read only once the offer is decided;
 *              - the result page (both branches), «Apa berikutnya», HasilBersertifikasi, the chapter page and the home
 *                each draw the line through kalimatKesempatan.
 *              Plant: a kalimatKesempatan that writes «dari null» is caught.
 *   ARC-L1666  after a pass (Daisy's (a); the owner 07:43Z):
 *              - siklus.di.penguasaan_sudah_lulus, its _arti and siklus.aksi.pelajaran_buka, word for word in ID and EN;
 *              - /penguasaan, finished with nothing offered, asks may_start and on PASSED_IN_FORCE draws SudahLulus,
 *                not a redirect; SudahLulus has the heading (focus moved to it: FokusAwal, data-fokus-awal), the
 *                meaning, «Buka pelajaran bab ini» to the chapter and «Lihat hasil» as secondary, and no start of any
 *                kind (no PermukaanAsesmen, no form, no siklus.aksi.penguasaan, no siklus.di.penguasaan);
 *              - the start action maps the database's PASSED_IN_FORCE refusal (a stale «Mulai») back to the page, so
 *                it lands on the same state, never on an error.
 *              Plant: a SudahLulus that offers «Mulai Uji Penguasaan» is caught.
 *   ARC-L1667  the teacher's row after a pass (Sharon's case 12, app half; Daisy 08:15Z kesempatan.gugur_lulus, accepted
 *              by Bob 08:17Z): daftar_pengerjaan carries lulus_berlaku (BarisPengerjaan); tindakanUntuk offers no «minta»
 *              when it holds, at any count; metaBaris says «Tidak lagi diperlukan: murid sudah lulus sebelum memakai
 *              kesempatan tambahan ini.» in place of «disetujui» for an APPROVED grant left unused when the pass came, and
 *              «disetujui» as before for a grant that is live or that the shown sitting used; a request still waiting when
 *              the pass landed reads «Tidak lagi diperlukan: murid sudah lulus sebelum permintaan ini diputuskan.» in
 *              place of «diminta» (Sharon round 3 (b); Daisy c80373fd), and «diminta» as before to a reader with null. Executed on rows; the
 *              copy word for word in ID and EN. Sharon D322-1: the column is null for a reader without
 *              CAN_VIEW_LEARNER_RESULT; «minta» only when it is false, gugur_lulus never on null. Plant: a tindakanUntuk
 *              that ignores lulus_berlaku is caught.
 *   ARC-L1668  the stale screens (Daisy 22:36Z (b) and (c)): the teacher's «Atur» page still offering «Minta satu kesempatan
 *              lagi», or the queue still offering «Setujui»/«Tolak», when the learner has passed since. The database
 *              refuses (ARC-L1663, ARC-L1664: PR170, DETAIL PASSED_IN_FORCE); this reads what the screen then says: the
 *              code read as PASSED_IN_FORCE (not the generic SITTING_FAILED), carried through the redirect (kode / k_kode),
 *              read back by the page and drawn as Daisy's sentence (pengerjaan.galat.passed_in_force, staff register): in
 *              the panel's «minta» form, or, once «minta» is no longer offered, in the panel's own line; in the queue on
 *              the request's own row, or, when the lapsed request is no longer listed, in the line above the list.
 *              Executed on the contract's functions, read on the sources of the two actions, the panel, the queue and
 *              the three pages. Plants: a contract that reads PASSED_IN_FORCE as SITTING_FAILED; a queue that says
 *              nothing for a request no longer listed; a panel that says nothing once «minta» is gone.
 *   ARC-L1669  «Apa berikutnya» within the limit (Daisy 23:15Z F1, ARC-KATA row 4): while a retake is on offer
 *              ([data-ulang-dalam-batas]) the page carries no verdict card ([data-target="belum"]): «Bab ini sudah selesai
 *              dikerjakan.» is false then, and a second «Lihat bagian yang perlu dipelajari lagi» sat under the offer's own.
 *              The card's guard excludes both a granted retake (disetujui) and one on offer (ulangBatas); the result page keeps
 *              its card. Read on the page's source. Plant: the guard before the fix (!disetujui only) is caught.
 *   The must-nots on /hasil, the chapter page, the home and «Apa berikutnya» after a pass are ARC-L1661's executed rule
 *   (bolehUlangDalamBatas is false at LULUS and CAPAI whatever the database says; its plant «offered after a pass»).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";
import * as siklus from "../src/lib/siklus";
import { tindakanUntuk, kodePengerjaanDariGalat, kodePengerjaanDari, kunciKodePengerjaan, type BarisPengerjaan } from "../src/lib/pengerjaan-kontrak";
import { metaBaris } from "../src/lib/pengerjaan-tampil";

const kode = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "learner", { locale });
const TANPA = "(no copy)";
const ada = (k: string) => (["id", "en"] as const).every((l) => { const w = kata(k, l); return !!w && w !== TANPA && w !== k && w !== "—"; });

const PERSIS: Record<string, [string, string]> = {
  "siklus.kartu.kesempatan_tersedia": ["Kesempatan ke-{n} dari {batas} dapat dikerjakan.", "Attempt {n} of {batas} can be taken."],
  // Daisy 08:10Z (a91a3c57) / 08:15Z (864b2f24): a limit of null says the attempt's number only, never «tanpa batas»
  "siklus.kartu.kesempatan_tersedia_tanpa_batas": ["Kesempatan ke-{n} dapat dikerjakan.", "Attempt {n} can be taken."],
  "siklus.di.penguasaan_sudah_lulus": ["Anda sudah lulus Uji Penguasaan bab ini", "You have passed this chapter's Mastery Check"],
  "siklus.di.penguasaan_sudah_lulus_arti": ["Uji Penguasaan yang sudah lulus tidak dikerjakan lagi. Pelajaran bab ini dan latihannya tetap terbuka untuk Anda.", "A Mastery Check you have passed isn't taken again. This chapter's lessons and their practice stay open to you."],
  "siklus.aksi.pelajaran_buka": ["Buka pelajaran bab ini", "Open this chapter's lessons"],
};
// Daisy 08:28Z (c80373fd), Sharon round 3 (b): a request still waiting when the pass landed lapses; the teacher's row says so
const GUGUR_DIMINTA: [string, string] = ["Tidak lagi diperlukan: murid sudah lulus sebelum permintaan ini diputuskan.", "No longer needed: the student passed before this request was decided."];
const GUGUR: [string, string] = ["Tidak lagi diperlukan: murid sudah lulus sebelum memakai kesempatan tambahan ini.", "No longer needed: the student passed before using this extra attempt."];

type ModKontrak = { dariGalat: typeof kodePengerjaanDariGalat; dari: typeof kodePengerjaanDari; kunci: typeof kunciKodePengerjaan };
type SumberTolak = { aksiAtur: string; aksiPutus: string; panel: string; antrean: string; halamanSiapa: string; halamanKonfigurasi: string; halamanPimpinan: string };
/** The faults of the chain that carries a PASSED_IN_FORCE refusal to the teacher's two screens (empty: it holds). Exported for the plants. */
export function salahTolakLulus(m: ModKontrak, src: SumberTolak): string[] {
  const out: string[] = [];
  if (m.dariGalat({ code: "PR170", details: "PASSED_IN_FORCE" }) !== "PASSED_IN_FORCE") out.push("the refusal PR170 / PASSED_IN_FORCE is not read as PASSED_IN_FORCE (it would say the generic failure)");
  if (m.dari("PASSED_IN_FORCE") !== "PASSED_IN_FORCE") out.push("a page told PASSED_IN_FORCE by its address does not read it back");
  const key = m.kunci("PASSED_IN_FORCE");
  if (key !== "pengerjaan.galat.passed_in_force") out.push(`the code's sentence is ${key}, not pengerjaan.galat.passed_in_force`);
  if (t(key as HleEvent, "staff", { locale: "id" }) === t(m.kunci("SITTING_FAILED"), "staff", { locale: "id" })) out.push("the sentence is the generic failure's");
  const aksiAtur = kode(src.aksiAtur), aksiPutus = kode(src.aksiPutus), panel = kode(src.panel), antrean = kode(src.antrean);
  // «minta»: the action's refusal goes through tolak, which carries the code to the page
  if (!/mintaKesempatanAksi[\s\S]{0,260}if \(error\) await tolak\(db, t, "minta", error\)/.test(aksiAtur)) out.push("mintaKesempatanAksi does not send its refusal through tolak(…, \"minta\")");
  if (!/const kode = kodePengerjaanDariGalat\(error\)/.test(aksiAtur) || !/tindakan, kode, \.\.\.isian/.test(aksiAtur)) out.push("tolak does not carry the refusal's code to the page");
  if (!/kode=\{kodePengerjaanDari\(sp\.kode\)\}[^>]*tindakan=\{sp\.tindakan/.test(kode(src.halamanSiapa))) out.push("the class page does not hand the panel the code and the act");
  if (!/\(kode && tindakan === untuk \? <BarisHasil nada="gagal">\{pesan\(kode\)\}/.test(panel) || !/\{galat\("minta"\)\}/.test(panel)) out.push("the «minta» form does not say the refusal");
  if (!/\{kode && !\(ada as string\[\]\)\.includes\(tindakan \?\? ""\) \? <BarisHasil nada="gagal">\{pesan\(kode\)\}/.test(panel)) out.push("the panel says nothing once «minta» is no longer offered (the page re-drawn after a pass)");
  if (!/: isi\(s\(kunciKodePengerjaan\(k\)\), \{ kelas: kelasNama \?\? "" \}\)/.test(panel)) out.push("the panel does not say the code through kunciKodePengerjaan");
  // «Setujui» / «Tolak»: the decision's refusal goes to the queue as k_kode, which the queue reads back
  if (!/const kode = kodePengerjaanDariGalat\(error\)/.test(aksiPutus) || !/k_kode: kode, untuk: id/.test(aksiPutus)) out.push("putuskanKesempatanAksi does not carry the refusal's code to the queue (k_kode)");
  if (!/kodePengerjaanDari\(kodeMentah\)/.test(antrean)) out.push("the queue does not read the code back");
  if (!/\{kode && !sebutBidang && untuk === r\.id \? <BarisHasil nada="gagal">\{s\(kunciKodePengerjaan\(kode\)\)\}/.test(antrean)) /* RESTATED, S2a: unless the reason field says it (the one code that names a field) */ out.push("the queue does not say the refusal on the request's own row");
  if (!/\{kode && !urut\.some\(\(r\) => r\.id === untuk\) \? <BarisHasil nada="gagal">\{s\(kunciKodePengerjaan\(kode\)\)\}/.test(antrean)) out.push("the queue says nothing for a lapsed request that is no longer listed (the case after a pass)");
  for (const [apa, h] of [["/konfigurasi/kesempatan", src.halamanKonfigurasi], ["/pimpinan", src.halamanPimpinan]] as const) {
    if (!/kode=\{sp\.k_kode\}\s+untuk=\{sp\.untuk\}/.test(kode(h))) out.push(`${apa} does not hand the queue the refusal's code and its request`);
  }
  return out;
}

/** The faults of /lanjut's verdict card guard (empty: it holds). Exported for the plant. */
export function salahKartuLanjut(src: string): string[] {
  const s = kode(src), out: string[] = [];
  const i = s.indexOf('data-target="belum"');
  if (i < 0) return ["the verdict card ([data-target=\"belum\"]) is gone from /lanjut (it must stay when no retake is on offer)"];
  // the guard: the last «{ … ? (» opening before the card's element
  const sebelum = s.slice(0, i), j = sebelum.lastIndexOf("{");
  const guard = sebelum.slice(j, sebelum.lastIndexOf("?"));
  if (!/!disetujui\b/.test(guard)) out.push("the verdict card is not guarded by !disetujui (a granted retake)");
  if (!/!ulangBatas\b/.test(guard)) out.push("the verdict card is not guarded by !ulangBatas: it shows beside a retake on offer, saying «sudah selesai» while «Mulai Uji Penguasaan» is offered");
  if (!/target === "BELUM" \|\| target === "BELUM_CAPAI"/.test(guard)) out.push("the verdict card is no longer for BELUM and BELUM_CAPAI");
  return out;
}

/** A teacher's row of a finished sitting at 1 of 1 with the latest request APPROVED (the fields the two helpers read). */
export function barisUji(o: Partial<BarisPengerjaan> & { lulus_berlaku?: boolean | null }): BarisPengerjaan {
  return {
    person_id: "p", nama: "Murid", sesi_id: "s", jumlah_sesi: 1, keadaan: "ENDED_SCORED", status: "FINALIZED", mulai: "2026-12-01T01:00:00Z",
    tenggat: null, sisa_detik: null, diperpanjang: 0, ditahan_sejak: null, sisa_ditahan_detik: null, murid_aktif: true,
    berakhir_pada: "2026-12-01T02:00:00Z", dihitung: true, berbatas_waktu: false, percobaan_terpakai: 1, batas_percobaan: 1,
    percobaan_diizinkan: false, izin_belum_dipakai: false, percobaan_ke: 1, permintaan_id: "q", permintaan_status: "APPROVED",
    permintaan_pada: "2026-12-01T03:00:00Z", permintaan_alasan: "alasan uji", permintaan_oleh_saya: true, keputusan_pada: "2026-12-01T04:00:00Z",
    keputusan_alasan: null, mode_asesmen: "POST_TEST", lanjut_diminta_pada: null, izin_berlaku_sampai: null, ...o,
  } as BarisPengerjaan;
}

type FnTindakan = (b: BarisPengerjaan) => string[];
/** The faults of a tindakanUntuk for the pass (empty: it holds). Exported for the plant. */
export function salahTindakan(f: FnTindakan): string[] {
  const out: string[] = [];
  for (const [n, batas] of [[1, 1], [2, 2], [1, 2]] as const) {
    const a = f(barisUji({ percobaan_terpakai: n, batas_percobaan: batas, lulus_berlaku: true }));
    if (a.includes("minta")) out.push(`«minta» offered after a pass at ${n} of ${batas}`);
  }
  if (!f(barisUji({ lulus_berlaku: false })).includes("minta")) out.push("«minta» no longer offered at 1 of 1 with no pass in force");
  // Sharon D322-1: null (a reader who may not view the result) is never «no pass»
  if (f(barisUji({ lulus_berlaku: null })).includes("minta")) out.push("«minta» offered with lulus_berlaku null (D322-1: only when it is false)");
  return out;
}
const SEMENTARA = ["siklus.di.penguasaan_ulang", "siklus.kartu.ulang_dalam_batas", "hasil.ulang_dalam_batas"];

type Kesempatan = { n: number | null; batas: number | null } | null | undefined;
type Teks = { batas: string; tanpaBatas: string };
type FnKalimat = (teks: Teks, k: Kesempatan, angka?: (x: number) => string) => string | null;

/** The faults of a kalimatKesempatan (empty: it holds). Exported for the plant. */
export function salahKalimat(f: FnKalimat | undefined): string[] {
  if (typeof f !== "function") return ["siklus.kalimatKesempatan is missing"];
  const asli = f;
  f = ((...a: Parameters<FnKalimat>) => { try { return asli(...a); } catch (e) { return `threw: ${(e as Error).message}`; } }) as FnKalimat;
  const out: string[] = [];
  const teks = { batas: PERSIS["siklus.kartu.kesempatan_tersedia"][0], tanpaBatas: PERSIS["siklus.kartu.kesempatan_tersedia_tanpa_batas"][0] };
  const a = f(teks, { n: 2, batas: 3 });
  if (a !== "Kesempatan ke-2 dari 3 dapat dikerjakan.") out.push(`{n:2,batas:3} gives «${a}»`);
  // RESTATED (Daisy 08:15Z): a limit of null now has its own line, the number only
  const tb = f(teks, { n: 2, batas: null });
  if (tb !== "Kesempatan ke-2 dapat dikerjakan.") out.push(`{n:2,batas:null} gives «${tb}», not the no-limit line`);
  for (const k of [{ n: null, batas: 3 }, { n: null, batas: null }, null, undefined] as Kesempatan[]) {
    const b = f(teks, k);
    if (b !== null) out.push(`${JSON.stringify(k) ?? "undefined"} gives «${b}», expected nothing`);
  }
  const c = f(teks, { n: 2, batas: 3 }, (x) => `#${x}`);
  if (c !== "Kesempatan ke-#2 dari #3 dapat dikerjakan.") out.push(`the numbers are not written by the locale's own formatter: «${c}»`);
  return out;
}

/** The faults of SudahLulus's source (empty: it holds). Exported for the plant. */
export function salahSudahLulus(src: string): string[] {
  const s = kode(src), out: string[] = [];
  for (const k of ["siklus.di.penguasaan_sudah_lulus", "siklus.di.penguasaan_sudah_lulus_arti", "siklus.aksi.pelajaran_buka", "siklus.aksi.hasil"]) {
    if (!s.includes(`"${k}"`)) out.push(`does not say ${k}`);
  }
  if (!/data-sudah-lulus=""/.test(s)) out.push("has no [data-sudah-lulus]");
  if (!/<h1[^>]*data-fokus-awal=""[^>]*tabIndex=\{-1\}[^>]*>\s*\{s\("siklus\.di\.penguasaan_sudah_lulus"\)\}/.test(s) || !/<FokusAwal \/>/.test(s)) out.push("focus is not moved to its heading (h1 data-fokus-awal tabIndex -1, FokusAwal)");
  if (!/className="pin-btn pin-primary" href=\{`\/belajar\/\$\{tugas\}`\}>\{s\("siklus\.aksi\.pelajaran_buka"\)\}/.test(s)) out.push("«Buka pelajaran bab ini» is not the primary action to the chapter");
  if (!/className="pin-btn" href=\{`\/belajar\/\$\{tugas\}\/hasil`\}>\{s\("siklus\.aksi\.hasil"\)\}/.test(s)) out.push("«Lihat hasil» is not the secondary action to the result");
  for (const [re, apa] of [[/PermukaanAsesmen/, "the assessment surface"], [/<form\b|mulaiAsesmen|formAction/, "a form"], [/"siklus\.aksi\.penguasaan"/, "«Mulai Uji Penguasaan»"], [/"siklus\.di\.penguasaan"/, "«Siap untuk Uji Penguasaan»"], [/kesempatan_tersedia|ulang_boleh|ulang_disetujui|sekali_lagi/, "an attempt line"]] as const) {
    if (re.test(s)) out.push(`draws ${apa}`);
  }
  return out;
}

export const arcL166KataTests: SelfTest[] = [
  {
    id: "ARC-L1665",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return kode(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      for (const k of ["siklus.kartu.kesempatan_tersedia", "siklus.kartu.kesempatan_tersedia_tanpa_batas"]) {
        const [id, en] = PERSIS[k];
        c.expect(kata(k, "id") === id && kata(k, "en") === en, `${k} is «${kata(k, "id")}» / «${kata(k, "en")}», not Daisy's words`);
      }
      const hle = readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8");
      for (const k of SEMENTARA) c.expect(!hle.includes(`"${k}"`), `the provisional key ${k} is still in the copy table`);
      // the step
      const lessons = [{ lesson_id: "l1", furthest_position: 3, total_positions: 3 }];
      const state = { pre_status: "FINALIZED", pre_assignment: "pa", post_status: "FINALIZED", post_session: "s1", post_assignment: "aa", post_in_force: "s1" };
      const p = (siklus.posisi as unknown as (...a: unknown[]) => siklus.Posisi)(state, lessons, { ulang: true });
      c.expect(siklus.statusKey(p) === "siklus.di.penguasaan", `the «ulang» step's heading is ${siklus.statusKey(p)}, not siklus.di.penguasaan (Daisy: no new heading)`);
      c.expect(siklus.barisLangkah(p, true) === "siklus.kartu.kesempatan_tersedia", `the «ulang» step's line is ${siklus.barisLangkah(p, true)}, not kesempatan_tersedia`);
      // the sentence
      const fk = (siklus as unknown as Record<string, FnKalimat | undefined>).kalimatKesempatan;
      const f = salahKalimat(fk);
      c.expect(f.length === 0, `kalimatKesempatan: ${f.join("; ")}`);
      c.expect(salahKalimat((teks, k) => (k ? teks.batas.replace("{n}", String(k.n)).replace("{batas}", String(k.batas)) : null)).length > 0, "plant («dari null») passes the check");
      // the one source
      const lib = baca("src/lib/pengerjaan.ts");
      const fn = lib.slice(lib.indexOf("export async function ulangDalamBatas("), lib.indexOf("export async function ulangDalamBatas(") + 1600);
      const iMs = fn.indexOf('rpc("may_start_assessment"'), iOr = fn.indexOf('rpc("assessment_orientation"'), iBoleh = fn.indexOf("bolehUlangDalamBatas(");
      c.expect(iMs > 0 && /\.ok === true/.test(fn) && iBoleh > iMs, "ulangDalamBatas does not decide on may_start_assessment's own `ok` (L166-1, Sharon 08:08Z)");
      c.expect(iOr === -1 || iOr > iBoleh, "ulangDalamBatas still decides on whether the orientation answered (it answers a maintenance refusal too)");
      c.expect(/Promise<Kesempatan \| null>/.test(fn), "ulangDalamBatas does not hand back the attempt's numbers (Kesempatan) for Daisy's line");
      // the surfaces
      for (const fl of ["src/app/belajar/[tugas]/hasil/page.tsx", "src/app/belajar/[tugas]/lanjut/page.tsx", "src/components/siklus/HasilBersertifikasi.tsx", "src/app/belajar/[tugas]/page.tsx", "src/app/belajar/page.tsx"]) {
        const b = baca(fl);
        c.expect(/kalimatKesempatan\(/.test(b) || (fl.endsWith("HasilBersertifikasi.tsx") && /kalimatUlang/.test(b)), `${fl} does not draw the attempt line through kalimatKesempatan`);
        c.expect(fl.endsWith("HasilBersertifikasi.tsx") || /teksKesempatan\(s\)|"siklus\.kartu\.kesempatan_tersedia_tanpa_batas"/.test(b), `${fl} does not hand kalimatKesempatan the no-limit line too`);
      }
      const hasil = baca("src/app/belajar/[tugas]/hasil/page.tsx");
      c.expect((hasil.match(/data-ulang-dalam-batas=""/g) ?? []).length === 2 && (hasil.match(/data-kesempatan=""/g) ?? []).length === 2, "the result page's two offer blocks do not both carry the line ([data-kesempatan])");
      const semua = ["src/app/belajar/page.tsx", "src/app/belajar/[tugas]/page.tsx", "src/app/belajar/[tugas]/hasil/page.tsx", "src/app/belajar/[tugas]/lanjut/page.tsx", "src/app/belajar/[tugas]/penguasaan/page.tsx", "src/components/siklus/HasilBersertifikasi.tsx", "src/lib/siklus.ts", "src/lib/pengerjaan.ts"];
      for (const fl of semua) for (const k of SEMENTARA) c.expect(!baca(fl).includes(`"${k}"`), `${fl} still names ${k}`);
      return c.verdict("Daisy's kesempatan_tersedia word for word, the provisional keys gone; the step's heading is siklus.di.penguasaan; kalimatKesempatan fills {n} and {batas}, says the number only with no limit, and nothing without a number (plant caught); ulangDalamBatas decides on may_start's ok; every offer draws the line");
    },
  },
  {
    id: "ARC-L1666",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return kode(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      for (const [k, [id, en]] of Object.entries(PERSIS)) {
        if (k.startsWith("siklus.kartu.kesempatan_tersedia")) continue;
        c.expect(kata(k, "id") === id && kata(k, "en") === en, `${k} is «${kata(k, "id")}» / «${kata(k, "en")}», not Daisy's words`);
      }
      c.expect(ada("siklus.aksi.hasil"), "siklus.aksi.hasil has no copy");
      const komp = baca("src/components/siklus/SudahLulus.tsx");
      const f = salahSudahLulus(komp);
      c.expect(komp !== "" && f.length === 0, komp === "" ? "src/components/siklus/SudahLulus.tsx is missing" : `SudahLulus: ${f.join("; ")}`);
      c.expect(salahSudahLulus(komp.replace("</section>", `<Link className="pin-btn" href={\`/belajar/\${tugas}/penguasaan\`}>{s("siklus.aksi.penguasaan")}</Link></section>`)).length > 0, "plant (a «Mulai» in SudahLulus) passes the check");
      const peng = baca("src/app/belajar/[tugas]/penguasaan/page.tsx");
      c.expect(/engine\.mayStart\(db, state\.post_assignment\)/.test(peng) && /\.reason === "PASSED_IN_FORCE"\)\s*\{?\s*return[\s\S]{0,200}<SudahLulus /.test(peng),
        "/penguasaan does not ask may_start and draw SudahLulus on PASSED_IN_FORCE");
      c.expect(!/if \(state\.post_status === "FINALIZED" && !sekaliLagi && !ulang\) redirect\(/.test(peng), "/penguasaan still redirects a finished sitting before asking whether it is a pass in force");
      const aksi = baca("src/app/belajar/actions.ts");
      const mulai = aksi.slice(aksi.indexOf("export async function mulaiAsesmen("), aksi.indexOf("export async function mulaiAsesmen(") + 4000);
      // RESTATED, L2: the token is read through the one constant PESAN_LULUS of pemeliharaan-kontrak.ts (whose value is PASSED_IN_FORCE), against the closed message; old: a regex on the message text
      c.expect(/PESAN_LULUS[\s\S]{0,160}redirect\(kembali\)/.test(mulai) && /export const PESAN_LULUS = "PASSED_IN_FORCE"/.test(baca("src/lib/pemeliharaan-kontrak.ts")), "the start action does not send a PASSED_IN_FORCE refusal back to the page (a stale «Mulai» would show an error)");
      return c.verdict("Daisy's after-pass words word for word; /penguasaan draws SudahLulus on the database's PASSED_IN_FORCE with focus on its heading, the lessons first and the result second, and no start of any kind (plant caught); a stale «Mulai» lands on the same state");
    },
  },
  {
    id: "ARC-L1667",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const id = t("kesempatan.gugur_lulus" as HleEvent, "educator", { locale: "id" }), en = t("kesempatan.gugur_lulus" as HleEvent, "educator", { locale: "en" });
      c.expect(id === GUGUR[0] && en === GUGUR[1], `kesempatan.gugur_lulus is «${id}» / «${en}», not Daisy's words`);
      const kontrak = kode(readFileSync(join(repoRoot, "src/lib/pengerjaan-kontrak.ts"), "utf8"));
      c.expect(/lulus_berlaku\??: boolean( \| null)?;/.test(kontrak), "BarisPengerjaan does not carry daftar_pengerjaan's lulus_berlaku");
      const f = salahTindakan((b) => tindakanUntuk(b) as string[]);
      c.expect(f.length === 0, `tindakanUntuk: ${f.join("; ")}`);
      c.expect(salahTindakan((b) => { const h = b.batas_percobaan !== null && b.percobaan_terpakai >= b.batas_percobaan; return h && b.permintaan_status !== "PENDING" && !b.izin_belum_dipakai ? ["minta"] : []; }).length > 0,
        "plant (a tindakanUntuk that ignores lulus_berlaku) passes the check");
      const baca = (b: BarisPengerjaan) => metaBaris(b, { locale: "id", zona: "Asia/Jakarta", sekarang: new Date("2026-12-02T00:00:00Z") }).join(" | ");
      const gugur = baca(barisUji({ lulus_berlaku: true }));
      c.expect(gugur.includes(GUGUR[0]) && !/disetujui/.test(gugur), `a grant lapsed by a pass reads «${gugur}», not «${GUGUR[0]}» in place of «disetujui»`);
      for (const [apa, b] of [["a live grant", barisUji({ izin_belum_dipakai: true, lulus_berlaku: false })], ["a grant the shown sitting used, then passed", barisUji({ percobaan_diizinkan: true, lulus_berlaku: true })]] as const) {
        const m = baca(b);
        c.expect(/disetujui/.test(m) && !m.includes(GUGUR[0]), `${apa} reads «${m}», not «disetujui» as before`);
      }
      c.expect(!baca(barisUji({ lulus_berlaku: false })).includes(GUGUR[0]), "a used grant with no pass in force says it lapsed");
      c.expect(!baca(barisUji({ lulus_berlaku: null })).includes(GUGUR[0]), "a reader who may not view the result is told the grant lapsed by a pass (D322-1)");
      // Daisy 08:49Z (ARC-KATA 25c00209): the staff refusal for PASSED_IN_FORCE, word for word (replaced the provisional)
      const pif = [t("pengerjaan.galat.passed_in_force" as HleEvent, "staff", { locale: "id" }), t("pengerjaan.galat.passed_in_force" as HleEvent, "staff", { locale: "en" })];
      c.expect(pif[0] === "Murid ini sudah lulus Uji Penguasaan ini, jadi kesempatan tambahan tidak lagi dapat diminta atau disetujui."
        && pif[1] === "This student has passed this Mastery Check, so an extra attempt can no longer be requested or approved.", `pengerjaan.galat.passed_in_force is «${pif[0]}» / «${pif[1]}», not Daisy's words`);
      // Sharon round 3 (b): a request waiting when the pass landed lapsed; said in place of «diminta», to an examiner only
      const gd = t("kesempatan.gugur_lulus_diminta" as HleEvent, "educator", { locale: "id" }), gdEn = t("kesempatan.gugur_lulus_diminta" as HleEvent, "educator", { locale: "en" });
      c.expect(gd === GUGUR_DIMINTA[0] && gdEn === GUGUR_DIMINTA[1], `kesempatan.gugur_lulus_diminta is «${gd}» / «${gdEn}», not Daisy's words`);
      const diminta = t("atur.meta.diminta" as HleEvent, "educator", { locale: "id" });
      const tunggu = (lulus: boolean | null) => baca(barisUji({ permintaan_status: "PENDING", keputusan_pada: null, lulus_berlaku: lulus }));
      c.expect(tunggu(true).includes(GUGUR_DIMINTA[0]) && !tunggu(true).includes(diminta), `a request lapsed by a pass reads «${tunggu(true)}», not «${GUGUR_DIMINTA[0]}» in place of «${diminta}»`);
      for (const l of [false, null]) {
        c.expect(tunggu(l).includes(diminta) && !tunggu(l).includes(GUGUR_DIMINTA[0]), `a waiting request with lulus_berlaku ${l} reads «${tunggu(l)}», not «${diminta}» as before (D322-1: null is the neutral form)`);
      }
      return c.verdict("no «minta» after a pass at any count (plant caught); a grant lapsed by a pass reads Daisy's gugur_lulus in place of «disetujui»; a live or used grant reads as before");
    },
  },
  {
    id: "ARC-L1668",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const lees = (p: string) => readFileSync(join(repoRoot, p), "utf8");
      const m: ModKontrak = { dariGalat: kodePengerjaanDariGalat, dari: kodePengerjaanDari, kunci: kunciKodePengerjaan };
      const src: SumberTolak = {
        aksiAtur: lees("src/app/mengajar/pengerjaan-aksi.ts"), aksiPutus: lees("src/app/konfigurasi/kesempatan/actions.ts"),
        panel: lees("src/components/mengajar/AturPengerjaan.tsx"), antrean: lees("src/components/kesempatan/DaftarAntrean.tsx"),
        halamanSiapa: lees("src/app/mengajar/[kelas]/siapa/page.tsx"), halamanKonfigurasi: lees("src/app/konfigurasi/kesempatan/page.tsx"), halamanPimpinan: lees("src/app/pimpinan/page.tsx"),
      };
      const f = salahTolakLulus(m, src);
      c.expect(f.length === 0, `the PASSED_IN_FORCE refusal chain: ${f.join("; ")}`);
      // plants: each break is caught
      c.expect(salahTolakLulus({ ...m, dariGalat: () => "SITTING_FAILED" }, src).length > 0, "plant (PASSED_IN_FORCE read as the generic failure) passes the check");
      c.expect(salahTolakLulus(m, { ...src, antrean: src.antrean.replace("{kode && !urut.some((r) => r.id === untuk) ?", "{false ?") }).length > 0, "plant (the queue says nothing for a request no longer listed) passes the check");
      c.expect(salahTolakLulus(m, { ...src, panel: src.panel.replace('{kode && !(ada as string[]).includes(tindakan ?? "") ?', "{false ?") }).length > 0, "plant (the panel says nothing once «minta» is gone) passes the check");
      return c.verdict("a PASSED_IN_FORCE refusal of «minta» or of «Setujui»/«Tolak» reaches the screen as Daisy's sentence: read as its own code, carried through the redirect, drawn in the form or on the row and, for a request no longer listed or a «minta» no longer offered, in the line above (three plants caught)");
    },
  },
  {
    id: "ARC-L1669",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const lanjut = readFileSync(join(repoRoot, "src/app/belajar/[tugas]/lanjut/page.tsx"), "utf8");
      const f = salahKartuLanjut(lanjut);
      c.expect(f.length === 0, `/lanjut's verdict card: ${f.join("; ")}`);
      const lama = lanjut.replace("{!disetujui && !ulangBatas && (target", "{!disetujui && (target");
      c.expect(lama !== lanjut && salahKartuLanjut(lama).length > 0, "plant (the card guarded by !disetujui only, as before) passes the check");
      return c.verdict("«Apa berikutnya» draws no verdict card while a retake is on offer or granted, and keeps it otherwise (plant caught)");
    },
  },
];
