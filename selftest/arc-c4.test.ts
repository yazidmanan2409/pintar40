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
 */
import { Checks, type SelfTest } from "./lib";
import { format, telling, t, type HleEvent } from "../src/lib/hle";
import { readFileSync } from "node:fs";
import * as kontrak from "../src/lib/pengerjaan-kontrak";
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
        && w.en === "Your teacher ended this {instrumen} at {waktu}. The answers already saved were scored.",
        `hasil.diakhiri_guru reads «${w.default}» / «${w.en}»; Daisy's §6 words differ`);
      const f = (kontrak as unknown as { kalimatDiakhiriGuru?: (k: unknown, mode: string, locale: "id" | "en") => string | null }).kalimatDiakhiriGuru;
      if (c.expect(typeof f === "function", "kalimatDiakhiriGuru (the result's «ended by your teacher» line) is missing") && f) {
        const k = { status: "FINALIZED", penutupan: "TEACHER_SCORED", berakhir_pada: "2026-11-25T10:41:00+00:00", zona: "Asia/Makassar" };
        const kasus: Array<[string, unknown, "id" | "en", string | null]> = [
          ["WITA", k, "id", "Uji Penguasaan ini diakhiri oleh guru Anda pada 25 Nov 2026, 18.41 WITA. Jawaban yang sudah tersimpan dinilai."],
          ["WITA en", k, "en", "Your teacher ended this Mastery Check at 25 Nov 2026, 18.41 WITA. The answers already saved were scored."],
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
];
