/**
 * AR-79 · AR-C row 4, «how this sitting ends» (ARC-KATA §6, §9; L-63, L-47, L-118, L-119, L-121).
 *
 *   ARC-C401  L-63, Sharon's ruling (a) on Q1 (04:29Z): the learner's own read of a sitting (pengerjaan_saya) says WHEN
 *             it ended, berakhir_pada = assessment_sessions.closure_at (written with closure_kind), so the result can
 *             say «diakhiri oleh guru Anda pada {waktu}»; never finalized_at (the scoring time). It is told how, NEVER
 *             why or who: the body names neither closure_by_person_id nor closure_reason (a planted body that does is
 *             caught). It still asks sesi_disisihkan_bagi_saya, and keeps its grant (authenticated only) and the
 *             ADR-0021 revoke from PUBLIC. Executed on the seeded learner's own sitting, rolled back.
 *   ARC-C402  §9 (Daisy, ARC-KATA «§9 settled for row 4», 1c53d5a3): format.sisa, time LEFT rounded DOWN («kurang dari 1
 *             menit» under a minute, never «0 menit»; menit under an hour; jam under 48 hours; hari after), format.durasi
 *             (a WAIT, DAISY-13) unchanged; the time-left family says {durasi} in her words, the amounts added stay in
 *             minutes.
 *   ARC-C403  L-63 with L-121: the same read carries the sitting's school's own zone, zona = institutions.zona_waktu of
 *             assessment_sessions.institution_id (WIB, WITA or WIT), so {waktu} is written on that school's clock and
 *             never a hard-coded WIB. Executed on the seeded learner's sitting with its school set to WITA, rolled back.
 *   ARC-C404  ARC-KATA §6: hasil.diakhiri_guru in Daisy's words; kalimatDiakhiriGuru says it only for a sitting the
 *             teacher ended and scored with a known end time («… pada 25 Nov 2026, 18.41 WITA. …» on the school's clock,
 *             WIB when no zone is known), never for a deadline, a not-counted ending or no end time; the result page
 *             reads pengerjaan_saya on the result in force and draws it under the decision in both branches.
 *   ARC-C405  L-119, Sharon's Q2.2 (04:42Z): the teacher's list (daftar_pengerjaan) says whether a sitting is TIMED,
 *             berbatas_waktu = authoritative_deadline is not null (set at open), never inferred on the page from tenggat
 *             (which an untimed sitting also has, from the schedule's close). One rolled-back A1 world: an untimed and a
 *             timed open sitting read false, true; the list still asks sesi_disisihkan_bagi_saya; its grants stay
 *             authenticated and service_role, none to anon or PUBLIC.
 *   ARC-C406  L-119, ARC-KATA §9: «Tambah waktu» is not an act on an untimed open sitting (tindakanUntuk keys on
 *             berbatas_waktu, not tenggat); in its place the panel says atur.tanpa_batas in Daisy's words; where it is
 *             offered it is the normal button style, never the danger one (KonfirmasiBahaya nada="biasa").
 *   ARC-C407  L-118 and ARC-KATA §6, Sharon's Q2.1 (04:42Z): the start page says when the schedule closes, «Ditutup pukul
 *             {jam} {zona} (Sisa {durasi})», on the school's clock, only while now < closes_at (from the authorised
 *             orientation read, never a direct table select); after a not-counted ending it says the existing
 *             sync.diakhiri_guru_tidak_dihitung and then siklus.kartu.mulai_lagi, the latter only while the schedule is
 *             still open; both decided on the server.
 *   ARC-C408  L-47, ARC-KATA §9: in the sitting, a sitting with a deadline (pengerjaan_saya's tenggat: timed, or the
 *             schedule's close) shows pengerjaan.sisa_jadwal «Sisa waktu {durasi}» (format.sisa, rounded down) in place of
 *             the elapsed clock; one quiet notice pengerjaan.sisa_lima at 5 minutes, once, never on a held sitting (the
 *             close skips a held sitting, Sharon C9, so its second sentence would be false there) and never once ended.
 *   ARC-C409  L-121 (one Uji Cepat showed two times in two formats, «03:16» raw against «03.20 WIB»): every teacher
 *             surface that names a running assessment from ajar.berjalan names it through judulAsesmen, so an Uji Cepat
 *             reads «Uji Cepat · 25 Nov 2026, 18.41 WITA» from its opening on the school's clock, never the database's
 *             stamped title «Uji Cepat — 2026-11-25 10:16» (another timestamp, in another format). Swept: the Mengajar home,
 *             the class page and the sittings page (its eyebrow and the Atur panel's instrument name).
 *   ARC-C410  Daisy «Row 4 screens judged» (fad449d8): R4-A the 5-minute notice sits directly under «Sisa waktu», on its
 *             own line, role="status"; R4-B a held sitting accepts no answer, hand-in or pause (PR170 SITTING_FROZEN,
 *             pengerjaan_gerbang 20270121220000:139, Sharon 07:14Z), so the held player is not answerable: every control and the keyboard are locked when
 *             ended or held and «Kembali ke Belajar» is the way out; the held slot says the whole
 *             siklus.kartu.ditahan, then «Kembali ke Belajar» (Daisy, «Row 4 answers» 651663c9); R4-D (b): the §3 order
 *             stands (D2R-H08 unchanged) and the retake line is its own block, at body size, with the result's block gap
 *             (--space-7) before and after.
 */
import { Checks, type SelfTest } from "./lib";
import { format, telling, t, type HleEvent } from "../src/lib/hle";
import { readFileSync } from "node:fs";
import * as kontrak from "../src/lib/pengerjaan-kontrak";
import { G, akhiri, jalankan, langkah, mulai, murid, paksa } from "./a1.test";
import { lit, psql } from "./bob26.test";

const SISWA = "peraga-siswa@evaluasi.pintar.test";

/** The rule the body must keep: how, never why or who. */
export function bocorAlasan(prosrc: string): string[] {
  return ["closure_by_person_id", "closure_reason"].filter((k) => new RegExp(`\\b${k}\\b`).test(prosrc));
}

export const arcC4Tests: SelfTest[] = [
  {
    id: "ARC-C401",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      let keluar = "";
      try {
        keluar = psql(`begin;
create temp table t_s on commit drop as select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST';
grant select on t_s to authenticated;
set local session_replication_role = replica;
update public.assessment_sessions set closure_kind = 'TEACHER_SCORED', closure_at = timestamptz '2026-11-25 10:41:00+00',
  closure_deadline = null, closure_by_person_id = person_id, closure_reason = 'ARC-C401 diakhiri guru (uji)' where id = (select id from t_s);
set local session_replication_role = origin;
select selftest.as_user(${lit(SISWA)});
create temp table t_j on commit drop as select public.pengerjaan_saya((select id from t_s)) as j;
reset role;
select 'baca|' || coalesce((select j ->> 'penutupan' from t_j), 'NULL') || '|' || coalesce((select j ->> 'berakhir_pada' from t_j), 'NULL') || '|'
  || ((select (j ->> 'berakhir_pada')::timestamptz from t_j) = timestamptz '2026-11-25 10:41:00+00')::text
  || '|' || (select (j ? 'closure_reason' or j ? 'closure_by_person_id' or j::text ~ 'ARC-C401 diakhiri') from t_j)::text;
rollback;`);
      } catch (e) { keluar = `error: ${(e as Error).message.slice(0, 300)}`; }
      const baris = keluar.split("\n").find((b) => b.startsWith("baca|"))?.slice(5) ?? keluar.slice(0, 300);
      const [penutupan, berakhir, sama, bocor] = baris.split("|");
      c.expect(penutupan === "TEACHER_SCORED", `pengerjaan_saya does not say the teacher ended it: «${baris}»`);
      c.expect(sama === "true", `pengerjaan_saya's berakhir_pada is «${berakhir}», not the sitting's closure_at (2026-11-25 10:41:00+00)`);
      c.expect(bocor === "false", `pengerjaan_saya tells the learner who or why: «${baris}»`);

      const src = psql(`select prosrc from pg_proc where oid = 'public.pengerjaan_saya(uuid)'::regprocedure`);
      c.expect(bocorAlasan(src).length === 0, `pengerjaan_saya's body names ${bocorAlasan(src).join(", ")} (how, never why or who)`);
      // the plant: a body that reads the reason is caught
      c.expect(bocorAlasan(src.replace("'berakhir_pada', s.closure_at", "'berakhir_pada', s.closure_at, 'alasan', s.closure_reason")).includes("closure_reason")
        && bocorAlasan("x || s.closure_by_person_id").includes("closure_by_person_id"), "planted: a body naming closure_reason or closure_by_person_id is not caught");
      c.expect(/sesi_disisihkan_bagi_saya\(s\.id\)/.test(src), "pengerjaan_saya no longer asks sesi_disisihkan_bagi_saya (L-134)");
      const hak = psql(`select has_function_privilege('authenticated', 'public.pengerjaan_saya(uuid)', 'execute')::text || '|'
        || has_function_privilege('anon', 'public.pengerjaan_saya(uuid)', 'execute')::text || '|'
        || exists (select 1 from aclexplode((select proacl from pg_proc where oid = 'public.pengerjaan_saya(uuid)'::regprocedure)) x where x.grantee = 0)::text`);
      c.expect(hak === "true|false|false", `pengerjaan_saya's grants are not authenticated only (authenticated|anon|PUBLIC: ${hak})`);
      return c.verdict(`pengerjaan_saya on the learner's own teacher-ended sitting, rolled back: ${baris}; the body names no reason or person (plant caught); grants ${hak}`);
    },
  },
  {
    id: "ARC-C402",
    run: async () => {
      const c = new Checks();
      const f = (format as unknown as { sisa?: (detik: number, locale?: "id" | "en") => string }).sisa;
      if (c.expect(typeof f === "function", "format.sisa (time left, rounded down) is missing") && f) {
        const kasus: Array<[number, "id" | "en", string]> = [
          [59, "id", "kurang dari 1 menit"], [59, "en", "less than 1 min"], [0, "id", "kurang dari 1 menit"],
          [60, "id", "1 menit"], [125, "en", "2 min"], [3599, "id", "59 menit"],
          [3600, "id", "1 jam"], [47 * 3600 + 59 * 60, "id", "47 jam"], [47 * 3600 + 59 * 60, "en", "47 h"],
          [48 * 3600, "id", "2 hari"], [48 * 3600, "en", "2 days"], [259191 * 60, "id", "179 hari"], [259191 * 60, "en", "179 days"],
        ];
        for (const [d, l, mau] of kasus) {
          let dapat = ""; try { dapat = f(d, l); } catch (e) { dapat = `threw ${(e as Error).message}`; }
          c.expect(dapat === mau, `format.sisa(${d}, ${l}) = «${dapat}» (expected «${mau}»)`);
        }
      }
      // the wait helper is unchanged (DAISY-13: rounded up, spelled out)
      c.expect(format.durasi(61, "en") === "2 minutes" && format.durasi(30, "id") === "30 detik", `format.durasi changed: «${format.durasi(61, "en")}», «${format.durasi(30, "id")}»`);
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      for (const [k, id, en] of [
        ["atur.meta.sisa", "sisa {durasi}", "{durasi} left"],
        ["atur.meta.ditahan", "Ditahan · sisa {durasi}", "On hold · {durasi} left"],
        ["sync.lanjut_sisa", "Lanjutkan · sisa {durasi}", "Continue · {durasi} left"],
        ["pengerjaan.dilepas_henti", "Asesmen ini ditahan selama penghentian. Sisa waktu Anda: {durasi}.", "This assessment was held during the stop. Your time left: {durasi}."],
        ["atur.lanjut.arti", "Murid melanjutkan dengan sisa waktu yang tersimpan, {durasi}. Waktu tidak ditambah.", "The student continues with the preserved time, {durasi}. No time is added."],
        ["atur.waktu.menit", "{n} menit", "{n} minutes"],
        ["sync.waktu_ditambah", "Waktu Anda ditambah {n} menit.", "You were given {n} more minutes."],
      ] as const) {
        const w = kata(k);
        c.expect(w.default === id && w.en === en, `${k} reads «${w.default}» / «${w.en}»; Daisy's: «${id}» / «${en}»`);
      }
      return c.verdict("format.sisa rounds time left down in menit, jam and hari (never «0 menit»); format.durasi unchanged; the time-left family says {durasi}, the amounts added stay in minutes");
    },
  },
  {
    id: "ARC-C403",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      let keluar = "";
      try {
        keluar = psql(`begin;
create temp table t_s on commit drop as select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST' limit 1;
grant select on t_s to authenticated;
update public.institutions set zona_waktu = 'Asia/Makassar' where id = (select institution_id from t_s);
select selftest.as_user(${lit(SISWA)});
create temp table t_j on commit drop as select public.pengerjaan_saya((select id from t_s)) as j;
reset role;
select 'baca|' || coalesce((select j ->> 'zona' from t_j), 'NULL');
rollback;`);
      } catch (e) { keluar = `error: ${(e as Error).message.slice(0, 300)}`; }
      const zona = keluar.split("\n").find((b) => b.startsWith("baca|"))?.slice(5) ?? keluar.slice(0, 300);
      c.expect(zona === "Asia/Makassar", `pengerjaan_saya's zona is «${zona}», not the sitting's school's zone (Asia/Makassar)`);
      return c.verdict(`pengerjaan_saya on the learner's sitting with its school on WITA, rolled back: zona ${zona}`);
    },
  },
  {
    id: "ARC-C404",
    run: async () => {
      const c = new Checks();
      const w = (telling("hasil.diakhiri_guru" as HleEvent) ?? {}) as Record<string, string | undefined>;
      c.expect(w.default === "{instrumen} ini diakhiri oleh guru Anda pada {waktu}. Jawaban yang sudah tersimpan dinilai."
        && w.en === "Your teacher ended this {instrumen} on {waktu}. The answers already saved were scored.",
        `hasil.diakhiri_guru reads «${w.default}» / «${w.en}»; Daisy's §6 words differ`);
      const f = (kontrak as unknown as { kalimatDiakhiriGuru?: (k: unknown, mode: string, locale: "id" | "en") => string | null }).kalimatDiakhiriGuru;
      if (c.expect(typeof f === "function", "kalimatDiakhiriGuru (the result's «ended by your teacher» line) is missing") && f) {
        const k = { status: "FINALIZED", penutupan: "TEACHER_SCORED", berakhir_pada: "2026-11-25T10:41:00+00:00", zona: "Asia/Makassar" };
        const kasus: Array<[string, unknown, "id" | "en", string | null]> = [
          ["WITA", k, "id", "Uji Penguasaan ini diakhiri oleh guru Anda pada 25 Nov 2026, 18.41 WITA. Jawaban yang sudah tersimpan dinilai."],
          ["WITA en", k, "en", "Your teacher ended this Mastery Check on 25 Nov 2026, 18.41 WITA. The answers already saved were scored."],
          ["no zone: WIB", { ...k, zona: null }, "id", "Uji Penguasaan ini diakhiri oleh guru Anda pada 25 Nov 2026, 17.41 WIB. Jawaban yang sudah tersimpan dinilai."],
          ["deadline", { ...k, penutupan: "DEADLINE" }, "id", null],
          ["not counted", { ...k, penutupan: "TEACHER_NOT_COUNTED" }, "id", null],
          ["no end time", { ...k, berakhir_pada: null }, "id", null],
          ["no read", null, "id", null],
        ];
        for (const [nama, masuk, l, mau] of kasus) {
          let dapat: string | null = ""; try { dapat = f(masuk, "POST_TEST", l); } catch (e) { dapat = `threw ${(e as Error).message}`; }
          c.expect(dapat === mau, `${nama}: «${dapat}» (expected «${mau}»)`);
        }
      }
      const hal = readFileSync("src/app/belajar/[tugas]/hasil/page.tsx", "utf8");
      const kartu = readFileSync("src/components/siklus/HasilBersertifikasi.tsx", "utf8");
      c.expect(/pengerjaanSaya\(state\.post_in_force\)/.test(hal), "the result page does not read pengerjaan_saya on the result in force");
      c.expect(/kalimatDiakhiriGuru\(/.test(hal), "the result page does not build the «ended by your teacher» line");
      c.expect((hal.match(/data-diakhiri-guru/g) ?? []).length >= 1 && /diakhiriGuru=\{/.test(hal) && /data-diakhiri-guru/.test(kartu),
        "the line is not drawn under the decision in both branches (the page and HasilBersertifikasi)");
      void t;
      return c.verdict("hasil.diakhiri_guru in Daisy's words; said only for a teacher-ended, scored sitting with an end time, on the school's clock (WIB with none); drawn under the decision in both branches of the result page");
    },
  },
  {
    id: "ARC-C405",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const daftar = `public.daftar_pengerjaan(${G("kelas")}, ${G("aa_pre")})`;
      const m = jalankan(c, repoRoot, [
        murid("m_bebas"), murid("m_batas"),
        mulai("m_bebas", "aa_pre", 1), mulai("m_batas", "aa_pre", 1),
        paksa(`update public.assessment_sessions set authoritative_deadline = null where id = ${G("s_m_bebas")}`),
        paksa(`update public.assessment_sessions set authoritative_deadline = now() + interval '30 minutes' where id = ${G("s_m_batas")}`),
        langkah("berbatas", "guru_a", `select string_agg(coalesce((to_jsonb(d) ->> 'berbatas_waktu'), 'NULL') || ':' || d.keadaan, ',' order by x.ord)
           from unnest(array[${G("p_m_bebas")}, ${G("p_m_batas")}]) with ordinality x(pid, ord) join ${daftar} d on d.person_id = x.pid`),
      ]);
      if (m) c.expect(m.berbatas === "ok:false:OPEN,true:OPEN", `daftar_pengerjaan's berbatas_waktu for an untimed and a timed open sitting: ${m.berbatas} (expected ok:false:OPEN,true:OPEN)`);
      const src = psql(`select prosrc from pg_proc where oid = 'public.daftar_pengerjaan(uuid, uuid)'::regprocedure`);
      c.expect(/sesi_disisihkan_bagi_saya\(s\.id\)/.test(src), "daftar_pengerjaan no longer asks sesi_disisihkan_bagi_saya (L-134)");
      const hak = psql(`select has_function_privilege('authenticated', 'public.daftar_pengerjaan(uuid, uuid)', 'execute')::text || '|'
        || has_function_privilege('service_role', 'public.daftar_pengerjaan(uuid, uuid)', 'execute')::text || '|'
        || has_function_privilege('anon', 'public.daftar_pengerjaan(uuid, uuid)', 'execute')::text || '|'
        || exists (select 1 from aclexplode((select proacl from pg_proc where oid = 'public.daftar_pengerjaan(uuid, uuid)'::regprocedure)) x where x.grantee = 0)::text`);
      c.expect(hak === "true|false|false|false", `daftar_pengerjaan's grants (authenticated|service_role|anon|PUBLIC): ${hak} (expected true|false|false|false: authenticated alone, 20270130100000)`);
      return c.verdict(`daftar_pengerjaan over a rolled-back A1 world: untimed and timed open sittings read ${m?.berbatas}; asks the L-134 helper; grants ${hak}`);
    },
  },
  {
    id: "ARC-C406",
    run: async () => {
      const c = new Checks();
      const dasar = { sesi_id: "s", keadaan: "OPEN", tenggat: "2026-12-01T10:00:00Z", diperpanjang: 0, murid_aktif: true, percobaan_terpakai: 1,
        batas_percobaan: 2, permintaan_status: null, izin_belum_dipakai: false, mode_asesmen: "PRE_TEST", izin_berlaku_sampai: null };
      const tu = kontrak.tindakanUntuk as unknown as (b: Record<string, unknown>) => string[];
      c.expect(!tu({ ...dasar, berbatas_waktu: false }).includes("waktu"), `an untimed open sitting (a tenggat from the schedule's close) is offered «Tambah waktu»: ${tu({ ...dasar, berbatas_waktu: false }).join(",")}`);
      c.expect(tu({ ...dasar, berbatas_waktu: true }).includes("waktu"), `a timed open sitting is not offered «Tambah waktu»: ${tu({ ...dasar, berbatas_waktu: true }).join(",")}`);
      c.expect(!tu({ ...dasar, berbatas_waktu: true, diperpanjang: 3 }).includes("waktu"), "a timed sitting extended three times is still offered «Tambah waktu»");
      const w = (telling("atur.tanpa_batas" as HleEvent) ?? {}) as Record<string, string | undefined>;
      c.expect(w.default === "Tanpa batas waktu · jadwal ditutup {tanggal}" && w.en === "No time limit · the schedule closes {tanggal}",
        `atur.tanpa_batas reads «${w.default}» / «${w.en}»; Daisy's §9 words differ`);
      const panel = readFileSync("src/components/mengajar/AturPengerjaan.tsx", "utf8");
      const konf = readFileSync("src/components/KonfirmasiBahaya.tsx", "utf8");
      // never «jadwal ditutup » with nothing after it: the line needs a close to name
      c.expect(/berbatas_waktu === false && baris\.tenggat \?/.test(panel), "atur.tanpa_batas is drawn with no close to name ({tanggal} empty)");
      c.expect(/data-atur-tanpa-batas/.test(panel) && /atur\.tanpa_batas/.test(panel) && /berbatas_waktu === false/.test(panel),
        "the panel does not say atur.tanpa_batas on an untimed open sitting");
      const waktu = panel.slice(panel.indexOf('data-atur-tindakan="waktu"'), panel.indexOf('data-atur-tindakan="akhiri"'));
      c.expect(/<KonfirmasiBahaya[^>]*nada="biasa"/.test(waktu), "«Tambah waktu» is drawn in the danger style (KonfirmasiBahaya without nada=\"biasa\")");
      c.expect(/nada\?: "biasa"/.test(konf) && /nada === "biasa" \? "pin-btn pin-primary" : "pin-btn pin-bahaya"/.test(konf),
        "KonfirmasiBahaya has no normal-style variant");
      // Daisy answer 4: the zone stays on the time-only form, «jadwal ditutup 17.41 WIB», never a bare «17.41»
      const { waktuSekolah } = await import("../src/lib/pengerjaan-tampil");
      const hariIni = waktuSekolah("2026-11-25T10:41:00Z", "Asia/Jakarta", "id", new Date("2026-11-25T08:00:00Z"));
      const lain = waktuSekolah("2026-11-27T10:41:00Z", "Asia/Makassar", "id", new Date("2026-11-25T08:00:00Z"));
      c.expect(hariIni === "17.41 WIB" && /18\.41 WITA$/.test(lain), `{tanggal} in atur.tanpa_batas: today «${hariIni}», another day «${lain}» (the zone on both)`);
      return c.verdict("«Tambah waktu» keys on berbatas_waktu (absent untimed, offered timed, not after three); atur.tanpa_batas in Daisy's words in its place; the normal button style where it is offered");
    },
  },
  {
    id: "ARC-C407",
    run: async () => {
      const c = new Checks();
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      for (const [k, id, en] of [
        // Daisy R4-C (fad449d8): the card says the close once, with its hour; the time left is its quiet second line
        ["siklus.ditutup_sisa", "Sisa {durasi}", "{durasi} left"],
        ["siklus.kartu.mulai_lagi", "Anda dapat memulai lagi selama jadwalnya masih terbuka.", "You can start again while the schedule is still open."],
      ] as const) {
        const w = kata(k);
        c.expect(w.default === id && w.en === en, `${k} reads «${w.default}» / «${w.en}»; Daisy's: «${id}» / «${en}»`);
      }
      const kk = kontrak as unknown as {
        kalimatDitutupSisa?: (closes: string | null, locale: "id" | "en", kini: number) => string | null;
        masihTerbuka?: (closes: string | null, kini: number) => boolean;
      };
      const kini = Date.parse("2026-11-25T08:00:00Z");
      c.expect(telling("siklus.ditutup_pukul" as HleEvent) === undefined, "siklus.ditutup_pukul is still in the copy table (retired by R4-C)");
      if (c.expect(typeof kk.kalimatDitutupSisa === "function", "kalimatDitutupSisa (the card's quiet second line) is missing") && kk.kalimatDitutupSisa) {
        const f = kk.kalimatDitutupSisa;
        const kasus: Array<[string, string | null, "id" | "en", string | null]> = [
          ["hours", "2026-11-25T10:41:00Z", "id", "Sisa 2 jam"], ["en", "2026-11-25T10:41:00Z", "en", "2 h left"],
          ["days", "2026-11-28T10:00:00Z", "id", "Sisa 3 hari"], ["already closed", "2026-11-25T07:59:00Z", "id", null], ["no close", null, "id", null],
        ];
        for (const [nama, closes, l, mau] of kasus) {
          let dapat: string | null = ""; try { dapat = f(closes, l, kini); } catch (e) { dapat = `threw ${(e as Error).message}`; }
          c.expect(dapat === mau, `${nama}: «${dapat}» (expected «${mau}»)`);
        }
      }
      if (c.expect(typeof kk.masihTerbuka === "function", "masihTerbuka (now < closes_at) is missing") && kk.masihTerbuka) {
        c.expect(kk.masihTerbuka("2026-11-25T08:00:01Z", kini) && !kk.masihTerbuka("2026-11-25T08:00:00Z", kini) && !kk.masihTerbuka(null, kini),
          "masihTerbuka is not now < closes_at (open a second before, closed at the instant, false with no close)");
      }
      const per = readFileSync("src/app/belajar/_components/PermukaanAsesmen.tsx", "utf8");
      const ori = readFileSync("src/components/siklus/OrientasiAsesmen.tsx", "utf8");
      c.expect(/tidakDihitung=\{tidakDihitung\}/.test(per), "the start page does not tell the orientation the last sitting was not counted");
      c.expect(!/from\(["']assessment_assignments["']\)/.test(per) && !/from\(["']assessment_assignments["']\)/.test(ori), "the start page reads assessment_assignments directly (Sharon: never)");
      c.expect(!/data-ditutup-pukul|kalimatDitutupPukul/.test(ori), "the start page still says «Ditutup» twice (the separate closing line, R4-C)");
      c.expect(/tanggal\(orientasi\.closes_at, "hariJam", locale, zona\)/.test(ori) && /data-ditutup-sisa/.test(ori) && /kalimatDitutupSisa\(orientasi\.closes_at/.test(ori),
        "the card's DITUTUP is not «Selasa, 1 Des 2026, 15.30 WIB» with the quiet «Sisa {durasi}» under it (R4-C)");
      c.expect(/data-tidak-dihitung/.test(ori) && /sync\.diakhiri_guru_tidak_dihitung/.test(ori)
        && /masihTerbuka\(orientasi\.closes_at/.test(ori) && /data-mulai-lagi/.test(ori) && /siklus\.kartu\.mulai_lagi/.test(ori),
        "after a not-counted ending the orientation does not say sync.diakhiri_guru_tidak_dihitung and then siklus.kartu.mulai_lagi while still open");
      return c.verdict("siklus.ditutup_sisa and siklus.kartu.mulai_lagi in Daisy's words, siklus.ditutup_pukul retired; the card's DITUTUP with its hour and the quiet time left only while open; masihTerbuka is now < closes_at; the not-counted notice then «mulai lagi» while open, from the orientation read");
    },
  },
  {
    id: "ARC-C408",
    run: async () => {
      const c = new Checks();
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      for (const [k, id, en] of [
        ["pengerjaan.sisa_jadwal", "Sisa waktu {durasi}", "Time left: {durasi}"],
        ["pengerjaan.sisa_lima", "Waktu tinggal kurang dari 5 menit. Jawaban yang sudah tersimpan tetap dinilai.", "Less than 5 minutes left. Answers already saved are still scored."],
      ] as const) {
        const w = kata(k);
        c.expect(w.default === id && w.en === en, `${k} reads «${w.default}» / «${w.en}»; Daisy's: «${id}» / «${en}»`);
      }
      const kk = kontrak as unknown as {
        kalimatSisaJadwal?: (tenggat: string | null | undefined, kini: number, locale: "id" | "en") => string | null;
        perluSisaLima?: (k: { tenggat?: string | null; ditahan?: boolean } | null, kini: number, sudah: boolean) => boolean;
      };
      const kini = Date.parse("2026-11-25T08:00:00Z");
      if (c.expect(typeof kk.kalimatSisaJadwal === "function", "kalimatSisaJadwal (the sitting's time left) is missing") && kk.kalimatSisaJadwal) {
        const f = kk.kalimatSisaJadwal;
        for (const [nama, t0, l, mau] of [
          ["12 min", "2026-11-25T08:12:59Z", "id", "Sisa waktu 12 menit"],
          ["en", "2026-11-25T08:12:59Z", "en", "Time left: 12 min"],
          ["under a minute", "2026-11-25T08:00:30Z", "id", "Sisa waktu kurang dari 1 menit"],
          ["days", "2026-11-28T09:00:00Z", "id", "Sisa waktu 3 hari"],
          ["no deadline", null, "id", null],
        ] as Array<[string, string | null, "id" | "en", string | null]>) {
          let dapat: string | null = ""; try { dapat = f(t0, kini, l); } catch (e) { dapat = `threw ${(e as Error).message}`; }
          c.expect(dapat === mau, `kalimatSisaJadwal ${nama}: «${dapat}» (expected «${mau}»)`);
        }
      }
      if (c.expect(typeof kk.perluSisaLima === "function", "perluSisaLima (the one 5-minute notice) is missing") && kk.perluSisaLima) {
        const f = kk.perluSisaLima;
        const at = (detik: number) => new Date(kini + detik * 1000).toISOString();
        c.expect(f({ tenggat: at(299), ditahan: false }, kini, false), "no notice with 4 min 59 s left");
        c.expect(f({ tenggat: at(300), ditahan: false }, kini, false), "no notice with exactly 5 min left");
        c.expect(!f({ tenggat: at(301), ditahan: false }, kini, false), "a notice with more than 5 min left");
        c.expect(!f({ tenggat: at(120), ditahan: true }, kini, false), "a notice on a HELD sitting (Sharon C9: the close skips it, so «tetap dinilai» would be false)");
        c.expect(!f({ tenggat: at(120), ditahan: false }, kini, true), "the notice is said twice");
        c.expect(!f({ tenggat: at(0), ditahan: false }, kini, false) && !f({ tenggat: at(-30), ditahan: false }, kini, false), "a notice once the deadline has passed");
        c.expect(!f({ tenggat: null, ditahan: false }, kini, false) && !f(null, kini, false), "a notice with no deadline or no read");
      }
      const pemain = readFileSync("src/app/belajar/_components/ItemPlayer.tsx", "utf8");
      c.expect(/pengerjaan\.sisa_jadwal|kalimatSisaJadwal\(/.test(pemain) && /data-sisa-jadwal/.test(pemain), "the player does not show the time left in place of the elapsed clock");
      c.expect(/perluSisaLima\(/.test(pemain) && /data-sisa-lima/.test(pemain) && /pengerjaan\.sisa_lima/.test(pemain), "the player does not say the 5-minute notice through perluSisaLima");
      const lima = pemain.slice(pemain.indexOf("data-sisa-lima") - 200, pemain.indexOf("data-sisa-lima") + 200);
      c.expect(/role="status"/.test(lima), "the 5-minute notice is not a quiet status line");
      // Daisy «Row 4 words judged» (a533ba7a) answer 3: on a held sitting the clock shows the held state, never a count
      c.expect(/data-sisa-ditahan/.test(pemain) && /siklus\.kartu\.ditahan/.test(pemain) && /jamSesi\?\.ditahan \?/.test(pemain),
        "a held sitting's clock is not the held state");
      // and the time left is the server's own deadline (pengerjaan_saya's tenggat: at the start the earlier of the two, the
      // schedule's close; a teacher's extension moves it later and the sitting then ends later), never a client minimum
      c.expect(/kalimatSisaJadwal\(jamSesi\.tenggat,/.test(pemain), "the time left is not drawn from the server's deadline");
      return c.verdict("pengerjaan.sisa_jadwal and pengerjaan.sisa_lima in Daisy's words; time left rounded down in place of the elapsed clock; the 5-minute notice once, at ≤ 5 min, never held, never past, never twice");
    },
  },
  {
    id: "ARC-C409",
    run: async () => {
      const c = new Checks();
      const { judulAsesmen } = await import("../src/lib/judul-asesmen");
      const cepat = { judul: "Uji Cepat — 2026-11-25 10:16", mode: "QUICK", dibuka: "2026-11-25T10:41:00Z" };
      c.expect(judulAsesmen(cepat, "id", "Asia/Makassar") === "Uji Cepat · 25 Nov 2026, 18.41 WITA",
        `judulAsesmen on WITA: «${judulAsesmen(cepat, "id", "Asia/Makassar")}»`);
      c.expect(judulAsesmen({ ...cepat, mode: "POST_TEST", judul: "Uji Penguasaan" }, "id", null) === "Uji Penguasaan", "judulAsesmen changes a packaged title");
      const berkas = ["src/app/mengajar/page.tsx", "src/app/mengajar/[kelas]/page.tsx", "src/app/mengajar/[kelas]/siapa/page.tsx"];
      for (const f of berkas) {
        const src = readFileSync(f, "utf8");
        const mentah = [...src.matchAll(/(?:\{|\$\{|: )(b|ini)\.judul\b(?!Asesmen)/g)].map((m) => m[0]);
        c.expect(mentah.length === 0, `${f} names a running assessment by its stamped title: ${mentah.join(", ")}`);
        c.expect(/judulAsesmen\(/.test(src), `${f} does not name its running assessments through judulAsesmen`);
      }
      return c.verdict("judulAsesmen gives one label from the opening on the school's clock; the Mengajar home, the class page and the sittings page name every running assessment through it, never the stamped title");
    },
  },
  {
    id: "ARC-C410",
    run: async () => {
      const c = new Checks();
      const pemain = readFileSync("src/app/belajar/_components/ItemPlayer.tsx", "utf8");
      const jadwal = pemain.indexOf("data-sisa-jadwal"), lima = pemain.indexOf("data-sisa-lima"), krom = pemain.indexOf('className="pin-sbchrome"');
      c.expect(jadwal > 0 && lima > jadwal && lima < krom, "R4-A: the 5-minute notice is not directly under «Sisa waktu» in the player bar");
      const potong = pemain.slice(lima - 160, lima + 60);
      c.expect(/role="status"/.test(potong) && /<p\b/.test(potong), "R4-A: the 5-minute notice is not its own quiet status line");
      // the lock keeps PEMAIN-K01's ended form (disabled={diakhiri …}, the ended keyboard guard) and adds the held one
      c.expect(/const ditahan = jamSesi\?\.ditahan === true;/.test(pemain), "R4-B: the player does not know the sitting is held");
      const tombol = [...pemain.matchAll(/<button\b([^<]*)/g)].map((x) => x[1]);
      const terbuka = tombol.filter((x) => !/disabled=\{diakhiri \|\| ditahan\b/.test(x));
      c.expect(tombol.length >= 12 && terbuka.length === 0, `R4-B: ${terbuka.length} of the player's ${tombol.length} buttons stay usable on a held sitting (a held sitting would look answerable)`);
      const kunci = /const onKey = \(e: KeyboardEvent\) => \{([\s\S]*?)\n {4}\};/.exec(pemain)?.[1] ?? "";
      c.expect(/if \(ditahan\) return;/.test(kunci), "R4-B: the keyboard shortcuts still answer on a held sitting");
      c.expect(/data-ditahan-kembali/.test(pemain) && /tolak\.kembali/.test(pemain), "R4-B: the held player offers no way back to Belajar");
      c.expect(/data-ditahan-kembali/.test(pemain) && /\{kata\("siklus\.kartu\.ditahan"\)\}\s*<Link[^>]*data-ditahan-kembali/.test(pemain)
        && t("siklus.kartu.ditahan", "learner") === "Asesmen ini ditahan. Guru Anda akan memutuskan kelanjutannya.",
        "R4-B: the held slot does not say the whole siklus.kartu.ditahan before «Kembali ke Belajar» (Daisy 651663c9)");
      // R4-F (Daisy 0fd0a02e): a locked player asks for nothing it will not allow: no «Pilih satu jawaban dulu.» when ended or held
      // RESTATED (Sharon C-R3-G1, 10:46Z): nor past the deadline; the ended and held conditions are still required
      // RESTATED (L-165): the hint may be chosen by item type; every condition above is still required
      c.expect(/\{formal && !chosen && !committed && !diakhiri && !ditahan && !lewat \? (?:\(banyak \? <AlasanNonaktif id="jawab-alasan">\{kata\("pengerjaan\.pilih_dulu_banyak"\)\}<\/AlasanNonaktif> : )?<AlasanNonaktif id="jawab-alasan">\{kata\("alasan\.nonaktif\.jawab"\)\}/.test(pemain),
        "R4-F: «Pilih satu jawaban dulu.» is drawn under the disabled buttons of an ended or held player");
      // R4-D (b): the §3 order stands (D2R-H08 pins it); the retake line is its own block with the result's block gap
      const kartu = readFileSync("src/components/siklus/HasilBersertifikasi.tsx", "utf8");
      const blok = /<section className="pin-sec pin-ulang-blok" data-ulang="">([\s\S]*?)<\/section>/.exec(kartu)?.[1] ?? "";
      c.expect(/data-ulang-boleh/.test(blok) && /data-ulang-disetujui/.test(blok) && !/pin-meta/.test(blok),
        "R4-D: the retake line (either form) is not its own block at body size");
      const css = readFileSync("src/app/experience.css", "utf8");
      c.expect(/\.pin-sec \{ margin-top: var\(--space-7\); \}/.test(css) && /\.pin-sec\.pin-ulang-blok \{ margin-bottom: var\(--space-7\); \}/.test(css),
        "R4-D: the retake block has not the result's block gap (--space-7) before and after");
      return c.verdict("the 5-minute notice under «Sisa waktu»; one lock for an ended or held sitting, the whole «Asesmen ini ditahan…» and «Kembali ke Belajar»; the retake its own block with the result's gap, §3 order kept");
    },
  },
  {
    id: "ARC-C411",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const daftar = `public.daftar_pengerjaan(${G("kelas")}, ${G("aa_post")})`;
      // the approved further attempt, as an administrator records it (the harness inserts it past the guards)
      const izin = (nama: string) => paksa(`insert into public.attempt_requests (institution_id, person_id, assessment_assignment_id, session_id,
          requested_by_person_id, reason, status, decided_by_person_id, decided_at)
        select s.institution_id, s.person_id, s.assessment_assignment_id, s.id, ${G("p_guru_a")}, 'uji ARC-C411 satu kesempatan lagi', 'APPROVED',
               ${G("p_admin")}, now() from public.assessment_sessions s where s.id = ${G(`s_${nama}`)}`);
      // the Pemetaan Awal handed in first (INV-27), as the learner
      const awal = (nama: string) => [mulai(nama, "aa_pre", 1), langkah(`awal_${nama}`, nama, `select public.finish_my_session(${G(`s_${nama}`)}, null) is not null`)];
      const baris = (nama: string) => `select d.keadaan || ':' || d.izin_belum_dipakai::text from ${daftar} d where d.person_id = ${G(`p_${nama}`)}`;
      const m = jalankan(c, repoRoot, [
        // L-163, the r4-atur case: approved, the next sitting ended as not counted, then a new sitting open on an ordinary attempt
        murid("m_buka"), ...awal("m_buka"), mulai("m_buka", "aa_post", 1), izin("m_buka"),
        langkah("akhir_buka", "guru_a", akhiri("s_m_buka", "NOT_COUNTED")),
        mulai("m_buka", "aa_post", 1),
        langkah("biasa", null, `select (s.attempt_request_id is null)::text from public.assessment_sessions s where s.id = ${G("s_m_buka")}`),
        // the A1 rule kept: approved and no sitting open, the row is «not started» again
        murid("m_tunggu"), ...awal("m_tunggu"), mulai("m_tunggu", "aa_post", 1), izin("m_tunggu"),
        langkah("akhir_tunggu", "guru_a", akhiri("s_m_tunggu", "NOT_COUNTED")),
        langkah("buka", "guru_a", baris("m_buka")),
        langkah("tunggu", "guru_a", baris("m_tunggu")),
      ]);
      if (m) {
        c.expect(m.biasa === "ok:true", `the new sitting was not on an ordinary attempt (the grant still unused), so the case is not L-163's: ${m.biasa}`);
        c.expect(m.buka === "ok:OPEN:false", `an open sitting with an approved attempt unused reads ${m.buka} (expected ok:OPEN:false: the open sitting's own state wins, L-163)`);
        c.expect(m.tunggu === "ok:ENDED_NOT_COUNTED:true", `approved with no sitting open reads ${m.tunggu} (expected ok:ENDED_NOT_COUNTED:true: the A1 «belum» rule kept)`);
      }
      const src = psql(`select prosrc from pg_proc where oid = 'public.daftar_pengerjaan(uuid, uuid)'::regprocedure`);
      c.expect(/sesi_disisihkan_bagi_saya\(s\.id\)/.test(src), "daftar_pengerjaan no longer asks sesi_disisihkan_bagi_saya (L-134)");
      return c.verdict(`L-163: an open sitting's own state wins over an approved attempt not yet used (${m?.buka}); with none open the row is «not started» again (${m?.tunggu})`);
    },
  },
  {
    id: "ARC-C412",
    run: async () => {
      const c = new Checks();
      // L-163 on the page: the row's group and Badge follow the latest sitting when it is open, as its line does
      const tampil = await import("../src/lib/pengerjaan-tampil");
      const f = (tampil as unknown as { kelompokA1?: (asal: string, b: unknown) => { kelompok: string; keadaan: string } }).kelompokA1;
      if (c.expect(typeof f === "function", "kelompokA1 (one row's group and Badge on the teacher's list) is missing") && f) {
        const b = (x: Record<string, unknown>) => ({ keadaan: "OPEN", status: "IN_PROGRESS", izin_belum_dipakai: false, ...x });
        const kasus: Array<[string, string, unknown, string]> = [
          ["handed in before, a new sitting open (L-163)", "sudah", b({}), "sedang/sedang"],
          ["handed in before, a new sitting held", "sudah", b({ keadaan: "FROZEN" }), "sedang/ditahan"],
          ["handed in before, a granted retake open", "sudah", b({ status: "PAUSED" }), "sedang/sedang"],
          ["a granted attempt not yet started (A1)", "sudah", b({ keadaan: "HANDED_IN", status: "FINALIZED", izin_belum_dipakai: true }), "belum/belum"],
          ["handed in", "sudah", b({ keadaan: "HANDED_IN", status: "FINALIZED" }), "sudah/sudah"],
          ["ended by the teacher, scored", "sudah", b({ keadaan: "ENDED_SCORED", status: "FINALIZED" }), "sudah/dinilai"],
          ["open, first sitting", "sedang", b({}), "sedang/sedang"],
          ["not started", "belum", undefined, "belum/belum"],
        ];
        for (const [nama, asal, baris, mau] of kasus) {
          const r = f(asal, baris);
          c.expect(`${r.kelompok}/${r.keadaan}` === mau, `${nama}: ${r.kelompok}/${r.keadaan} (expected ${mau})`);
        }
      }
      const hal = readFileSync("src/app/mengajar/[kelas]/siapa/page.tsx", "utf8");
      c.expect(/kelompokA1\(/.test(hal) && !/izin_belum_dipakai/.test(hal), "the teacher's list does not group each row through kelompokA1 (or still applies the grant rule on its own)");
      c.expect(/const jumlah = \{ sudah: 0, sedang: 0, belum: 0 \};/.test(hal) && /jumlah\[m\.kelompok\] \+= 1/.test(hal), "the state filter's counts are not counted from the rows as grouped");
      return c.verdict("an open sitting's own state decides the row's group and Badge (sedang, or its own Badge when held), a granted attempt not yet started is «belum», otherwise the three lists' own state; the filter counts the rows as grouped");
    },
  },
  {
    id: "ARC-C413",
    run: async () => {
      const c = new Checks();
      // R4-G (Daisy 0fd0a02e): an open sitting that is not the learner's first says which attempt it is, before its line
      const tampil = await import("../src/lib/pengerjaan-tampil");
      const b = (x: Record<string, unknown>) => ({
        person_id: "p", nama: "Murid", sesi_id: "s", jumlah_sesi: 1, keadaan: "OPEN", status: "IN_PROGRESS", mulai: "2026-11-12T02:05:00Z", tenggat: "2026-11-12T03:00:00Z",
        sisa_detik: 725, diperpanjang: 0, ditahan_sejak: null, sisa_ditahan_detik: null, murid_aktif: true, berakhir_pada: null, dihitung: true, percobaan_terpakai: 1,
        batas_percobaan: 2, percobaan_diizinkan: false, izin_belum_dipakai: false, permintaan_id: null, permintaan_status: null, permintaan_pada: null, permintaan_alasan: null,
        permintaan_oleh_saya: null, keputusan_pada: null, keputusan_alasan: null, berbatas_waktu: true, ...x,
      }) as unknown as Parameters<typeof tampil.metaBaris>[0];
      const o = { locale: "id" as const, zona: "Asia/Makassar", sekarang: new Date("2026-11-12T02:48:00Z") };
      const en = { ...o, locale: "en" as const };
      const kasus: Array<[string, Record<string, unknown>, typeof o | typeof en, string]> = [
        ["the second attempt open", { percobaan_ke: 2 }, o, "Kesempatan ke-2 · Mulai 10.05 WITA · sisa 12 menit"],
        ["the second attempt open, en", { percobaan_ke: 2 }, en, "Attempt 2 · Started 10.05 WITA · 12 min left"],
        ["the first attempt open", { percobaan_ke: 1 }, o, "Mulai 10.05 WITA · sisa 12 menit"],
        ["no ordinal read", { percobaan_ke: null }, o, "Mulai 10.05 WITA · sisa 12 menit"],
        ["the second attempt handed in (not open)", { percobaan_ke: 2, keadaan: "HANDED_IN", status: "FINALIZED", berakhir_pada: "2026-11-12T02:41:00Z" }, o, ""],
      ];
      for (const [nama, x, lok, mau] of kasus) {
        const dapat = tampil.metaBaris(b(x), lok)[0] ?? "";
        if (mau === "") c.expect(!/^Kesempatan ke-/.test(dapat), `${nama}: «${dapat}» says the attempt (only an open sitting does)`);
        else c.expect(dapat === mau, `${nama}: «${dapat}» (expected «${mau}»)`);
      }
      const w = (telling("hasil.percobaan_ke" as HleEvent) ?? {}) as Record<string, string | undefined>;
      c.expect(w.default === "Kesempatan ke-{n}" && w.en === "Attempt {n}", `hasil.percobaan_ke reads «${w.default}» / «${w.en}»`);
      return c.verdict("an open sitting from the second attempt on reads «Kesempatan ke-{n} · Mulai … · sisa …» (hasil.percobaan_ke, no new key); the first attempt and an ended sitting do not");
    },
  },
];
