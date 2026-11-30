/**
 * AR-79 · AR-B L-126 (Sharon's pre-review B4; her pre-build answers 6, ARB-PREBUILD.md 05:51Z): EVERY AI REFUSAL RECORDS
 * ITS CODE, IN THE SAME TRANSACTION AS THE REFUSAL, from a closed list, with no free text and no request content; a CHECK
 * means a terminal row can never have an empty `hasil`; each retry stays inside the reservation and the ceilings.
 *
 * RED FIRST: every case states what L-126 must make true, and fails on 13038456 (AR-A merged, before L-126's fix).
 *
 *   L126-D01  each refusal path leaves exactly one request row with exactly its code, `tujuan` gone, the excerpt's hash
 *             kept only where it may be, and `selesai_at` set: not entitled (switched off, out of dates, switched off
 *             between the request and the reservation), the allowance (the school's, the educator's), the ceilings
 *             (the option's, the platform's, the platform stopped), personal data, and the route's own three
 *             (provider unavailable, text changed, timed out) through ai_catat_tolak. A refusal ANSWERS, it does not raise.
 *   L126-D02  the terminal CHECK: `hasil` set with no `selesai_at`, `selesai_at` with no `hasil`, and a DRAFTED row with no
 *             `tujuan` are each refused (23514); ai_catat_tolak takes only the route's terminal codes and is the service
 *             role's alone.
 *   L126-D03  the retry (Sharon: red first): three provider failures with usage are three attempts inside the reservation,
 *             the request stays open after the first two and ends PROVIDER_FAILED at the third, a fourth reservation is
 *             refused, and what the school has used is exactly the three settled costs. INVALID_OUTPUT ends at once.
 *   L126-D04  the replay (Sharon: walk it): the same idempotency key after a refusal answers that refusal, never ok.
 *   L126-D05  the plants, inside the same rolled-back transaction: the allowance's recording replaced by a bare raise, the
 *             platform ceiling's likewise, and the terminal CHECK dropped; each is caught.
 *   L126-S02  static: DrafAi forgets its idempotency key once a refusal has been ANSWERED (the request is over and the
 *             replay would answer that refusal forever, so a corrected excerpt or a raised allowance could never be
 *             tried), and keeps it only when the outcome is unknown (a network failure), which is what the replay is for.
 *   L126-S01  static: no terminal code reaches ai_tolak in ai_cadangkan; ai_minta_draf records NOT_ENTITLED; in
 *             src/lib/ai/jalur.ts no `ok: false` is returned after the request exists without its recording call.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { G, S, jalankan, langkah } from "./c1w.test";
import { tanamTujuan } from "./c3w-terima.test";

const TEKS = "'Budi membeli lima apel di pasar.'";
const SASARAN = `(select l.id from public.lessons l join public.modules md on md.id = l.module_id where md.course_id = ${G("d1")} order by l.ordinal limit 1)`;
const minta = (k: string, kunci: string, teks = TEKS) =>
  langkah(k, "guru", `select public.ai_minta_draf(${G("d1")}, ${SASARAN}, ${teks}, 'Membandingkan pecahan', 2, '${kunci}', true)::text`);
const ID = (kunci: string) => `(select m.id from public.ai_permintaan m where m.pemohon = ${G("p_guru")} and m.kunci_idempoten = '${kunci}')`;
/** count | hasil | tujuan gone | hash gone | selesai_at set (read through to_jsonb, so the probe runs before the column exists) */
const baris = (k: string, kunci: string) => langkah(k, null, `select count(*) || '|' || coalesce(max(m.hasil), 'null') || '|' || coalesce(bool_and(m.tujuan is null)::text, '-')
    || '|' || coalesce(bool_and(m.excerpt_sha256 is null)::text, '-') || '|' || coalesce(bool_and((to_jsonb(m) ->> 'selesai_at') is not null)::text, '-')
   from public.ai_permintaan m where m.pemohon = ${G("p_guru")} and m.kunci_idempoten = '${kunci}'`);
/** ai_cadangkan's answer as text: a uuid before L-126, a jsonb after; its attempt id under c1.<simpan> when there is one */
const cadang = (k: string, kunci: string, simpan?: string) => langkah(k, null, `select r.t ${simpan ? `|| coalesce('|' || set_config('c1.${simpan}', coalesce(case when r.t like '{%' then r.t::jsonb ->> 'percobaan' else r.t end, ''), true), '')` : ""}
   from (select public.ai_cadangkan(${ID(kunci)})::text as t) r`);
const HAK = `public.ai_hak_sekolah h where h.sekolah = ${G("inst")}`;
const ubahHak = (set: string) => `set local session_replication_role = replica; update ${HAK.replace(" h where", " as h set " + set + " where")}; set local session_replication_role = origin;`;
const PULIH = ubahHak("aktif = true, jatah = 100000000, batas_per_pendidik = null, mulai = now() - interval '1 day', berakhir = null");
const OPSI = `(select o.id from public.ai_opsi o where o.kunci = 'l126-' || ${S("tag")})`;
const USAHA = `'{"token_masuk": 1, "token_keluar": 1, "biaya_mikro": 5}'::jsonb`;
const KIRIM_GAGAL = (simpan: string, hasil = "PROVIDER_FAILED") =>
  `select public.ai_tandai_kirim(${G(simpan)})::text || '|' || (public.ai_gagal(${G(simpan)}, ${USAHA}, '${hasil}') ->> 'keadaan')`;

let hasil: Record<string, string> | null | undefined;
function skenario(c: Checks, repoRoot: string): Record<string, string> | null {
  if (hasil !== undefined) return hasil;
  const L: string[] = [
    `perform pg_temp.c1_draf('d1');`, tanamTujuan(G("d1")),
    `insert into public.ai_opsi (kunci, nama_tampilan, model_ident, harga_dasar, status, plafon_biaya, henti_keras_terverifikasi)
       values ('l126-' || ${S("tag")}, 'Uji', 'stub-1', '{"masuk": 1, "keluar": 1}', 'QUALIFIED', 100000000, true);
     insert into public.ai_plafon_platform (plafon) values (100000000) on conflict (id) do update set plafon = 100000000, berhenti = false, berhenti_pada = null;
     insert into public.ai_hak_sekolah (sekolah, opsi, aktif, jatah, mulai)
       select ${G("inst")}, ${OPSI}, true, 100000000, now() - interval '1 day'
       on conflict (sekolah) do update set opsi = excluded.opsi, aktif = true, jatah = 100000000, batas_per_pendidik = null, mulai = excluded.mulai, berakhir = null;`,
    // D01: not entitled at the request (switched off; out of dates)
    ubahHak("aktif = false"), minta("d01_mati", "l126-mati"), baris("d01_mati_baris", "l126-mati"), PULIH,
    ubahHak("mulai = now() - interval '2 days', berakhir = now() - interval '1 day'"), minta("d01_lewat", "l126-lewat"), baris("d01_lewat_baris", "l126-lewat"), PULIH,
    // D01: personal data (an email is an identifier)
    minta("d01_pribadi", "l126-pribadi", "'Kirim jawabanmu ke budi.s@sekolah.invalid sebelum Jumat.'"), baris("d01_pribadi_baris", "l126-pribadi"),
    // D01: at the reservation: the allowance (school, educator), the ceilings (option, platform, stopped), switched off since
    minta("d01_jatah_m", "l126-jatah"), ubahHak("jatah = 1"), cadang("d01_jatah", "l126-jatah"), baris("d01_jatah_baris", "l126-jatah"), PULIH,
    minta("d01_guru_m", "l126-guru"), ubahHak("batas_per_pendidik = 1"), cadang("d01_guru", "l126-guru"), baris("d01_guru_baris", "l126-guru"), PULIH,
    minta("d01_opsi_m", "l126-opsi"), `update public.ai_opsi set plafon_biaya = 1 where id = ${OPSI};`, cadang("d01_opsi", "l126-opsi"), baris("d01_opsi_baris", "l126-opsi"),
    `update public.ai_opsi set plafon_biaya = 100000000 where id = ${OPSI};`,
    minta("d01_plat_m", "l126-plat"), `update public.ai_plafon_platform set plafon = 1 where id;`, cadang("d01_plat", "l126-plat"), baris("d01_plat_baris", "l126-plat"),
    `update public.ai_plafon_platform set plafon = 100000000 where id;`,
    minta("d01_henti_m", "l126-henti"), `update public.ai_plafon_platform set berhenti = true, berhenti_pada = now() where id;`, cadang("d01_henti", "l126-henti"), baris("d01_henti_baris", "l126-henti"),
    `update public.ai_plafon_platform set berhenti = false, berhenti_pada = null where id;`,
    minta("d01_mati2_m", "l126-mati2"), ubahHak("aktif = false"), cadang("d01_mati2", "l126-mati2"), baris("d01_mati2_baris", "l126-mati2"), PULIH,
    // D01: the route's own terminal codes, recorded by the service function
    ...["PROVIDER_UNAVAILABLE", "TEXT_CHANGED", "TIMED_OUT"].flatMap((kode) => [minta(`d01_${kode}_m`, `l126-${kode}`),
      langkah(`d01_${kode}`, null, `select public.ai_catat_tolak(${ID(`l126-${kode}`)}, '${kode}')::text`), baris(`d01_${kode}_baris`, `l126-${kode}`)]),
    // D02: ai_catat_tolak takes the route's terminal codes only, and is the service role's alone
    minta("d02_kode_m", "l126-kode"),
    langkah("d02_drafted", null, `select public.ai_catat_tolak(${ID("l126-kode")}, 'DRAFTED')::text`),
    langkah("d02_bebas", null, `select public.ai_catat_tolak(${ID("l126-kode")}, 'Budi Santoso kelas 7A')::text`),
    langkah("d02_auth", null, `select has_function_privilege('authenticated', 'public.ai_catat_tolak(uuid,text)', 'execute')::text || '|' || has_function_privilege('service_role', 'public.ai_catat_tolak(uuid,text)', 'execute')::text`),
    // D02: the terminal CHECK, by the owner past the triggers
    langkah("d02_tanpa_selesai", null, `update public.ai_permintaan set hasil = 'PROVIDER_FAILED', tujuan = null where id = ${ID("l126-kode")} returning hasil`),
    langkah("d02_tanpa_hasil", null, `update public.ai_permintaan set selesai_at = now() where id = ${ID("l126-kode")} returning id::text`),
    langkah("d02_draf_tanpa_tujuan", null, `update public.ai_permintaan set hasil = 'DRAFTED', selesai_at = now(), tujuan = null where id = ${ID("l126-kode")} returning hasil`),
    // D03: the retry, inside the reservation and the ceilings
    minta("d03_m", "l126-ulang"),
    cadang("d03_c1", "l126-ulang", "a1"), langkah("d03_g1", null, KIRIM_GAGAL("a1")), baris("d03_b1", "l126-ulang"),
    cadang("d03_c2", "l126-ulang", "a2"), langkah("d03_g2", null, KIRIM_GAGAL("a2")), baris("d03_b2", "l126-ulang"),
    cadang("d03_c3", "l126-ulang", "a3"), langkah("d03_g3", null, KIRIM_GAGAL("a3")), baris("d03_b3", "l126-ulang"),
    cadang("d03_c4", "l126-ulang"),
    langkah("d03_pakai", null, `select count(*) || '|' || coalesce(sum(a.diselesaikan), 0) || '|' || count(*) filter (where a.keadaan <> 'SETTLED')
       from public.ai_percobaan a where a.permintaan = ${ID("l126-ulang")}`),
    minta("d03_salah_m", "l126-salah"), cadang("d03_salah_c", "l126-salah", "b1"), langkah("d03_salah", null, KIRIM_GAGAL("b1", "INVALID_OUTPUT")), baris("d03_salah_baris", "l126-salah"),
    // D04: the replay of a refused request's key
    minta("d04_ulang_jatah", "l126-jatah"), minta("d04_ulang_mati", "l126-mati"),
    // D05: the plants, each undone with the scenario
    `declare src text; orig text; begin
       orig := pg_get_functiondef('public.ai_cadangkan(uuid)'::regprocedure);
       src := replace(orig, $r$return public.ai_cadangkan_tolak(m.id, 'ALLOWANCE_EXHAUSTED', 'AI_JATAH_HABIS')$r$, $r$perform public.ai_tolak('AI_JATAH_HABIS')$r$);
       v := v || jsonb_build_object('d05_jatah_tanam', (src <> orig)::text);
       if src <> orig then execute src; end if;
     end;`,
    minta("d05_jatah_m", "l126-tanam-jatah"), ubahHak("jatah = 1"), cadang("d05_jatah", "l126-tanam-jatah"), baris("d05_jatah_baris", "l126-tanam-jatah"), PULIH,
    `declare src text; orig text; begin
       orig := pg_get_functiondef('public.ai_cadangkan(uuid)'::regprocedure);
       src := replace(orig, $r$return public.ai_cadangkan_tolak(m.id, 'PLATFORM_CEILING', 'AI_PLAFON')$r$, $r$perform public.ai_tolak('AI_PLAFON')$r$);
       v := v || jsonb_build_object('d05_plat_tanam', (src <> orig)::text);
       if src <> orig then execute src; end if;
     end;`,
    minta("d05_plat_m", "l126-tanam-plat"), `update public.ai_plafon_platform set plafon = 1 where id;`, cadang("d05_plat", "l126-tanam-plat"), baris("d05_plat_baris", "l126-tanam-plat"),
    `update public.ai_plafon_platform set plafon = 100000000 where id;`,
    `begin alter table public.ai_permintaan drop constraint ai_permintaan_akhir_punya_hasil; v := v || jsonb_build_object('d05_cek_tanam', 'true');
     exception when others then v := v || jsonb_build_object('d05_cek_tanam', 'ERR:' || sqlerrm); end;`,
    langkah("d05_cek", null, `update public.ai_permintaan set hasil = 'PROVIDER_FAILED', tujuan = null where id = ${ID("l126-kode")} returning hasil`),
  ];
  hasil = jalankan(c, repoRoot, L);
  return hasil;
}

const ok = (x: string | undefined) => (x ?? "").startsWith("ok:");
const j = (x: string | undefined): Record<string, unknown> | null => { try { return ok(x) ? JSON.parse(x!.slice(3)) as Record<string, unknown> : null; } catch { return null; } };
/** a refusal that answered (did not raise), with its screen code */
const dijawab = (x: string | undefined, kode: string) => j(x)?.ok === false && j(x)?.kode === kode;

/** [case, its row key, the screen code, the recorded code, the hash gone] */
const JALUR: Array<[string, string, string, string, boolean]> = [
  ["d01_mati", "d01_mati_baris", "AI_TIDAK_TERSEDIA", "NOT_ENTITLED", true],
  ["d01_lewat", "d01_lewat_baris", "AI_HAK_BERAKHIR", "NOT_ENTITLED", true],
  ["d01_pribadi", "d01_pribadi_baris", "AI_DATA_PRIBADI", "REFUSED_PERSONAL_DATA", true],
  ["d01_jatah", "d01_jatah_baris", "AI_JATAH_HABIS", "ALLOWANCE_EXHAUSTED", false],
  ["d01_guru", "d01_guru_baris", "AI_JATAH_HABIS", "ALLOWANCE_EXHAUSTED", false],
  ["d01_opsi", "d01_opsi_baris", "AI_PLAFON", "PLATFORM_CEILING", false],
  ["d01_plat", "d01_plat_baris", "AI_PLAFON", "PLATFORM_CEILING", false],
  ["d01_henti", "d01_henti_baris", "AI_PLAFON", "PLATFORM_CEILING", false],
  ["d01_mati2", "d01_mati2_baris", "AI_TIDAK_TERSEDIA", "NOT_ENTITLED", false],
];

export const arbL126Tests: SelfTest[] = [
  {
    id: "L126-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const h = skenario(c, repoRoot);
      if (h === null) { c.expect(false, "the scenario did not run (see the first L126 case)"); return c.verdict(""); }
      for (const [k, b, layar, kode, tanpaSidik] of JALUR) {
        c.expect(dijawab(h[k], layar), `${k}: the refusal raised or answered otherwise: ${h[k]} (an answer, ok false, ${layar})`);
        c.expect(h[b] === `ok:1|${kode}|true|${tanpaSidik}|true`, `${k}: its row (count|hasil|tujuan gone|hash gone|selesai_at): ${h[b]} (1|${kode}|true|${tanpaSidik}|true)`);
      }
      for (const kode of ["PROVIDER_UNAVAILABLE", "TEXT_CHANGED", "TIMED_OUT"]) {
        c.expect(ok(h[`d01_${kode}`]), `ai_catat_tolak(${kode}): ${h[`d01_${kode}`]}`);
        c.expect(h[`d01_${kode}_baris`] === `ok:1|${kode}|true|false|true`, `the route's ${kode}: its row ${h[`d01_${kode}_baris`]} (1|${kode}|true|false|true)`);
      }
      return c.verdict("every refusal path answers (none raises) and leaves exactly one request row with exactly its code from the closed list, no tujuan, the excerpt's hash only where it may be, and selesai_at: not entitled ×3, the allowance ×2, the ceilings ×3, personal data, and the route's provider-unavailable, text-changed and timed-out through ai_catat_tolak");
    },
  },
  {
    id: "L126-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const h = skenario(c, repoRoot);
      if (h === null) { c.expect(false, "the scenario did not run (see the first L126 case)"); return c.verdict(""); }
      c.expect(!ok(h.d02_drafted) && !ok(h.d02_bebas), `ai_catat_tolak took a code off its list: DRAFTED ${h.d02_drafted}; free text ${h.d02_bebas}`);
      c.expect(h.d02_auth === "ok:false|true", `ai_catat_tolak (authenticated|service_role): ${h.d02_auth} (false|true)`);
      for (const k of ["d02_tanpa_selesai", "d02_tanpa_hasil", "d02_draf_tanpa_tujuan"]) c.expect((h[k] ?? "").startsWith("23514:"), `${k}: ${h[k]} (refused by a CHECK, 23514)`);
      return c.verdict("ai_catat_tolak takes only the route's terminal codes (never DRAFTED, never free text) and only the service role executes it; the terminal CHECK refuses a hasil with no selesai_at, a selesai_at with no hasil, and a DRAFTED row with no tujuan");
    },
  },
  {
    id: "L126-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const h = skenario(c, repoRoot);
      if (h === null) { c.expect(false, "the scenario did not run (see the first L126 case)"); return c.verdict(""); }
      for (const n of ["1", "2", "3"]) {
        c.expect(ok(h[`d03_c${n}`]) && /\|[0-9a-f-]{36}$/.test(h[`d03_c${n}`] ?? ""), `attempt ${n}'s reservation: ${h[`d03_c${n}`]}`);
        c.expect(h[`d03_g${n}`] === "ok:true|SETTLED", `attempt ${n} sent and failed with usage: ${h[`d03_g${n}`]} (true|SETTLED)`);
      }
      c.expect(h.d03_b1 === "ok:1|null|false|false|false" && h.d03_b2 === "ok:1|null|false|false|false", `after one and two failures the request stays open: ${h.d03_b1}; ${h.d03_b2}`);
      c.expect(h.d03_b3 === "ok:1|PROVIDER_FAILED|true|false|true", `after the third it ends PROVIDER_FAILED: ${h.d03_b3}`);
      c.expect(!ok(h.d03_c4) || j(h.d03_c4)?.ok === false, `a fourth reservation: ${h.d03_c4} (refused)`);
      c.expect(h.d03_pakai === "ok:3|15|0", `the request's attempts (count|settled cost|not settled): ${h.d03_pakai} (3|15|0)`);
      c.expect(h.d03_salah === "ok:true|SETTLED" && h.d03_salah_baris === "ok:1|INVALID_OUTPUT|true|false|true", `an invalid output ends at once: ${h.d03_salah}; ${h.d03_salah_baris}`);
      return c.verdict("the retry: three provider failures with usage are three attempts each reserved inside the ceilings, the request open after two and ended PROVIDER_FAILED at the third, a fourth reservation refused, the school charged exactly the three settled costs (15); an invalid output ends the request at once");
    },
  },
  {
    id: "L126-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const h = skenario(c, repoRoot);
      if (h === null) { c.expect(false, "the scenario did not run (see the first L126 case)"); return c.verdict(""); }
      c.expect(dijawab(h.d04_ulang_jatah, "AI_JATAH_HABIS"), `the same key after the allowance refused it: ${h.d04_ulang_jatah} (ok false, AI_JATAH_HABIS)`);
      c.expect(dijawab(h.d04_ulang_mati, "AI_TIDAK_TERSEDIA"), `the same key after not-entitled: ${h.d04_ulang_mati} (ok false, AI_TIDAK_TERSEDIA)`);
      return c.verdict("the same idempotency key after a refusal answers that refusal's own screen code, never ok (the replay DrafAi's kept key would hit)");
    },
  },
  {
    id: "L126-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const h = skenario(c, repoRoot);
      if (h === null) { c.expect(false, "the scenario did not run (see the first L126 case)"); return c.verdict(""); }
      c.expect(h.d05_jatah_tanam === "true" && h.d05_plat_tanam === "true" && h.d05_cek_tanam === "true",
        `a plant did not reach its target (allowance ${h.d05_jatah_tanam}, ceiling ${h.d05_plat_tanam}, check ${h.d05_cek_tanam})`);
      c.expect(h.d05_jatah_baris !== "ok:1|ALLOWANCE_EXHAUSTED|true|false|true", `the allowance plant (a bare raise) was not caught: ${h.d05_jatah_baris}`);
      c.expect(h.d05_plat_baris !== "ok:1|PLATFORM_CEILING|true|false|true", `the ceiling plant (a bare raise) was not caught: ${h.d05_plat_baris}`);
      c.expect(ok(h.d05_cek), `the check plant (the terminal CHECK dropped) was not caught: ${h.d05_cek}`);
      return c.verdict("each plant is caught in the same rolled-back transaction: the allowance's recording replaced by a bare ai_tolak raise leaves no code, the platform ceiling's likewise, and with the terminal CHECK dropped a hasil with no selesai_at is accepted");
    },
  },
  {
    id: "L126-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const mig = (f: string) => readFileSync(join(repoRoot, "supabase", "migrations", f), "utf8");
      const { readdirSync } = await import("node:fs");
      const semua = readdirSync(join(repoRoot, "supabase", "migrations")).filter((f) => f.endsWith(".sql")).sort();
      const terakhir = (fn: string) => {
        for (const f of [...semua].reverse()) {
          const s = mig(f);
          const i = s.search(new RegExp(`create (or replace )?function public\\.${fn}\\(`, "i"));
          if (i >= 0) return s.slice(i, s.indexOf("$function$;", i) > 0 ? s.indexOf("$function$;", i) : s.indexOf("$$;", i));
        }
        return "";
      };
      const cadang = terakhir("ai_cadangkan").replace(/--[^\n]*/g, "");
      const terminal = ["AI_JATAH_HABIS", "AI_PLAFON", "AI_TIDAK_TERSEDIA", "AI_HAK_BERAKHIR", "AI_GAGAL"].filter((k) => new RegExp(`ai_tolak\\('${k}'\\)`).test(cadang));
      c.expect(cadang.length > 0 && terminal.length === 0, `ai_cadangkan still raises a terminal code after the request exists: ${terminal.join(", ")}`);
      // the not-entitled answers go through the recorder, and the recorder writes NOT_ENTITLED
      const minta = terakhir("ai_minta_draf");
      const tanpaCatat = (minta.match(/'kode', 'AI_(TIDAK_TERSEDIA|HAK_BERAKHIR)'/g) ?? []).length;
      c.expect(tanpaCatat === 0 && /ai_minta_tolak\(/.test(minta) && /'NOT_ENTITLED'/.test(terakhir("ai_minta_tolak")),
        `ai_minta_draf answers not-entitled without recording it (${tanpaCatat} bare answer(s); recorder ${/ai_minta_tolak\(/.test(minta)})`);
      const jalur = readFileSync(join(repoRoot, "src", "lib", "ai", "jalur.ts"), "utf8");
      // after the request exists; the one recording path's own body (`const tolak = …};`) is the only place it may be built
      const sesudah = jalur.slice(jalur.indexOf("const permintaan = String(")).replace(/const tolak = async[\s\S]*?\n  \};\n/, "");
      const mentah = (sesudah.match(/return \{ ok: false/g) ?? []).length;
      c.expect(jalur.includes("const permintaan = String(") && mentah === 0, `src/lib/ai/jalur.ts returns ok: false ${mentah} time(s) after the request exists without its recording call (use the one recording path)`);
      return c.verdict("ai_cadangkan raises no terminal code after the request exists (it records and answers); ai_minta_draf records NOT_ENTITLED; jalur.ts returns no refusal after the request exists except through its one recording path");
    },
  },
  {
    id: "L126-S02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = readFileSync(join(repoRoot, "src", "components", "studio", "DrafAi.tsx"), "utf8").replace(/\/\/[^\n]*/g, "");
      const tolak = src.slice(src.indexOf('const kode = kodeAi('), src.indexOf("} catch {"));
      const tangkap = src.slice(src.indexOf("} catch {"), src.indexOf("} finally {"));
      c.expect(tolak.length > 0 && /kunci\.current = null/.test(tolak), "DrafAi keeps its idempotency key after an answered refusal: the next press replays the refusal forever");
      c.expect(tangkap.length > 0 && !/kunci\.current = null/.test(tangkap), "DrafAi forgets its key on a network failure, where the outcome is unknown and only the same key can learn it");
      return c.verdict("reads src/components/studio/DrafAi.tsx: after an answered refusal the idempotency key is forgotten, so the next press is a new request; on a network failure (outcome unknown) it is kept for the replay");
    },
  },
];
