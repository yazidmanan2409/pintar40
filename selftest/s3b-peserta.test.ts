/**
 * AR-79 · S3b · S3B-U12 — THE PROFESSIONAL-LEARNING PARTICIPANT'S ASSESSMENT JOURNEY (owner decision 11:50Z, 21 Dec).
 * A real participant (a Guru placed in a professional-learning Kelas by public.enrol_for_professional_learning) sits the Pemetaan Awal and the
 * Uji Penguasaan through the product's own functions, uses the post-test's one attempt, and then every way to an extra attempt that the product
 * has is tried, as the school's admin and as the facilitator, and each is shown REFUSED; the learner pages are read in both languages.
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { t as kataHle, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { tersusun } from "./konteks-uji";
import { dunia, bersihkan, muat, sebagai, sebagaiEmail, masuk, rapi, type Dunia } from "./a1-layar.test";
import type { Komputer } from "./bob29.test";
import { pesertaUji, ADMIN_SIKLUS, type PesertaUji } from "./s3b-dunia";

/** One product call as one person, and what it answered: the value, or the refusal's SQLSTATE and message. */
function coba(siapa: { uid?: string; email?: string }, panggil: string): string {
  const blok = `do $c$ declare v text; begin
      begin v := (${panggil})::text; perform set_config('s3b.j', 'OK ' || coalesce(v, 'null'), false);
      exception when others then perform set_config('s3b.j', 'REFUSED ' || sqlstate || ' ' || sqlerrm, false); end;
    end $c$`;
  const out = siapa.uid ? sebagai(siapa.uid, blok, "select 'J=' || current_setting('s3b.j')") : sebagaiEmail(siapa.email!, blok, "select 'J=' || current_setting('s3b.j')");
  return /J=(.*)/.exec(out)?.[1] ?? `NO ANSWER: ${out.slice(0, 200)}`;
}

export const s3bPesertaTests: SelfTest[] = [{
  id: "S3B-U12",
  requires: ["app", "network", "db"],
  run: async (ctx) => {
    const c = new Checks();
    const tag = randomBytes(3).toString("hex");
    muat(ctx.repoRoot);
    const d0 = dunia(tag);
    if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
    const d = d0 as Dunia;
    const out: string[] = [];
    try {
      const p0 = pesertaUji(d, tag);
      if (!c.expect(typeof p0 !== "string", String(p0))) return c.verdict("");
      const p = p0 as PesertaUji;
      out.push(`fixture ok: PD class ${p.pd}, assignment ${p.la}, pre ${p.pre}, post ${p.post}`);
      // the facilitator: the cycle's teacher is given the educator role at the participants' Kelas (setup, not an act under test)
      psql(`begin; select set_config('app.seed_intent', 'synthetic', true); insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until)
            select a.person_id, 'EDUCATOR', ${lit(p.pd)}, ${lit(d.inst)}, now() - interval '1 day', now() + interval '365 days'
              from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-guru@synthetic.pintar.test'; commit;`);
      const mulaiSesi = (aa: string, benar: boolean) => {
        const o = sebagai(p.uid, `do $m$ declare v uuid; r record; begin
            v := public.start_learning_session(${lit(aa)});
            for r in select pi.id from public.presented_items pi where pi.session_id = v order by pi.position loop
              perform public.record_answer(r.id, 1, selftest.f09_answer(r.id, ${benar ? "true" : "false"}));
            end loop;
            perform public.finish_my_session(v, null);
            perform set_config('s3b.sesi', v::text, false);
          end $m$`, "select 'SESI=' || current_setting('s3b.sesi')");
        return /SESI=([0-9a-f-]{36})/.exec(o)?.[1] ?? `NONE: ${o.slice(0, 300)}`;
      };
      const pre = mulaiSesi(p.pre, true);
      out.push(`pre-test sitting: ${pre}`);
      const post = mulaiSesi(p.post, false);
      out.push(`post-test sitting (all wrong): ${post}`);
      out.push(`results: ${psql(`select s.mode||' '||s.status||' '||coalesce((select r.mastery::text from public.assessment_results r where r.session_id=s.id),'-') from public.assessment_sessions s where s.id in (${lit(pre)}, ${lit(post)}) order by s.mode`).replace(/\n/g, " | ")}`);
      const adm = { email: ADMIN_SIKLUS.identitas }, fas = { email: "siklus-guru@synthetic.pintar.test" }, saya = { uid: p.uid };
      const jawab: Record<string, string> = {};
      const catat = (kunci: string, v: string) => { jawab[kunci] = v; out.push(`${kunci} → ${v}`); };
      for (const [nama, siapa] of [["participant", saya], ["admin", adm], ["facilitator", fas]] as const) {
        catat(`${nama}: start_learning_session(post) again`, coba(siapa, `public.start_learning_session(${lit(p.post)})`));
        catat(`${nama}: minta_percobaan(post sitting)`, coba(siapa, `public.minta_percobaan(${lit(post)}, 'perlu mengulang')`));
        catat(`${nama}: lanjutkan_pengerjaan(post sitting)`, coba(siapa, `public.lanjutkan_pengerjaan(${lit(post)}, 'catatan')`));
        catat(`${nama}: akhiri_pengerjaan(post sitting)`, coba(siapa, `public.akhiri_pengerjaan(${lit(post)}, 'TERMINATED', 'alasan uji')`));
        catat(`${nama}: daftar_pengerjaan(pd class, post aa)`, coba(siapa, `(select count(*) from public.daftar_pengerjaan(${lit(p.pd)}, ${lit(p.post)}))`));
        catat(`${nama}: putuskan_percobaan(unknown request)`, coba(siapa, `public.putuskan_percobaan(gen_random_uuid(), true, 'setuju')`));
        catat(`${nama}: may_start_assessment(post)`, coba(siapa, `public.may_start_assessment(${lit(p.post)})`));
      }
      // the control: the same acts on an ACADEMIC sitting, by the same facilitator, are not refused for want of the capability
      catat("CONTROL facilitator: daftar_pengerjaan(academic class, pre aa)", coba(fas, `(select count(*) from public.daftar_pengerjaan(${lit(d.kelas)}, ${lit(d.pre)}))`));
      const diminta = psql(`select count(*) from public.attempt_requests where assessment_assignment_id = ${lit(p.post)}`);
      const sitting = psql(`select count(*) from public.assessment_sessions s where s.assessment_assignment_id = ${lit(p.post)}`);
      out.push(`attempt requests held: ${diminta}; post-test sittings: ${sitting}`);
      c.expect(/POST_TEST FINALIZED 0\.0000/.test(psql(`select string_agg(s.mode||' '||s.status||' '||r.mastery::text, ' | ') from public.assessment_sessions s join public.assessment_results r on r.session_id = s.id where s.id = ${lit(post)}`)) && /^[0-9a-f-]{36}$/.test(pre) && /^[0-9a-f-]{36}$/.test(post),
        "the participant did not sit both tests through the product (pre-test, then a post-test finished with nothing right)");
      c.expect(/^REFUSED .*ATTEMPT_LIMIT_REACHED/.test(jawab["participant: start_learning_session(post) again"] ?? ""), `the participant's second try at the Uji Penguasaan was not refused for the attempt limit: ${jawab["participant: start_learning_session(post) again"]}`);
      for (const siapa of ["participant", "admin", "facilitator"]) {
        for (const aksi of ["minta_percobaan(post sitting)", "lanjutkan_pengerjaan(post sitting)", "akhiri_pengerjaan(post sitting)", "daftar_pengerjaan(pd class, post aa)", "putuskan_percobaan(unknown request)"]) {
          const j = jawab[`${siapa}: ${aksi}`] ?? "";
          c.expect(/^REFUSED /.test(j), `${siapa}: ${aksi} was not refused (${j})`);
        }
      }
      for (const siapa of ["admin", "facilitator"]) c.expect(/^REFUSED /.test(jawab[`${siapa}: start_learning_session(post) again`] ?? ""), `${siapa} could start the participant's Uji Penguasaan`);
      c.expect(/^OK \d+/.test(jawab["CONTROL facilitator: daftar_pengerjaan(academic class, pre aa)"] ?? ""), `the control failed: the same facilitator is refused on an academic class (${jawab["CONTROL facilitator: daftar_pengerjaan(academic class, pre aa)"]}), so the refusals above prove nothing about a professional sitting`);
      c.expect(diminta === "0" && sitting === "1", `an extra attempt exists after the refusals (${diminta} requests, ${sitting} post-test sittings)`);
      // the pages, as the participant, in both languages
      const asal = ctx.appUrl!;
      const P = { identitas: `s3b-guru-${tag}@synthetic.pintar.test`, password: `Sintetis-S3bGuru-${tag}!` };
      const k0 = await masuk(asal, P, "BELAJAR");
      if (typeof k0 === "string") out.push(`sign-in: ${k0}`); else {
        const k = k0 as Komputer;
        const bersih = (h: string) => tersusun(rapi(h)).replace(/<!-- -->/g, "").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
        const ambil = async (path: string, en: boolean) => { k.kue.set("pintar-lang", en ? "en" : "id"); const r = await k.halaman(path); return { status: r.status, loc: r.headers.get("location") ?? "", h: await r.text() }; };
        const tg = await ambil(`/belajar/${p.la}`, false);
        const pel = [...rapi(tg.h).matchAll(new RegExp(`/belajar/${p.la}/pelajaran/[0-9a-f-]{36}`, "g"))].map((m) => m[0])[0];
        for (const path of ["/belajar", `/belajar/${p.la}/lanjut`, `/belajar/${p.la}/hasil`, `/belajar/${p.la}/pemetaan`, `/belajar/${p.la}/penguasaan`, `/belajar/${p.la}/peta`, `/belajar/${p.la}/sertifikat`, `/belajar/asesmen/${p.post}`, pel].filter(Boolean)) {
          for (const en of [false, true]) {
            const x = await ambil(path!, en);
            const t = bersih(x.h);
            const kal = [...t.matchAll(/[^.?!]*(?:murid|siswa|students?|learners?|kamu|guru|teacher|tanyakan|ask your)[^.?!]*[.?!]/gi)].map((m) => m[0].trim().slice(0, 170));
            const utama = /<main\b[\s\S]*<\/main>/.exec(tersusun(rapi(x.h)))?.[0] ?? ""; const tu = bersih(utama);
            const kunci: Array<[string, string]> = path === `/belajar/${p.la}/lanjut` ? [["siklus.habis.belum_isi_peserta", "siklus.habis.belum_isi"]] : path === `/belajar/${p.la}/hasil` ? [["hasil.ulang_boleh_peserta", "hasil.ulang_boleh"]] : [];
            const loc = en ? "en" : "id";
            const sebut = (kk: string) => bersih(kataHle(kk as HleEvent, "learner", { locale: loc }));
            for (const [ada, tak] of kunci) {
              c.expect(tu.includes(sebut(ada)), `${path} [${loc}] does not say the participant's «${sebut(ada)}»`);
              c.expect(!tu.includes(sebut(tak)), `${path} [${loc}] still says the learner's «${sebut(tak)}»`);
            }
            if (/\/(lanjut|hasil)$/.test(path!) || path === "/belajar") {
              c.expect(!/murid|siswa|\bkamu\b|\bstudents?\b|\blearners?\b|tanyakan|ask your|ask the teacher/i.test(tu), `${path} [${loc}] says «${(/murid|siswa|\bkamu\b|\bstudents?\b|\blearners?\b|tanyakan|ask your|ask the teacher/i.exec(tu) ?? [""])[0]}» to a participant`);
            }
            if (path === `/belajar/${p.la}/hasil`) {
              c.expect((utama.match(/data-syarat=/g) ?? []).length === 2 && /data-hitungan/.test(utama) && /data-pd-siapa/.test(utama), `/hasil [${loc}] lacks block 05's two conditions, the tally or the «who sees this» section`);
            }
            if ([`/belajar/${p.la}/lanjut`, `/belajar/${p.la}/hasil`, `/belajar/${p.la}/peta`].includes(path!)) c.expect(x.status === 200 && tu.length > 80, `${path} [${loc}] is not reached by a legitimate participant (${x.status})`);
            out.push(`PAGE ${path} [${en ? "EN" : "ID"}] → ${x.status}${x.loc ? " → " + x.loc : ""} | MAIN: ${tu.slice(0, 1800)}`);
          }
        }
      }
    } finally {
      writeFileSync("/tmp/claude-0/s/798789013534/scratchpad/s3b-u12.txt", out.join("\n") + "\n");
      bersihkan();
    }
    return c.verdict("a real participant (a Guru placed by enrol_for_professional_learning) sits the Pemetaan Awal and the Uji Penguasaan through the product, uses the one attempt, and every way to an extra attempt (start again, request, continue, end, list, decide) is refused for the participant, the school admin and the facilitator while the same facilitator is not refused on an academic class; the result, next-step and home pages read in the participant forms in ID and EN, without «tanyakan», murid or learner, with block 05, the tally and the «who sees this» section");
  },
}];
