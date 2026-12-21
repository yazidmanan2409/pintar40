/**
 * AR-79 · S3b · S3B-U07b: THE TYPED REASON OF A CERTIFICATE ACT IS NOT LEFT IN THE TAB (Sharon's binding condition 3, found by Z-UX's walk of 381459fb6).
 * S3B-U07 reads the SOURCE (SimpanIsian is mounted outside the ISSUED branch); it never looked at the storage after a success, so it passed while the entry stayed.
 * This test drives a REAL BROWSER (Chromium) through the running app as the school's admin: it presses «Cabut» to success and the reissue to success, and reads
 * sessionStorage; it also makes a refusal and checks that what was typed comes back once and is then gone.
 *
 *   S3B-U07b  after a successful revoke and after a successful reissue the tab holds no «pintar:isian:» entry; after a refused reissue the typed reason is back in its field once,
 *             and a reload does not bring it back again.
 */
import { randomBytes } from "node:crypto";
import { chromium } from "playwright";
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { BOOT_ADMIN, BOOT_SISWA, masuk, muat } from "./c1w-layar.test";
import type { Komputer } from "./bob29.test";

const BOOT = "(select id from public.institutions where official_evidence_purpose = 'D1_ENGINEERING_BOOTSTRAP')";

export const s3bSimpanTests: SelfTest[] = [{
  id: "S3B-U07b",
  requires: ["app", "network", "db"],
  run: async (ctx) => {
    const c = new Checks();
    const asal = ctx.appUrl!;
    muat(ctx.repoRoot);
    const catatan: string[] = [];
    const bersih = () => psql(`begin; set local session_replication_role = replica;
      delete from public.certificate_reviews where institution_id in ${BOOT};
      commit; select selftest.purge_certificates();`);
    const inst = psql(`select id from public.institutions where official_evidence_purpose = 'D1_ENGINEERING_BOOTSTRAP'`);
    const peramban = await chromium.launch();
    try {
      bersih();
      // one certificate, issued by the learner's own page visit as the school does (the product's function)
      const buatSertifikat = async (): Promise<string | null> => {
        const s = psql(`select selftest.boot_attempt(true)`);
        const t = psql(`select learning_assignment_id from public.assessment_sessions where id = ${lit(s)}`);
        const siswa = await masuk(asal, BOOT_SISWA, "BELAJAR");
        if (typeof siswa === "string") { catatan.push(`learner sign-in: ${siswa}`); return null; }
        const r = await (siswa as Komputer).halaman(`/belajar/${t}/sertifikat`);
        let cert = "";
        for (let i = 0; i < 12 && !/^[0-9a-f-]{36}$/.test(cert); i++) {
          cert = psql(`select id from public.certificates where session_id = ${lit(s)} and status = 'ISSUED'`);
          if (!/^[0-9a-f-]{36}$/.test(cert)) { await new Promise((r) => setTimeout(r, 1000)); await (siswa as Komputer).halaman(`/belajar/${t}/sertifikat`); }
        }
        if (!/^[0-9a-f-]{36}$/.test(cert)) catatan.push(`no certificate: sitting ${s}, assignment ${t}, page ${r.status}, certificates of the sitting: ${psql(`select coalesce(string_agg(status::text, ','), 'none') from public.certificates where session_id = ${lit(s)}`)}`);
        return /^[0-9a-f-]{36}$/.test(cert) ? cert : null;
      };
      const bukaAdmin = async () => {
        const admin = await masuk(asal, BOOT_ADMIN, `MENGELOLA:${inst}`);
        if (typeof admin === "string") throw new Error(admin);
        const konteks = await peramban.newContext({ viewport: { width: 1280, height: 900 } });
        await konteks.addCookies([...(admin as Komputer).kue].map(([name, value]) => ({ name, value, url: asal })));
        return konteks;
      };
      const kunciIsian = (p: import("playwright").Page) => p.evaluate(() => Object.keys(window.sessionStorage).filter((k) => k.startsWith("pintar:isian:")));

      // ---- A: the revoke, pressed to success
      const certA = await buatSertifikat();
      if (!c.expect(certA !== null, "no certificate could be issued for the revoke case")) return c.verdict("");
      {
        const konteks = await bukaAdmin();
        const p = await konteks.newPage();
        await p.goto(`${asal}/konfigurasi/sertifikat?pilih=${certA}`);
        await p.locator(`#cabut-${certA} textarea[name="alasan"]`).fill("Uji S3b: alasan pencabutan yang diketik");
        await p.locator(`#cabut-${certA} button.pin-bahaya`).click();
        await p.locator(`#cabut-${certA} button.pin-bahaya-pasti`).click();
        await p.waitForURL(/hasil=ok/, { timeout: 20000 });
        await p.waitForTimeout(1500);
        const sisa = await kunciIsian(p);
        catatan.push(`revoke to success: url ${p.url().replace(asal, "")}; entries left: ${JSON.stringify(sisa)}`);
        c.expect(sisa.length === 0, `after a revoke pressed to success the tab still holds ${JSON.stringify(sisa)} (the typed reason)`);
        await konteks.close();
      }
      bersih();

      // ---- B: the reissue: a refusal (the reason too short) brings the typed value back once; then a success leaves nothing
      const certB = await buatSertifikat();
      if (!c.expect(certB !== null, "no certificate could be issued for the reissue case")) return c.verdict("");
      psql(`update public.persons set display_name = display_name || ' (diubah)' where id = (select person_id from public.certificates where id = ${lit(certB!)})`);
      {
        const konteks = await bukaAdmin();
        const p = await konteks.newPage();
        await p.goto(`${asal}/konfigurasi/sertifikat?pilih=${certB}`);
        const ada = await p.locator(`#ganti-${certB}`).count();
        if (!c.expect(ada === 1, "the reissue form is not drawn (the record and the certificate do not differ in the fixture)")) return c.verdict("");
        // refusal: too short
        await p.locator(`#ganti-${certB} textarea[name="alasan"]`).fill("pendek");
        await p.locator(`#ganti-${certB} button[type="submit"]`).click();
        await p.waitForURL(/hasil=gagal/, { timeout: 20000 });
        await p.waitForTimeout(1500);
        const kembali = await p.locator(`#ganti-${certB} textarea[name="alasan"]`).inputValue();
        catatan.push(`reissue refused: url ${p.url().replace(asal, "")}; field after: «${kembali}»`);
        c.expect(kembali === "pendek", `after a refused reissue the typed reason did not come back (the field holds «${kembali}»)`);
        await p.reload();
        await p.waitForTimeout(800);
        const sesudahMuat = await p.locator(`#ganti-${certB} textarea[name="alasan"]`).inputValue();
        c.expect(sesudahMuat === "", `after a reload the typed reason comes back a second time («${sesudahMuat}»)`);
        // success
        await p.locator(`#ganti-${certB} textarea[name="alasan"]`).fill("Uji S3b: alasan penerbitan ulang yang cukup panjang");
        await p.locator(`#ganti-${certB} button[type="submit"]`).click();
        await p.waitForURL(/hasil=ok/, { timeout: 30000 });
        await p.waitForTimeout(1500);
        const sisa = await kunciIsian(p);
        catatan.push(`reissue to success: url ${p.url().replace(asal, "")}; entries left: ${JSON.stringify(sisa)}`);
        c.expect(sisa.length === 0, `after a reissue pressed to success the tab still holds ${JSON.stringify(sisa)} (the typed reason)`);
        await konteks.close();
      }
    } finally {
      await peramban.close();
      try { bersih(); } catch { /* the next run clears it */ }
      process.stdout.write(`S3B-U07b notes: ${catatan.join(" | ")}\n`);
    }
    return c.verdict("in a real browser as the school's admin: after a revoke pressed to success and after a reissue pressed to success the tab holds no «pintar:isian:» entry; after a refused reissue the typed reason is back in its field once and a reload does not bring it back again");
  },
}];
