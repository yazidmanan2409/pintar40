/**
 * AR-79 · AR-A (certificates: three facts, one state). Ruling 96; the plan's §2 AR-A; Daisy's ARA-KATA.md (ux-1
 * 44b09b05); Sharon's AUDIT79-J7-1 (31a7bc94) and her CI-1b carry (the screen's unknown-review read).
 *
 * RED FIRST: every check below states what AR-A must make true, and fails on main a72203d8 before the fix.
 *
 *   ARA-K01  static: the words and the one authority, read from src/
 *   ARA-A01  the running app, on one sealed bootstrap certificate taken through its states:
 *            L-44/L-16  a certifying pass that can never certify (its evidence made non-OFFICIAL) promises nothing
 *            L-86       the issued page links its check page
 *            L-103      the A4 preview is out of the accessibility tree
 *            L-68       under review, nothing on the learner's page says «masih berlaku»
 *            three facts (ruling 96): the learner's read carries the original count, counts only
 *            unknown review (Sharon's carry): a failed review read never shows «Berlaku» in the list
 *            L-108, L-70, L-109  the admin panel: its heading, the recalculation, the confirmed line naming whose
 *            L-106      after a reissue the holder's «Lihat sertifikat» and «Buka sertifikat yang baru» open her own new one
 *            L-66       a later sitting on the chapter keeps the certificate's title in the list
 *            L-82       Siapkan's certificate step says «lulus Uji Penguasaan»
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { Komputer } from "./bob29.test";
import { tersusun } from "./konteks-uji";
import { BOOT_ADMIN, BOOT_SISWA, GURU, bersihkan, dunia, formDengan, masuk, muat, terbitkan, type Dunia } from "./c1w-layar.test";
import { t, type HleEvent, type Locale } from "../src/lib/hle";

const kata = (k: string, l: Locale, untuk: "learner" | "staff" | "educator" = "learner") => t(k as HleEvent, untuk, { locale: l });
const ada = (k: string, l: Locale = "id") => { const v = kata(k, l); return v !== k && v !== "—"; };
const baca = (root: string, f: string) => { try { return readFileSync(join(root, f), "utf8"); } catch { return ""; } };
const teks = (html: string) => tersusun(html).replace(/<!-- -->/g, "").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ")
  .replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const ke = (r: Response) => (r.headers.get("location") ?? "").replace(/&amp;/g, "&");
const BOOT = "(select id from public.institutions where official_evidence_purpose = 'D1_ENGINEERING_BOOTSTRAP')";
const HALAMAN = "src/app/belajar/[tugas]/sertifikat/page.tsx";
const DAFTAR = "src/app/belajar/sertifikat/page.tsx";
const PANEL = "src/app/konfigurasi/sertifikat/page.tsx";

export const araTests: SelfTest[] = [
  {
    id: "ARA-K01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // L-68 + Daisy's check text: the check sentence is the same in every state and never claims validity
      for (const l of ["id", "en"] as const) {
        c.expect(!/masih berlaku|still valid/i.test(kata("sertifikat.periksa.arti", l)), `L-68: sertifikat.periksa.arti (${l}) still claims validity: «${kata("sertifikat.periksa.arti", l)}»`);
      }
      // L-82: Siapkan's certificate line names the verdict, not «capaian»
      c.expect(/lulus Uji Penguasaan/.test(kata("mengajar.instrumen.sertifikat.arti", "id", "educator")) && !/memenuhi capaian/.test(kata("mengajar.instrumen.sertifikat.arti", "id", "educator")),
        `L-82: mengajar.instrumen.sertifikat.arti is «${kata("mengajar.instrumen.sertifikat.arti", "id", "educator")}»`);
      // L-70: the reissue table never says «never recalculated»; the recalculated line exists
      c.expect(!/tidak pernah dihitung ulang/.test(kata("sertifikat.ganti.hasil_arti", "id", "staff")), "L-70: sertifikat.ganti.hasil_arti still says «tidak pernah dihitung ulang»");
      c.expect(ada("sertifikat.ganti.hasil_dihitung_ulang"), "L-70: no sertifikat.ganti.hasil_dihitung_ulang");
      // L-108: the panel's heading is the certificate's, not «Cabut sertifikat»
      c.expect(ada("sertifikat.panel.judul") && baca(repoRoot, PANEL).includes("sertifikat.panel.judul"), "L-108: the panel has no heading of its own (sertifikat.panel.judul)");
      // L-109: the decided line names whose certificate
      for (const k of ["config.tinjau_sertifikat.ok_konfirmasi", "config.tinjau_sertifikat.ok_cabut"]) {
        c.expect(kata(k, "id", "staff").includes("{nomor}") && kata(k, "id", "staff").includes("{nama}"), `L-109: ${k} names no {nomor} ({nama}): «${kata(k, "id", "staff")}»`);
      }
      // L-44 / L-16: the certificate page follows the one authority, and its two new states have words
      c.expect(/keadaanSertifikat\(/.test(baca(repoRoot, HALAMAN)), `L-44: ${HALAMAN} does not read keadaanSertifikat`);
      for (const k of ["sertifikat.tidak_ada.judul", "sertifikat.tidak_ada.arti", "sertifikat.belum.arti"]) c.expect(ada(k), `L-44/L-16: no ${k}`);
      // L-66: the list maps each certificate through its own sitting, never the latest begun one
      c.expect(!/cycleState\([^)]*\)[\s\S]{0,80}post_session/.test(baca(repoRoot, DAFTAR)), `L-66: ${DAFTAR} still maps certificates through cycleState().post_session`);
      // Sharon's CI-1b carry: the list's review read has three states, never a default of false
      c.expect(/tinjauanDariBacaan\(/.test(baca(repoRoot, DAFTAR)) && !/\(\) => false\)/.test(baca(repoRoot, DAFTAR)),
        `unknown review: ${DAFTAR} reads the review with a default of false (a failed read shows «Berlaku»)`);
      // L-86, L-103, L-106: the words exist
      for (const k of ["sertifikat.buka_periksa", "sertifikat.a4.judul", "sertifikat.menggantikan"]) c.expect(ada(k), `no ${k}`);
      // three facts (ruling 96): the learner's lines exist
      for (const k of ["sertifikat.fakta.terbit", "sertifikat.fakta.dihitung_ulang", "sertifikat.fakta.dikonfirmasi"]) c.expect(ada(k), `three facts: no ${k}`);
      return c.verdict("AR-A's words and its one authority: the check sentence claims no validity (L-68), Siapkan says «lulus Uji Penguasaan» (L-82), "
        + "the reissue table never says «never recalculated» (L-70), the panel has its own heading (L-108), the decided line names whose (L-109), the certificate "
        + "page reads keadaanSertifikat (L-44/L-16), the list maps each certificate through its own sitting (L-66) and reads the review in three states");
    },
  },
  {
    id: "ARA-A01",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const bersih = () => psql(`begin; set local session_replication_role = replica;
        delete from public.certificate_reviews where institution_id in ${BOOT};
        delete from public.key_corrections where institution_id in ${BOOT} and reason like 'ARA-A01%';
        delete from public.evidence_class_overrides where reason like 'ARA-A01%';
        delete from public.attempt_requests where reason like 'ARA-A01%';
        commit; select selftest.purge_certificates();`);
      const inst = psql(`select id from public.institutions where official_evidence_purpose = 'D1_ENGINEERING_BOOTSTRAP'`);
      const adminOrang = `(select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'boot-admin@bootstrap.pintar.test')`;
      try {
        bersih();
        const siswa0 = await masuk(asal, BOOT_SISWA, "BELAJAR");
        if (!c.expect(typeof siswa0 !== "string", String(siswa0))) return c.verdict("");
        const siswa = siswa0 as Komputer;
        const halaman = async (p: string) => (await siswa.halaman(p)).text();

        // ---- L-44 / L-16: a certifying pass whose evidence is not OFFICIAL can never be certified; the page promises nothing
        const s0 = psql(`select selftest.boot_attempt(true)`);
        // written past the guards (an integrity reviewer's act in the product), as the other fixtures here are
        psql(`begin; set local session_replication_role = replica;
          insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
          select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARA-A01 bukti tidak resmi (uji)', ${adminOrang} from public.assessment_sessions s where s.id = ${lit(s0)}; commit`);
        c.expect(psql(`select count(*) from public.official_sessions where id = ${lit(s0)}`) === "0", "L-44 fixture: the sitting is still OFFICIAL after the override");
        const t0 = psql(`select learning_assignment_id from public.assessment_sessions where id = ${lit(s0)}`);
        const h0 = teks(await halaman(`/belajar/${t0}/sertifikat`));
        c.expect(!/disiapkan|akan muncul/i.test(h0) && h0.includes(kata("sertifikat.tidak_ada.judul", "id")),
          `L-44/L-16: a pass that can never be certified still promises a certificate: «${h0.slice(h0.indexOf("Semua sertifikat"), h0.indexOf("Semua sertifikat") + 300)}»`);
        c.expect(psql(`select count(*) from public.certificates where session_id = ${lit(s0)}`) === "0", "L-44: a non-OFFICIAL pass was issued a certificate");
        bersih();

        // ---- one sealed certificate (the product's own functions; the page issues it at the official school)
        const s1 = psql(`select selftest.boot_attempt(true)`);
        const t1 = psql(`select learning_assignment_id from public.assessment_sessions where id = ${lit(s1)}`);
        await halaman(`/belajar/${t1}/sertifikat`);
        const cert = psql(`select id from public.certificates where session_id = ${lit(s1)} and status = 'ISSUED'`);
        if (!c.expect(/^[0-9a-f-]{36}$/.test(cert), "the bootstrap certificate was not issued on the page visit")) return c.verdict("");
        const fakta = JSON.parse(psql(`select row_to_json(t) from (select c.certificate_number as nomor, c.verification_token as token, s.name_as_issued as nama
            from public.certificates c join public.certificate_identity_snapshots s on s.id = c.snapshot_id where c.id = ${lit(cert)}) t`)) as { nomor: string; token: string; nama: string };

        // ---- L-86: the issued page links its check page; L-103: the A4 preview is out of the accessibility tree
        const terbit = tersusun(await halaman(`/belajar/${t1}/sertifikat`));
        c.expect(new RegExp(`<a [^>]*href="[^"]*/verifikasi/${fakta.token.replace(/[-_]/g, "[-_]")}"`).test(terbit), "L-86: the issued page does not link its check page");
        const pratinjau = /<[^>]+data-a4[^>]*>/.exec(terbit)?.[0] ?? /<[^>]+class="[^"]*pin-sheet[^"]*"[^>]*>/.exec(terbit)?.[0] ?? "";
        c.expect((terbit.match(/<h1\b/g) ?? []).length === 1 || /aria-hidden="true"/.test(pratinjau),
          `L-103: the A4 preview is read by the screen reader (${(terbit.match(/<h1\b/g) ?? []).length} h1)`);

        // ---- three facts (ruling 96): the learner's read carries the original count, counts only (R-h)
        const sesi = siswa.sesi();
        if (c.expect(!!sesi && !!ctx.supabaseUrl && !!ctx.supabaseAnonKey, "no learner session for the REST read")) {
          const r = await fetch(`${ctx.supabaseUrl}/rest/v1/rpc/hasil_koreksi_saya`, { method: "POST",
            headers: { apikey: ctx.supabaseAnonKey!, authorization: `Bearer ${sesi!.access}`, "content-type": "application/json" }, body: JSON.stringify({ p_session: s1 }) });
          const j = await r.json() as Record<string, unknown>;
          c.expect(r.ok && typeof j === "object" && j !== null && "asli" in j, `three facts: the learner's read has no original count: ${JSON.stringify(j).slice(0, 200)}`);
          c.expect(!/penguasaan|mastery|pass_mark|alasan/.test(JSON.stringify(j)), `three facts: the certifying read discloses more than counts: ${JSON.stringify(j).slice(0, 200)}`);
        }

        // ---- under review (C1W-A02's fixture: a confirmed correction and an open review)
        psql(`do $$ declare v_s uuid := ${lit(s1)}; v_c uuid := ${lit(cert)}; v_r uuid; v_k uuid; v_item uuid; begin
            select id into v_r from public.assessment_results where session_id = v_s and supersedes_result_id is null;
            select p.item_id into v_item from public.presented_items p where p.session_id = v_s order by p.position limit 1;
            set local session_replication_role = replica;
            insert into public.key_corrections (institution_id, line_root_course_id, asked_item_id, item_id, course_id, release_id, question_digest, key_before, key_after,
                                                reason, proposed_by_person_id, status, decided_at, decided_by_person_id)
            select ${lit(inst)}, r.course_id, v_item, v_item, r.course_id, r.id, 'x', '{A}', '{B}', 'ARA-A01 kunci tertukar', ${adminOrang}, 'CONFIRMED', now(),
                   (select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'boot-kaprodi@bootstrap.pintar.test')
              from public.assessment_sessions s join public.plp_releases r on r.id = s.plp_release_id where s.id = v_s returning id into v_k;
            insert into public.certificate_reviews (certificate_id, institution_id, session_id, opened_by_result_id, previous_result_id, key_correction_id)
            values (v_c, ${lit(inst)}, v_s, v_r, v_r, v_k);
          end $$`);
        // L-68: nothing on the learner's page says it is still valid while it is reviewed
        const d1 = teks(await halaman(`/belajar/${t1}/sertifikat`));
        c.expect(!/masih berlaku/.test(d1), "L-68: under review, the learner's page says «masih berlaku»");
        // Sharon's carry: a failed review read (EXECUTE revoked while the list renders) never shows «Berlaku»
        const hibah = psql(`select coalesce(string_agg(a.privilege_type, ','), '') from pg_proc p, aclexplode(p.proacl) a
            where p.oid = 'public.sertifikat_saya_ditinjau(uuid)'::regprocedure and a.grantee = 'authenticated'::regrole`);
        psql(`revoke execute on function public.sertifikat_saya_ditinjau(uuid) from authenticated`);
        let daftarGagal = "", halamanGagal = "";
        try {
          daftarGagal = teks(await halaman(`/belajar/sertifikat`));
          halamanGagal = tersusun(await halaman(`/belajar/${t1}/sertifikat`));
        } finally {
          if (hibah.includes("EXECUTE")) psql(`grant execute on function public.sertifikat_saya_ditinjau(uuid) to authenticated`);
        }
        c.expect(!/\bBerlaku\b/.test(daftarGagal.slice(daftarGagal.indexOf("lewat tautannya sendiri."))), "unknown review: with the review read failing, the list says «Berlaku»");
        // Sharon §11(1)(a)/(b): the certificate page decides from the same three states: the quiet line on screen and no
        // state banner; the print keeps CI-1b's review line under TIDAK_TAHU
        c.expect(daftarGagal.includes(kata("sertifikat.status.tidak_terbaca", "id")), "unknown review: the list row has no quiet line in place of the pill");
        c.expect(teks(halamanGagal).includes(kata("sertifikat.status.tidak_terbaca", "id")) && !/data-ditinjau=""/.test(halamanGagal),
          "unknown review: the certificate page does not say its state cannot be shown, or claims one");
        c.expect(/<p [^>]*class="[^"]*pin-noprint[^"]*"[^>]*data-tinjauan-tidak-terbaca/.test(halamanGagal), "unknown review: the quiet line would print");
        c.expect(/data-cetak-ditinjau=""/.test(halamanGagal), "unknown review: the print lost CI-1b's review line (it must not fail open)");

        // ---- the admin panel: L-108 heading, L-70 the recalculation, then L-109 the confirmed line
        const admin0 = await masuk(asal, BOOT_ADMIN, `MENGELOLA:${inst}`);
        if (!c.expect(typeof admin0 !== "string", String(admin0))) return c.verdict("");
        const admin = admin0 as Komputer;
        const p1 = tersusun(await (await admin.halaman(`/konfigurasi/sertifikat?pilih=${cert}`)).text());
        const judul = teks(/<h2 id="pin-cabut-judul">[\s\S]*?<\/h2>/.exec(p1)?.[0] ?? /<section class="pin-sec" id="cabut"[\s\S]*?<h2[^>]*>[\s\S]*?<\/h2>/.exec(p1)?.[0] ?? "");
        c.expect(!judul.startsWith("Cabut sertifikat") && judul.includes(fakta.nomor), `L-108: the panel's heading is «${judul}»`);
        c.expect(!teks(p1).includes("tidak pernah dihitung ulang"), "L-70: the panel says «tidak pernah dihitung ulang» while the certificate is reviewed after a recalculation");
        const s2 = await (await admin.halaman("/konfigurasi/sertifikat")).text();
        const ft = formDengan(s2, 'name="tinjauan"', { alasan: "ARA-A01: hasilnya tetap di atas target.", keputusan: "CONFIRMED" });
        if (c.expect(typeof ft !== "string", `the review's form: ${ft}`)) {
          const r1 = await admin.kirim("/konfigurasi/sertifikat", { form: ft as Record<string, string> });
          const s3 = teks(await (await admin.halaman(ke(r1).replace(asal, ""))).text());
          const baris = (s3.match(/✓[^.]*\./) ?? [""])[0];
          c.expect(baris.includes(fakta.nomor) && baris.includes(fakta.nama), `L-109: the confirmed line names no number and name: «${baris.slice(0, 120)}»`);
        }

        // ---- L-106: a reissue (the replacement written past the guards, as CI1B-A01 does); the holder's links open her own new one
        const pengganti = JSON.parse(psql(`begin; set local session_replication_role = replica;
          with b as (insert into public.certificates (session_id, person_id, institution_id, snapshot_id, certificate_number, verification_token, status, issued_at, issued_at_iso,
              canonical_payload, signature, key_version, supersedes_certificate_id, institution_as_issued, course_subject_as_issued, course_title_as_issued, language_as_issued)
            select session_id, person_id, institution_id, snapshot_id, certificate_number || 'ARA', replace(replace(rtrim(encode(gen_random_bytes(32), 'base64'), '='), '+', '-'), '/', '_'),
                   'ISSUED', now() + interval '1 minute', to_char((now() + interval '1 minute') at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), canonical_payload, signature, key_version, id,
                   institution_as_issued, course_subject_as_issued, course_title_as_issued, language_as_issued
              from public.certificates where id = ${lit(cert)} returning id, certificate_number)
          select row_to_json(b) from b;
          update public.certificates set status = 'SUPERSEDED' where id = ${lit(cert)}; commit;`).split("\n").find((l) => l.startsWith("{")) ?? "{}") as { id: string; certificate_number: string };
        const hasil = tersusun(await halaman(`/belajar/${t1}/hasil`));
        const lihat = /<a [^>]*href="([^"]+)"[^>]*>(?:(?!<\/a>)[\s\S])*?Lihat sertifikat/.exec(hasil)?.[1] ?? "";
        const dibuka = lihat ? teks(await halaman(lihat.replace(asal, ""))) : "";
        c.expect(dibuka.includes(pengganti.certificate_number) && !dibuka.includes(kata("sertifikat.digantikan.buka", "id")),
          `L-106: after a reissue «Lihat sertifikat» (${lihat}) opens the replaced certificate, not ${pengganti.certificate_number}`);
        const lama = tersusun(await halaman(`/belajar/${t1}/sertifikat`));
        const bukaBaru = /<a [^>]*href="([^"]+)"[^>]*>(?:(?!<\/a>)[\s\S])*?Buka sertifikat yang baru/.exec(lama)?.[1] ?? "";
        c.expect(!bukaBaru.includes("/verifikasi/"), `L-106: «Buka sertifikat yang baru» goes to the public check (${bukaBaru}), not the holder's own new certificate`);
        bersih();

        // ---- L-66: a later sitting on the same chapter; the earned certificate keeps its title in the list
        const s3 = psql(`select selftest.boot_attempt(true)`);
        const t3 = psql(`select learning_assignment_id from public.assessment_sessions where id = ${lit(s3)}`);
        await halaman(`/belajar/${t3}/sertifikat`);
        const judulBab = psql(`select coalesce(c.course_title_as_issued, '') from public.certificates c where c.session_id = ${lit(s3)} and c.status = 'ISSUED'`);
        const barisDaftar = async () => { const l = teks(await halaman(`/belajar/sertifikat`)); const i = l.indexOf("lewat tautannya sendiri."); return l.slice(i + 24, i + 24 + 200).trim(); };
        const sebelumUlang = await barisDaftar();
        let ulang = "";
        psql(`begin; set local session_replication_role = replica;
          insert into public.attempt_requests (institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, reason, status, decided_by_person_id, decided_at)
          select s.institution_id, s.person_id, s.assessment_assignment_id, s.id, ${adminOrang}, 'ARA-A01 satu kesempatan lagi (uji)', 'APPROVED',
                 (select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'boot-kaprodi@bootstrap.pintar.test'), now()
            from public.assessment_sessions s where s.id = ${lit(s3)}; commit`);
        // an OPEN retake (L-66: «while a retake is open»): started by the learner through the product, not finished
        try { ulang = psql(`do $$ begin perform selftest.as_user('boot-siswa@bootstrap.pintar.test');
            perform public.start_learning_session((select assessment_assignment_id from public.assessment_sessions where id = ${lit(s3)}));
            perform selftest.as_owner(); end $$; select 'ok'`); } catch (e) { ulang = `!! ${String((e as Error).message).slice(0, 160)}`; }
        if (c.expect(!ulang.startsWith("!!"), `L-66: the later sitting could not be made: ${ulang}`)) {
          const sesudahUlang = await barisDaftar();
          c.expect(judulBab.length > 0 && sesudahUlang.includes(judulBab), `L-66: with a retake open, the list row lost its title «${judulBab}»: «${sesudahUlang.slice(0, 160)}»`);
          c.expect(sesudahUlang === sebelumUlang, `L-66: opening a retake changed the earned certificate's row: «${sebelumUlang.slice(0, 120)}» → «${sesudahUlang.slice(0, 120)}»`);
        }

        // ---- L-82: Siapkan's certificate step, a package that fits the class chosen (c1w-layar's world, through the product's own functions)
        muat(ctx.repoRoot);
        let d0: Dunia | string;
        try { const tag = `a${(Date.now() % 1000000).toString(36)}`; d0 = dunia(tag, `C1W layar ARA ${tag}`); } catch (e) { d0 = `dunia threw: ${String((e as Error).message).slice(0, 300)}`; }
        if (c.expect(typeof d0 !== "string", `L-82: the world: ${d0}`)) {
          const d = d0 as Dunia;
          let rel = "";
          try { rel = terbitkan(d.course); } catch (e) { rel = `!! ${String((e as Error).message).slice(0, 300)}`; }
          c.expect(!rel.startsWith("!!"), `L-82: the package could not be published: ${rel}`);
          const guru0 = await masuk(asal, GURU, `MENGAJAR:${d.inst}`);
          if (c.expect(typeof guru0 !== "string", String(guru0))) {
            const sp = teks(await (await (guru0 as Komputer).halaman(`/mengajar/${d.kelas}/siapkan?terbitan=${rel}`)).text());
            c.expect(sp.includes(kata("mengajar.instrumen.sertifikat", "id", "educator")), `L-82: Siapkan's certificate step did not render (kelas ${d.kelas}, terbitan ${rel})`);
            c.expect(!sp.includes("bila murid memenuhi capaian") && sp.includes("lulus Uji Penguasaan"), "L-82: Siapkan's certificate step still says «bila murid memenuhi capaian»");
          }
        }
        return c.verdict("AR-A in the running app: a pass that can never be certified promises nothing (L-44/L-16); the issued page links its check page (L-86) and "
          + "its A4 preview is out of the accessibility tree (L-103); the learner's read carries the original count, counts only (ruling 96); under review nothing "
          + "says «masih berlaku» (L-68) and a failed review read never shows «Berlaku» (Sharon's carry); the panel has the certificate's heading (L-108), never «tidak "
          + "pernah dihitung ulang» (L-70), and its confirmed line names whose (L-109); after a reissue the holder's links open her own new one (L-106); a later "
          + "sitting keeps the title in the list (L-66); Siapkan says «lulus Uji Penguasaan» (L-82)");
      } finally {
        bersih();
        bersihkan();
      }
    },
  },
];
