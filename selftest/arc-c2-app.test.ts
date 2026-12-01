/**
 * AR-79 · AR-C row 2, L-66 (Sharon's ruling (i), 02:35Z; her 02:11Z «held first» struck): ON THE CHAPTER'S CERTIFICATE
 * PAGE THE SITTING IN FORCE DECIDES ONLY ISSUANCE (V-6a; INV-20 still refuses non-official evidence), AND THE CERTIFICATE
 * HELD OPENS WHENEVER THE IN-FORCE SITTING HAS NONE, through lama(), the list's lookup. A certificate is an issued
 * credential with its own lifecycle (CI-1, ruling 96): a later finalised, failed or overridden attempt neither revokes nor
 * replaces it. Issuance, validity and the public check are unchanged.
 *
 *   ARC-C206  the running app, on the bootstrap learner: attempt 1 passed and its certificate issued by the page, then
 *             (a) a retake open → the page shows attempt 1's certificate;
 *             (b) attempt 2 finalised and overridden (OFFICIAL → SYNTHETIC) → attempt 1's, valid, with no hint of the
 *                 override;
 *             (c) attempt 2 finalised and not passed → attempt 1's;
 *             (d) attempt 1's own sitting overridden, no retake → attempt 1's, in the certificate's own state exactly as
 *                 the list shows it (under review on both, or on neither);
 *             (e) attempt 2 finalised and PASSED on official evidence → attempt 2's certificate is issued on load and shown
 *                 (issuance unchanged, Sharon's ruling (i)).
 *             Each case from a clean bootstrap tenant, written past the guards and removed.
 *
 *   ARC-C209  Sharon's ruling (a) on Daisy's fix 2 (02:56Z), on the page: the teacher's record of the bootstrap learner
 *             says a certifying passed sitting in force «Lulus · n% (target m%)»; with its must-be-right question missed
 *             (planted on the result) «Belum lulus · n% (target m%)» with «Soal penting belum tepat.» on its own line;
 *             and the sitting in force overridden «Tidak dapat dihitung» with NO verdict word in its group.
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { Komputer } from "./bob29.test";
import { BOOT_GURU, BOOT_SISWA, masuk } from "./c1w-layar.test";
import { t, type HleEvent } from "../src/lib/hle";

const BOOT = "(select id from public.institutions where official_evidence_purpose = 'D1_ENGINEERING_BOOTSTRAP')";
const ADMIN = `(select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'boot-admin@bootstrap.pintar.test')`;
const KAPRODI = `(select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'boot-kaprodi@bootstrap.pintar.test')`;

export const arcC2AppTests: SelfTest[] = [
  {
    id: "ARC-C206",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const bersih = () => psql(`begin; set local session_replication_role = replica;
        delete from public.certificate_reviews where institution_id in ${BOOT};
        delete from public.evidence_class_overrides where reason like 'ARC-C206%';
        delete from public.attempt_requests where reason like 'ARC-C206%';
        commit; select selftest.purge_certificates();`);
      const timpa = (sesi: string) => psql(`begin; set local session_replication_role = replica;
        insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
        select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-C206 tidak dapat dihitung (uji)', ${ADMIN} from public.assessment_sessions s where s.id = ${lit(sesi)}; commit`);
      const izinkan = (sesi: string) => psql(`begin; set local session_replication_role = replica;
        insert into public.attempt_requests (institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, reason, status, decided_by_person_id, decided_at)
        select s.institution_id, s.person_id, s.assessment_assignment_id, s.id, ${ADMIN}, 'ARC-C206 satu kesempatan lagi (uji)', 'APPROVED', ${KAPRODI}, now()
          from public.assessment_sessions s where s.id = ${lit(sesi)}; commit`);
      const tidakDihitung = t("mengajar.baris.tidak_dihitung" as HleEvent, "learner", { locale: "id" });
      const lihat: string[] = [];
      try {
        bersih();
        const siswa0 = await masuk(asal, BOOT_SISWA, "BELAJAR");
        if (!c.expect(typeof siswa0 !== "string", String(siswa0))) return c.verdict("");
        const siswa = siswa0 as Komputer;
        const halaman = async (p: string) => (await siswa.halaman(p)).text();
        const tampil = (html: string) => /data-sertifikat-tampil="([0-9a-f-]{36})"/.exec(html)?.[1] ?? "none";
        const ditinjauHalaman = (html: string) => /data-ditinjau=""/.test(html);

        for (const kasus of ["a", "b", "c", "d", "e"] as const) {
          bersih();
          let s1 = "";
          try { s1 = psql(`select selftest.boot_attempt(true)`); } catch (e) { s1 = `!! ${String((e as Error).message).slice(0, 160)}`; }
          if (!c.expect(/^[0-9a-f-]{36}$/.test(s1), `(${kasus}) attempt 1 could not be made: ${s1}`)) continue;
          const tugas = psql(`select learning_assignment_id from public.assessment_sessions where id = ${lit(s1)}`);
          await halaman(`/belajar/${tugas}/sertifikat`);
          const c1 = psql(`select coalesce((select id::text from public.certificates where session_id = ${lit(s1)} and status = 'ISSUED'), 'none')`);
          if (!c.expect(/^[0-9a-f-]{36}$/.test(c1), `(${kasus}) attempt 1's certificate was not issued by its page: ${c1}`)) continue;
          let langkah = "";
          let s2 = "";
          try {
            if (kasus === "a") {
              izinkan(s1);
              psql(`do $$ begin perform selftest.as_user('${BOOT_SISWA.identitas}');
                perform public.start_learning_session((select assessment_assignment_id from public.assessment_sessions where id = ${lit(s1)}));
                perform selftest.as_owner(); end $$; select 'ok'`);
            } else if (kasus === "b") {
              izinkan(s1);
              s2 = psql(`select selftest.boot_attempt(true)`);
              timpa(s2);
            } else if (kasus === "e") {
              izinkan(s1);
              s2 = psql(`select selftest.boot_attempt(true)`);
            } else if (kasus === "c") {
              izinkan(s1);
              s2 = psql(`select selftest.boot_attempt(false)`);
            } else {
              timpa(s1);
            }
          } catch (e) { langkah = `!! ${String((e as Error).message).slice(0, 200)}`; }
          if (!c.expect(langkah === "", `(${kasus}) the later state could not be made: ${langkah}`)) continue;
          // (b) and (c) prove their case only if attempt 2 is finalised after attempt 1, so it is the result in force
          if (kasus === "b" || kasus === "c" || kasus === "e") {
            const urut = psql(`select (select status::text from public.assessment_sessions where id = ${lit(s2)}) || '|' ||
              ((select finalized_at from public.assessment_sessions where id = ${lit(s2)}) > (select finalized_at from public.assessment_sessions where id = ${lit(s1)}))::text`);
            if (!c.expect(urut === "FINALIZED|true", `(${kasus}) attempt 2 is not finalised after attempt 1 (${urut}), so it is not the result in force and the case proves nothing`)) continue;
          }
          const hal = await halaman(`/belajar/${tugas}/sertifikat`);
          const daftar = await halaman(`/belajar/sertifikat`);
          const shown = tampil(hal);
          lihat.push(`${kasus}: shows ${shown === c1 ? "attempt 1's" : shown}`);
          const apa = { a: "a retake open", b: "attempt 2 finalised and overridden", c: "attempt 2 finalised and not passed", d: "attempt 1's own sitting overridden", e: "attempt 2 finalised and passed on official evidence" }[kasus];
          if (kasus === "e") {
            const c2 = psql(`select coalesce((select id::text from public.certificates where session_id = ${lit(s2)} and status = 'ISSUED'), 'none')`);
            c.expect(/^[0-9a-f-]{36}$/.test(c2), `(e) ${apa}: attempt 2's certificate was not issued on load (issuance must be unchanged)`);
            c.expect(shown === c2 && c2 !== c1, `(e) ${apa}: the page shows «${shown}», not attempt 2's newly issued certificate (${c2})`);
            lihat[lihat.length - 1] = `e: shows ${shown === c2 ? "attempt 2's, issued on load" : shown}`;
          } else {
            c.expect(shown === c1, `(${kasus}) ${apa}: the chapter's certificate page shows «${shown}», not the certificate held (${c1})`);
          }
          if (kasus === "b") {
            c.expect(!ditinjauHalaman(hal) && !hal.includes(tidakDihitung), `(b) the held certificate carries a hint of attempt 2's override`);
          }
          if (kasus === "d") {
            // the tenant is clean for each case, so the list holds this one certificate: its state pill is the row's
            const pil = (daftar.match(/class="pin-pill[^"]*"/g) ?? []).length + (daftar.match(/data-tinjauan-tidak-terbaca=""/g) ?? []).length;
            c.expect(pil === 1, `(d) the list does not hold exactly the one certificate (${pil} state pills)`);
            const daftarDitinjau = /data-ditinjau=""/.test(daftar);
            c.expect(ditinjauHalaman(hal) === daftarDitinjau, `(d) the page (under review: ${ditinjauHalaman(hal)}) and the list (under review: ${daftarDitinjau}) disagree on the certificate's own state`);
          }
        }
      } finally {
        try { bersih(); } catch { /* the next run cleans */ }
      }
      return c.verdict(`the chapter's certificate page: the certificate held through each later state, a later official pass issued and shown (${lihat.join("; ")}); its own state as the list shows it`);
    },
  },  {
    id: "ARC-C209",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const bersih = () => psql(`begin; set local session_replication_role = replica;
        delete from public.evidence_class_overrides where reason like 'ARC-C209%';
        commit; select selftest.purge_certificates();`);
      const kata = (k: string) => t(k as HleEvent, "educator", { locale: "id" });
      const putusan = ["LULUS", "BELUM", "TIDAK_TENTU", "CAPAI", "BELUM_CAPAI"].map((k) => kata(`siklus.putusan.${k}`));
      const tidakDihitung = kata("mengajar.baris.tidak_dihitung");
      const alasanGerbang = kata("mengajar.murid1.gerbang");
      const lihat: string[] = [];
      try {
        bersih();
        const s1 = psql(`select selftest.boot_attempt(true)`);
        if (!c.expect(/^[0-9a-f-]{36}$/.test(s1), `the sitting could not be made: ${s1}`)) return c.verdict("");
        const [kelas, orang, inst] = psql(`select class_node_id || '|' || person_id || '|' || institution_id from public.assessment_sessions where id = ${lit(s1)}`).split("|");
        const guru0 = await masuk(asal, BOOT_GURU, `MENGAJAR:${inst}`);
        if (!c.expect(typeof guru0 !== "string", String(guru0))) return c.verdict("");
        const guru = guru0 as Komputer;
        // the group of the Uji Penguasaan in force, as drawn
        const kelompok = async () => {
          const html = await (await guru.halaman(`/mengajar/${kelas}/murid/${orang}`)).text();
          const i = html.indexOf("data-kelompok-uji");
          if (i < 0) return "";
          const j = html.indexOf("data-kesempatan-sebelumnya", i);
          return html.slice(i, j > 0 ? j : i + 4000).replace(/<[^>]+>/g, " ").replace(/&nbsp;| /g, " ").replace(/\s+/g, " ");
        };
        // the whole «Hasil resmi» section, as drawn (tags stripped), for a case that may draw a card instead of the group
        const halamanHasil = async () => {
          const html = await (await guru.halaman(`/mengajar/${kelas}/murid/${orang}`)).text();
          const i = html.indexOf('id="pin-murid-hasil"');
          const j = html.indexOf("</section>", i);
          return i < 0 ? "" : html.slice(i, j > 0 ? j : i + 6000).replace(/<[^>]+>/g, " ").replace(/&nbsp;|\u00a0/g, " ").replace(/\s+/g, " ");
        };
        const baris = (word: string) => new RegExp(`${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} · [0-9.,]+ ?% \\(target [0-9.,]+ ?%\\)`);

        const lulus = await kelompok();
        lihat.push(`passed: «${lulus.slice(0, 160)}»`);
        c.expect(baris(putusan[0]).test(lulus), `a certifying passed sitting in force does not read «${putusan[0]} · n% (target m%)»: «${lulus.slice(0, 300)}»`);

        psql(`begin; set local session_replication_role = replica; update public.assessment_results set safety_gate_passed = false where session_id = ${lit(s1)}; commit`);
        const gerbang = await kelompok();
        lihat.push(`gate missed: «${gerbang.slice(0, 160)}»`);
        c.expect(baris(putusan[1]).test(gerbang) && gerbang.includes(alasanGerbang),
          `a missed must-be-right question does not read «${putusan[1]} · n% (target m%)» with «${alasanGerbang}» on its own line: «${gerbang.slice(0, 300)}»`);

        // C-RW1 (Sharon 03:15Z): the same sitting on a non-official channel (INV-20), with NO override: no learner.result row
        // and no L-134 signal, so never «Tidak dapat dihitung»
        psql(`begin; set local session_replication_role = replica; update public.assessment_results set safety_gate_passed = true where session_id = ${lit(s1)};
          update public.assessment_sessions set evidence_class = 'PREVIEW' where id = ${lit(s1)}; commit`);
        const bukanResmi = await halamanHasil();
        lihat.push(`non-official: «${bukanResmi.slice(0, 160)}»`);
        c.expect(!bukanResmi.includes(tidakDihitung), `a non-official sitting in force with no override reads «${tidakDihitung}»: «${bukanResmi.slice(0, 300)}»`);
        c.expect(putusan.every((w) => !bukanResmi.includes(`${w} ·`)), `a non-official sitting in force carries a verdict line: «${bukanResmi.slice(0, 300)}»`);
        psql(`begin; set local session_replication_role = replica; update public.assessment_sessions set evidence_class = 'OFFICIAL' where id = ${lit(s1)}; commit`);

        psql(`begin; set local session_replication_role = replica;
          insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
          select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-C209 tidak dapat dihitung (uji)', s.person_id from public.assessment_sessions s where s.id = ${lit(s1)}; commit`);
        const timpa = await kelompok();
        lihat.push(`overridden: «${timpa.slice(0, 160)}»`);
        c.expect(timpa.includes(tidakDihitung), `an overridden sitting in force does not read «${tidakDihitung}»: «${timpa.slice(0, 300)}»`);
        const kataVonis = putusan.filter((w) => timpa.includes(w));
        c.expect(kataVonis.length === 0, `an overridden sitting in force carries a verdict word (${kataVonis.join(", ")}): «${timpa.slice(0, 300)}»`);
      } catch (e) {
        c.expect(false, `threw: ${String((e as Error).message).slice(0, 300)}`);
      } finally {
        try { bersih(); } catch { /* the next run cleans */ }
      }
      return c.verdict(`the teacher's record, word first by the sitting's purpose: ${lihat.join("; ")}`);
    },
  },
];
