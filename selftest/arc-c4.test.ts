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
 */
import { Checks, type SelfTest } from "./lib";
import { format, telling, type HleEvent } from "../src/lib/hle";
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
];
