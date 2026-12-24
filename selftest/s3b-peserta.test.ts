/**
 * AR-79 · S3b · S3B-U12 — THE PROFESSIONAL-LEARNING PARTICIPANT'S ASSESSMENT JOURNEY (owner decision 11:50Z, 21 Dec).
 * A real participant (a Guru placed in a professional-learning Kelas by public.enrol_for_professional_learning) sits the Pemetaan Awal and the
 * Uji Penguasaan through the product's own functions, uses the post-test's one attempt, and then every way to an extra attempt that the product
 * has is tried, as the school's admin and as the facilitator, and each is shown REFUSED; the learner pages are read in both languages.
 */
import { randomBytes } from "node:crypto";
import { t as kataHle, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest, type Context } from "./lib";
import { lit, psql } from "./bob26.test";
import { tersusun } from "./konteks-uji";
import { dunia, bersihkan, muat, sebagai, sebagaiEmail, masuk, rapi, type Dunia } from "./a1-layar.test";
import type { Komputer } from "./bob29.test";
import { writeFileSync } from "node:fs";
import { pesertaUji, guruPeserta, ADMIN_SIKLUS, type PesertaUji } from "./s3b-dunia";

/**
 * The word check of S3B-U12's spec row, on EVERY learner page that addresses the participant, ID and EN, on the streamed page, the page's own
 * content (<main>) only. A name held in the data (school, class, course, chapter, lesson, person, assessment) is not a claim and is taken out first.
 */
// Sharon's terms (agreed by the Chief Architect): these block; a «kelas»/class claim blocks where it is false for a participant
const KATA_DILARANG = /murid|siswa|\bkamu\b|\bstudents?\b|\blearners?\b|\bkelas\b|\bclass(?:es)?\b/gi;
const KATA_DILIHAT = /\bguru\w*|\bteacher\w*|\b[a-z]{2,}mu\b/gi; // «guru» / «ask your teacher»: reported only, never a failure
const HALAMAN_PESERTA = ["/belajar", "/belajar/hasil", "/belajar/sertifikat", "/belajar/{t}", "/belajar/{t}/lanjut", "/belajar/{t}/pelajaran/{p}",
  "/belajar/{t}/pemetaan", "/belajar/{t}/penguasaan", "/belajar/{t}/peta", "/belajar/{t}/hasil", "/belajar/{t}/sertifikat", "/belajar/asesmen/{a}"] as const;
/** «… terpisah dari kelas yang Anda ajar»: a claim about the classes the reader TEACHES, drawn only for a reader with a teaching context. */
const kalimatMengajar = (loc: "id" | "en") => kataHle("pembelajaran.milik" as HleEvent, "learner", { locale: loc });
const teksUtama = (h: string) => (/<main\b[\s\S]*<\/main>/.exec(tersusun(rapi(h)))?.[0] ?? "").replace(/<!-- -->/g, "").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
  .replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

async function kataSemuaHalaman(c: Checks, ctx: Context, d: Dunia, tag: string, gagal: PesertaUji): Promise<void> {
  const tagQ = `${tag}q`;
  const q0 = pesertaUji(d, tagQ);
  if (!c.expect(typeof q0 !== "string", String(q0))) return;
  const q = q0 as PesertaUji;
  const fasilitator = psql(`select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-guru@synthetic.pintar.test'`);
  psql(`begin; select selftest.as_user(${lit(ADMIN_SIKLUS.identitas)}); select public.grant_role(${lit(fasilitator)}::uuid, 'EDUCATOR', ${lit(q.pd)}::uuid, now() + interval '30 days'); commit;`);
  const modul = psql(`select module_id from public.assessment_definitions where id = ${lit(q.defPre)}`);
  const cepat = sebagaiEmail("siklus-guru@synthetic.pintar.test", `do $c$ declare v text; begin
      begin v := public.launch_quick_assessment(${lit(q.pd)}::uuid, ${lit(modul)}::uuid, 3, 15)::text; exception when others then v := 'REFUSED ' || sqlstate || ' ' || sqlerrm; end;
      perform set_config('s3b.q', v, false); end $c$`, "select 'Q=' || current_setting('s3b.q')");
  const quick = /Q=\([0-9a-f-]{36},([0-9a-f-]{36})\)/.exec(cepat)?.[1] ?? ""; // (definition, assignment)
  c.expect(quick !== "", `no Uji Cepat could be launched to the participant's class: ${/Q=(.*)/.exec(cepat)?.[1] ?? cepat.slice(0, 200)}`);
  const nama = psql(`select x from (select name x from public.org_nodes union select name from public.institutions union select title from public.courses
      union select title from public.modules union select title from public.lessons union select display_name from public.persons union select title from public.assessment_definitions) z
      where length(x) > 2`).split("\n").filter(Boolean).sort((a, b) => b.length - a.length);
  const tanpaData = (t: string) => nama.reduce((s, n) => s.split(n).join("▢").split(n.toUpperCase()).join("▢"), t);
  const baris: string[] = [];
  const tergambar = new Set<string>();
  const mengajar = new Set<string>();
  const masukSebagai = async (tg: string) => masuk(ctx.appUrl!, guruPeserta(tg), "BELAJAR");
  const baca = async (k: Komputer, ps: PesertaUji, tahap: string, hanya?: readonly string[]) => {
    const beranda = await (await k.halaman(`/belajar/${ps.la}`)).text();
    const pel = new RegExp(`/belajar/${ps.la}/pelajaran/([0-9a-f-]{36})`).exec(rapi(beranda))?.[1];
    for (const pola of hanya ?? HALAMAN_PESERTA) {
      if (pola.includes("{p}") && !pel) { baris.push(`${tahap} | ${pola} | - | no lesson link on the cycle page`); continue; }
      const path = pola.replace("{t}", ps.la).replace("{p}", pel ?? "").replace("{a}", quick || ps.post);
      for (const loc of ["id", "en"] as const) {
        k.kue.set("pintar-lang", loc);
        const r = await k.halaman(path);
        const mentah = await r.text();
        const tu = teksUtama(mentah);
        const ke = r.headers.get("location") ?? "";
        const alih = /NEXT_REDIRECT;[a-z]+;([^;"\\]+)/.exec(mentah)?.[1] ?? "";
        const takAda = /NEXT_HTTP_ERROR_FALLBACK;404/.test(mentah) || /tidak ditemukan|could not be found/i.test(tu);
        const isi = r.status === 200 && !takAda && !alih && tu.length > 40 && !/^(Memuat halaman|Loading the page)/.test(tu);
        if (tu.includes(kalimatMengajar(loc))) mengajar.add(`${pola} ${loc}`);
        const milik = tanpaData(tu).split(kalimatMengajar(loc)).join("▢ (teaching sentence)");
        const kena = [...milik.matchAll(KATA_DILARANG)].map((m) => `«${m[0]}» in …${milik.slice(Math.max(0, m.index! - 60), m.index! + 60)}…`);
        const lihat = [...new Set([...milik.matchAll(KATA_DILIHAT)].map((m) => m[0].toLowerCase()))];
        if (isi) tergambar.add(`${pola} ${loc}`);
        baris.push(`${tahap} | ${pola} | ${loc} | ${r.status}${ke ? " → " + ke.replace(ps.la, "{t}") : ""}${alih ? " streamed redirect → " + alih.replace(ps.la, "{t}") : ""}${takAda ? " not found" : ""} | ${isi ? "content" : "NO content"} | len ${tu.length} | word ${kena.length ? [...new Set([...milik.matchAll(KATA_DILARANG)].map((m) => m[0].toLowerCase()))].join(", ") : "none"} | hits ${kena.length}${lihat.length ? ` | to judge: ${lihat.join(", ")}` : ""} | ${tu.slice(0, 140)}`);
        for (const m of milik.matchAll(KATA_DILIHAT)) baris.push(`    SEE «${m[0]}» …${milik.slice(Math.max(0, m.index! - 70), m.index! + 50)}…`);
        for (const x of kena) { baris.push(`    HIT ${x}`); c.expect(false, `${tahap} ${pola} [${loc}] says ${x}`); }
      }
    }
  };
  const duduk = (uid: string, aa: string) => sebagai(uid, `do $m$ declare v uuid; r record; begin
      v := public.start_learning_session(${lit(aa)});
      for r in select pi.id from public.presented_items pi where pi.session_id = v order by pi.position loop
        perform public.record_answer(r.id, 1, selftest.f09_answer(r.id, true));
      end loop;
      perform public.finish_my_session(v, null); perform set_config('s3b.sesi', v::text, false);
    end $m$`, "select 'SESI=' || current_setting('s3b.sesi')");
  const kq = await masukSebagai(tagQ);
  if (!c.expect(typeof kq !== "string", `the second participant could not sign in: ${String(kq)}`)) return;
  const k = kq as Komputer;
  await baca(k, q, "1 before any sitting");
  duduk(q.uid, q.pre);
  await baca(k, q, "2 Pemetaan Awal finished");
  duduk(q.uid, q.post);
  await baca(k, q, "3 Uji Penguasaan passed");
  baris.push(`passed participant: post sitting evidence_class ${psql(`select coalesce(string_agg(s.evidence_class::text || ' / result ' || coalesce(r.evidence_class::text,'-') || ' / mastery ' || coalesce(r.mastery::text,'-'), ', '), '-') from public.assessment_sessions s left join public.assessment_results r on r.session_id = s.id where s.assessment_assignment_id = ${lit(q.post)}`)}; certificate rows ${psql(`select count(*) from public.certificates where session_id in (select id from public.assessment_sessions where assessment_assignment_id = ${lit(q.post)})`)}`);
  await baca(k, q, "4 passed, certificate asked again", ["/belajar/sertifikat", "/belajar/{t}/sertifikat", "/belajar/{t}/hasil"]);
  // the Uji Cepat: «Mulai» pressed as a browser without script presses it, and the player read
  if (quick) {
    k.kue.set("pintar-lang", "id");
    const awal = await (await k.halaman(`/belajar/asesmen/${quick}`)).text();
    const aksi = /name="(\$ACTION_ID_[0-9a-f]+)"/.exec(awal)?.[1];
    if (c.expect(aksi !== undefined, "the Uji Cepat's start screen draws no «Mulai» form")) {
      const fd = new FormData(); fd.set(aksi!, ""); fd.set("penugasan", quick); fd.set("kembali", `/belajar/asesmen/${quick}`);
      const cookie = [...k.kue].map(([a, b]) => `${a}=${b}`).join("; ");
      await fetch(`${ctx.appUrl}/belajar/asesmen/${quick}`, { method: "POST", body: fd, redirect: "manual", headers: { cookie, origin: ctx.appUrl!, "x-real-ip": k.ip } });
      c.expect(psql(`select count(*) from public.assessment_sessions where assessment_assignment_id = ${lit(quick)}`) === "1", "the press did not start the Uji Cepat, so the player was not read");
      await baca(k, q, "5 Uji Cepat under way", ["/belajar/asesmen/{a}"]);
    }
  }
  const kg = await masukSebagai(tag);
  if (c.expect(typeof kg !== "string", `the first participant could not sign in: ${String(kg)}`)) await baca(kg as Komputer, gagal, "6 post-test failed, attempt used");
  for (const pola of HALAMAN_PESERTA) for (const loc of ["id", "en"]) c.expect(tergambar.has(`${pola} ${loc}`), `${pola} [${loc}] never drew content at any stage: the word check did not reach it`);
  baris.push(`teaching sentence drawn on: ${[...mengajar].join(", ") || "none"}`);
  if (process.env.S3B_JEJAK) writeFileSync(process.env.S3B_JEJAK, baris.join("\n") + "\n");
}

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
    try {
      const p0 = pesertaUji(d, tag);
      if (!c.expect(typeof p0 !== "string", String(p0))) return c.verdict("");
      const p = p0 as PesertaUji;
      // the facilitator: the cycle's teacher is given the educator role at the participants' Kelas by the product's own grant_role, as the school's admin
      const pf = psql(`select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-guru@synthetic.pintar.test'`);
      const gb = psql(`begin; select selftest.as_user(${lit(ADMIN_SIKLUS.identitas)});
            select 'RA=' || public.grant_role(${lit(pf)}::uuid,
                                              'EDUCATOR', ${lit(p.pd)}::uuid, now() + interval '30 days'); commit;`);
      c.expect(/RA=[0-9a-f-]{36}/.test(gb), `the product's own grant_role did not give the facilitator the role at the participants' Kelas: ${gb.slice(0, 200)}`);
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
      const post = mulaiSesi(p.post, false);
      const adm = { email: ADMIN_SIKLUS.identitas }, fas = { email: "siklus-guru@synthetic.pintar.test" }, saya = { uid: p.uid };
      const jawab: Record<string, string> = {};
      const catat = (kunci: string, v: string) => { jawab[kunci] = v; };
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
      if (c.expect(typeof k0 !== "string", `the participant could not sign in, so no page was read: ${String(k0)}`)) {
        const k = k0 as Komputer;
        const bersih = (h: string) => tersusun(rapi(h)).replace(/<!-- -->/g, "").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
        const ambil = async (path: string, en: boolean) => { k.kue.set("pintar-lang", en ? "en" : "id"); const r = await k.halaman(path); return { status: r.status, loc: r.headers.get("location") ?? "", h: await r.text() }; };
        const tg = await ambil(`/belajar/${p.la}`, false);
        const pel = [...rapi(tg.h).matchAll(new RegExp(`/belajar/${p.la}/pelajaran/[0-9a-f-]{36}`, "g"))].map((m) => m[0])[0];
        for (const path of ["/belajar", `/belajar/${p.la}/lanjut`, `/belajar/${p.la}/hasil`, `/belajar/${p.la}/pemetaan`, `/belajar/${p.la}/penguasaan`, `/belajar/${p.la}/peta`, `/belajar/${p.la}/sertifikat`, `/belajar/asesmen/${p.post}`, pel].filter(Boolean)) {
          for (const en of [false, true]) {
            const x = await ambil(path!, en);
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
          }
        }
      }
      await kataSemuaHalaman(c, ctx, d, tag, p);
    } finally {
      bersihkan();
    }
    return c.verdict("a real participant (a Guru placed by enrol_for_professional_learning) sits the Pemetaan Awal and the Uji Penguasaan through the product, uses the one attempt, and every way to an extra attempt (start again, request, continue, end, list, decide) is refused for the participant, the school admin and the facilitator while the same facilitator is not refused on an academic class; the result, next-step and home pages read in the participant forms in ID and EN, without «tanyakan», murid or learner, with block 05, the tally and the «who sees this» section");
  },
}];
