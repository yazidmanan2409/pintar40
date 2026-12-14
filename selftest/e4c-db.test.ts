/**
 * E4c · the certificate review says BEFORE it is pressed that the result no longer passes (button #7; migration 20270131130000).
 *
 *   E4C-D01  over CI-1's world (a certificate under review through one governed key correction), rolled back: the review queue
 *            row carries `hasil_masih_lulus` from the SAME rule the refusal asks (sertifikat_hasil_lulus). With the result in force below the
 *            mark the row says hasil_masih_lulus = false AND «Konfirmasi berlaku» is refused PR190 CERT_REVIEW_RESULT_NO_LONGER_PASSES; with
 *            the result still passing the row says hasil_masih_lulus = true AND the confirmation goes through (ISSUED). A person with no
 *            authority over the school's reviews still gets the same refusal as before. Plants: the read answering a constant true,
 *            and a constant false, are each caught (the read and the press then disagree).
 */
import { Checks, type SelfTest } from "./lib";
import { G, S, jalankan, langkah } from "./c1w.test";
import { dunia, diBawahBatas, tanam } from "./ci1.test";

const ANTREAN = "public.tinjauan_sertifikat_antrean(uuid)";
const LULUS = "'hasil_masih_lulus', public.sertifikat_hasil_lulus(v.session_id)";
const KODE = "CERT_REVIEW_RESULT_NO_LONGER_PASSES";
const baca = langkah("antrean", "badmin",
  `select (select e ->> 'hasil_masih_lulus' from jsonb_array_elements(public.tinjauan_sertifikat_antrean(${G("boot")})) e where e ->> 'tinjauan' = ${S("rv")})`);
const luar = langkah("luar", "lain", `select public.tinjauan_sertifikat_antrean(${G("boot")})::text`);
const putus = langkah("konfirmasi", "badmin",
  `select public.putuskan_tinjauan_sertifikat(${G("rv")}, 'CONFIRMED', 'Hasilnya tetap di atas batas lulus.') ->> 'status'`);

export const e4cDbTests: SelfTest[] = [
  {
    id: "E4C-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const gagal = (tanaman: string[] = []): string[] => [...dunia(), diBawahBatas, ...tanaman, baca, luar, putus];
      const lulus = (tanaman: string[] = []): string[] => [...dunia(), ...tanaman, baca, putus];
      const m = jalankan(c, repoRoot, gagal());
      if (!m) return c.verdict("");
      c.expect(m.antrean === "ok:false", `the queue row for a result below the mark says ${m.antrean}, not false`);
      c.expect(m.konfirmasi === `PR190:${KODE}`, `the press on that row answered ${m.konfirmasi}, not the refusal the read announced`);
      c.expect(/^PR190:CERT_REVIEW_NOT_ALLOWED$/.test(m.luar ?? ""), `a person with no authority over this school's reviews answered ${m.luar}, not the refusal as before`);
      const n = jalankan(c, repoRoot, lulus());
      if (!n) return c.verdict("");
      c.expect(n.antrean === "ok:true", `the queue row for a result that still passes says ${n.antrean}, not true`);
      c.expect(n.konfirmasi === "ok:ISSUED", `the press on that row answered ${n.konfirmasi}, not ISSUED`);
      const p1 = jalankan(new Checks(), repoRoot, gagal([tanam(ANTREAN, LULUS, "'hasil_masih_lulus', true")]));
      c.expect(p1 !== null && p1.antrean !== m.konfirmasi && p1.antrean === "ok:true" && p1.konfirmasi === `PR190:${KODE}`,
        `plant: a read that always says true was not caught (read ${p1?.antrean}, press ${p1?.konfirmasi}): the disagreement is what the test must show`);
      const p2 = jalankan(new Checks(), repoRoot, lulus([tanam(ANTREAN, LULUS, "'hasil_masih_lulus', false")]));
      c.expect(p2 !== null && p2.antrean === "ok:false" && p2.konfirmasi === "ok:ISSUED",
        `plant: a read that always says false was not caught (read ${p2?.antrean}, press ${p2?.konfirmasi})`);
      return c.verdict("the review queue's `hasil_masih_lulus` is the refusal's own rule: a result below the mark reads false and its confirmation is refused " +
        "PR190, a passing result reads true and confirms, an outsider is refused as before; the plants (a read that always says true, always false) are caught");
    },
  },
];
