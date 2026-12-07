/**
 * AR-79 · AR-C row 5, Sharon's D5-1 (her record 6516d5a9, 12:24Z): THE UJI PENGUASAAN BLOCK FOLLOWS THE RESULT PAGE
 * EXACTLY, FOR THE SAME SITTING IN FORCE. Never a «Baca lagi» list drawn from a sitting the record does not count, and
 * never a different state from the result page.
 *
 *   ARC-C506  the running app, on the bootstrap learner, with attempt 1 (certifying, not passed) the result in force:
 *             (a) official evidence: the result page lists sections to read again, and the chapter page and /peta each
 *                 draw the «Saran dari Uji Penguasaan, Kesempatan ke-1» block with exactly the result page's sections,
 *                 in its order; the Pemetaan Awal block beside it shows no «Sudah kuat»;
 *             (b) the sitting in force set aside (an integrity review's override, OFFICIAL → SYNTHETIC; L-134);
 *             (c) a non-official channel (the sitting's own evidence class SYNTHETIC, with no override);
 *             in (b) and (c) the chapter page and /peta show exactly the sections the result page shows for that sitting
 *             (none where it shows none), never a list of their own.
 *             /peta exists only once the chapter's Pemetaan Awal is finalised (its own rule, unchanged). The bootstrap
 *             chapter has no Pemetaan Awal, so there /peta must answer «Halaman ini tidak ada» and is checked like the
 *             chapter page only in a world that has one; /peta draws the same two components with the same reads, which
 *             ARC-C501 and ARC-C504 pin from source.
 *             RESTATED (row 5b, C-R5-1): in (b) the result page says «Tidak dapat dihitung» and in (c) «Tidak ada hasil
 *             resmi», each with its meaning and never «Belum lulus»; the home, «Apa berikutnya» and Hasil Belajar say the
 *             same word (siklus.putusan.<state>); the certificate page says there is no certificate and promises none.
 *             Each case from a clean bootstrap tenant, written past the guards and removed.
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { Komputer } from "./bob29.test";
import { BOOT_SISWA, masuk } from "./c1w-layar.test";
import { t, type HleEvent } from "../src/lib/hle";

const BOOT = "(select id from public.institutions where official_evidence_purpose = 'D1_ENGINEERING_BOOTSTRAP')";
const ADMIN = `(select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'boot-admin@bootstrap.pintar.test')`;

/** The sections a page's Uji Penguasaan recommendation lists, in order (data-baca-kode inside data-saran="penguasaan"). */
export function barisSaran(html: string): string[] | null {
  const i = html.indexOf('data-saran="penguasaan"');
  if (i < 0) return null;
  const akhir = html.indexOf("</section>", i);
  const blok = html.slice(i, akhir < 0 ? undefined : akhir);
  return [...blok.matchAll(/data-baca-kode="([^"]+)"/g)].map((m) => m[1]);
}

/** The sections the result page lists to read again, in order (every data-baca-kode on the page). */
export function barisHasil(html: string): string[] {
  return [...html.matchAll(/data-baca-kode="([^"]+)"/g)].map((m) => m[1]);
}

/** The Pemetaan Awal block's markup (data-saran="pemetaan"), or "" when it is not drawn. */
function blokPemetaan(html: string): string {
  const i = html.indexOf('data-saran="pemetaan"');
  if (i < 0) return "";
  const akhir = html.indexOf("</section>", i);
  return html.slice(i, akhir < 0 ? undefined : akhir);
}

export const arcC5AppTests: SelfTest[] = [
  {
    id: "ARC-C506",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const bersih = () => psql(`begin; set local session_replication_role = replica;
        delete from public.evidence_class_overrides where reason like 'ARC-C506%';
        delete from public.certificate_reviews where institution_id in ${BOOT};
        commit; select selftest.purge_certificates();`);
      const sisihkan = (sesi: string) => psql(`begin; set local session_replication_role = replica;
        insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
        select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-C506 disisihkan (uji)', ${ADMIN} from public.assessment_sessions s where s.id = ${lit(sesi)}; commit`);
      const tidakResmi = (sesi: string) => psql(`begin; set local session_replication_role = replica;
        update public.assessment_sessions set evidence_class = 'SYNTHETIC' where id = ${lit(sesi)}; commit`);
      const kembalikan = (sesi: string) => psql(`begin; set local session_replication_role = replica;
        update public.assessment_sessions set evidence_class = 'OFFICIAL' where id = ${lit(sesi)}; commit`);
      const kuat = t("map.tier.KUAT" as HleEvent, "learner", { locale: "id" });
      const lihat: string[] = [];
      let sesiResmiDiubah = "";
      try {
        bersih();
        const siswa0 = await masuk(asal, BOOT_SISWA, "BELAJAR");
        if (!c.expect(typeof siswa0 !== "string", String(siswa0))) return c.verdict("");
        const siswa = siswa0 as Komputer;
        const halaman = async (p: string) => (await siswa.halaman(p)).text();

        for (const kasus of ["a", "b", "c"] as const) {
          bersih();
          let s1 = "";
          try { s1 = psql(`select selftest.boot_attempt(false)`); } catch (e) { s1 = `!! ${String((e as Error).message).slice(0, 160)}`; }
          if (!c.expect(/^[0-9a-f-]{36}$/.test(s1), `(${kasus}) the attempt could not be made: ${s1}`)) continue;
          const tugas = psql(`select learning_assignment_id from public.assessment_sessions where id = ${lit(s1)}`);
          const sertifikasi = psql(`select bersertifikasi::text from public.assessment_sessions where id = ${lit(s1)}`);
          if (!c.expect(sertifikasi === "true", `(${kasus}) the bootstrap Uji Penguasaan does not certify (${sertifikasi}); the case proves nothing`)) continue;
          let langkah = "";
          try {
            if (kasus === "b") sisihkan(s1);
            if (kasus === "c") { tidakResmi(s1); sesiResmiDiubah = s1; }
          } catch (e) { langkah = `!! ${String((e as Error).message).slice(0, 200)}`; }
          if (!c.expect(langkah === "", `(${kasus}) the state could not be made: ${langkah}`)) continue;
          const apa = { a: "official evidence", b: "the sitting in force set aside (OFFICIAL → SYNTHETIC override)", c: "a non-official channel (SYNTHETIC from the start)" }[kasus];

          // /peta's own rule: it exists once the chapter's Pemetaan Awal is finalised
          const adaPemetaan = psql(`select count(*) from public.assessment_sessions where person_id = (select person_id from public.assessment_sessions where id = ${lit(s1)})
            and learning_assignment_id = ${lit(tugas)} and mode = 'PRE_TEST' and status = 'FINALIZED'`) !== "0";
          const hasilHtml = await halaman(`/belajar/${tugas}/hasil`);
          const hasil = barisHasil(hasilHtml);
          const bab = await halaman(`/belajar/${tugas}`);
          const peta = await halaman(`/belajar/${tugas}/peta`);
          lihat.push(`${kasus}: result page ${hasil.length}, chapter ${JSON.stringify(barisSaran(bab)?.length ?? null)}, /peta ${adaPemetaan ? JSON.stringify(barisSaran(peta)?.length ?? null) : "not found (no Pemetaan Awal)"}`);
          if (kasus === "a") {
            c.expect(hasil.length > 0, `(a) ${apa}: the result page lists no section to read again (data-baca-kode) for a not-passed certifying result`);
          }
          const tidakAda = t("tidak_ada.judul" as HleEvent, "learner", { locale: "id" });
          if (!adaPemetaan) {
            c.expect(peta.includes(tidakAda) && barisSaran(peta) === null,
              `(${kasus}) ${apa}: with no Pemetaan Awal in the chapter /peta does not answer «${tidakAda}» (its own rule), or draws a recommendation`);
          }
          const halamanDiuji: Array<readonly [string, string]> = adaPemetaan ? [["the chapter page", bab], ["/peta", peta]] : [["the chapter page", bab]];
          for (const [nama, html] of halamanDiuji) {
            const baris = barisSaran(html) ?? [];
            const judul = /<h1[^>]*>([^<]*)</.exec(html)?.[1] ?? "no h1";
            c.expect(JSON.stringify(baris) === JSON.stringify(hasil),
              `(${kasus}) ${apa}: ${nama} lists ${JSON.stringify(baris)}, the result page ${JSON.stringify(hasil)} (D5-1: exactly the result page's) [page «${judul}», ${html.length} bytes, Pemetaan Awal block ${blokPemetaan(html) ? "drawn" : "absent"}]`);
            if (hasil.length > 0) {
              c.expect(html.includes("Saran dari Uji Penguasaan, Kesempatan ke-1"), `(${kasus}) ${apa}: ${nama}'s block has no «Saran dari Uji Penguasaan, Kesempatan ke-1» eyebrow`);
            }
            c.expect(!blokPemetaan(html).includes(kuat), `(${kasus}) ${apa}: ${nama}'s Pemetaan Awal block shows «${kuat}» beside a certifying result`);
          }
          // RESTATED (row 5b, C-R5-1; Sharon D5B-1 and Q2, Daisy's words): a sitting the record does not count says so on
          // the result page, the home, «Apa berikutnya» and Hasil Belajar, never «Belum lulus», and offers no certificate
          if (kasus !== "a") {
            const keadaan = kasus === "b" ? "TIDAK_DIHITUNG" : "TANPA_HASIL_RESMI";
            const judul = t((kasus === "b" ? "hasil.tidak_dihitung" : "hasil.tanpa_hasil_resmi") as HleEvent, "learner", { locale: "id" });
            const arti = t((kasus === "b" ? "hasil.tidak_dihitung_arti" : "hasil.tanpa_hasil_resmi_arti") as HleEvent, "learner", { locale: "id" });
            const kata = t(`siklus.putusan.${keadaan}` as HleEvent, "learner", { locale: "id" });
            const belum = t("siklus.putusan.BELUM" as HleEvent, "learner", { locale: "id" });
            const polos = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");
            const ph = polos(hasilHtml);
            c.expect(hasilHtml.includes(`data-keadaan="${keadaan}"`) && ph.includes(judul) && ph.includes(arti) && !ph.includes(belum),
              `(${kasus}) ${apa}: the result page does not say «${judul}» with its meaning alone (data-keadaan ${hasilHtml.includes(`data-keadaan="${keadaan}"`)}, «${belum}» ${ph.includes(belum)})`);
            for (const [nama, jalur] of [["the home", "/belajar"], ["«Apa berikutnya»", `/belajar/${tugas}/lanjut`], ["Hasil Belajar", "/belajar/hasil"]] as const) {
              const tx = polos(await halaman(jalur));
              c.expect(tx.includes(kata), `(${kasus}) ${apa}: ${nama} (${jalur}) does not say «${kata}»`);
              lihat.push(`${kasus} ${nama}: ${tx.includes(kata) ? "says it" : "silent"}`);
            }
            const sert = polos(await halaman(`/belajar/${tugas}/sertifikat`));
            const tiada = t("sertifikat.tidak_ada.judul" as HleEvent, "learner", { locale: "id" });
            const nanti = t("sertifikat.belum.arti" as HleEvent, "learner", { locale: "id" });
            c.expect(sert.includes(tiada) && !sert.includes(nanti),
              `(${kasus}) ${apa}: the certificate page does not say «${tiada}», or still promises one once passed («${nanti}»)`);
          }
          if (kasus === "c") { kembalikan(s1); sesiResmiDiubah = ""; }
        }
      } finally {
        try { if (sesiResmiDiubah) kembalikan(sesiResmiDiubah); } catch { /* best effort */ }
        try { bersih(); } catch { /* best effort */ }
      }
      return c.verdict(`D5-1: the chapter page and /peta list exactly the result page's sections for the sitting in force, official, set aside and non-official (${lihat.join("; ")})`);
    },
  },
];
