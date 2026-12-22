// E13: the same school read by its leaders: the dean's page, one unit down, the learners, one learner, the school
// report and its print view, and the head of department. Expected figures are the audit world's own (12-w18.sql,
// written when the world was built): «Sistem Pencernaan» means 90, 70 and 40 over ten pupils of 8P and 8Q; «Gaya dan
// Gerak» withheld for the school (one pupil moved class between sittings); «Cahaya» withheld (three pupils).
import { baca, muatUlang } from "./lib.mjs";
import { APP, browser, masuk, orang } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const R = rekam("E13", {
  judul: "Leaders read the school: allowed figures right, withheld ones not shown",
  mulai: "audit world, the bootstrap school, classes 8P, 8Q and 8R of the IPA cohort and others",
  peran: "dean, head of department",
  akhir: "allowed figures right; withheld ones cannot be worked out from what is shown",
  skrip: "e13.mjs",
}, LEBAR);

muatUlang();
const SEKOLAH = orang("boot.sekolah");
const jumlahMurid = baca(`select count(distinct s.person_id) from assessment_sessions s join assessment_assignments aa on aa.id=s.assessment_assignment_id where aa.institution_id='${SEKOLAH}' and s.status='FINALIZED'`);
const BAB1 = [["Menyebutkan organ pertama pencernaan", 90], ["Menjelaskan fungsi lambung", 70], ["Menjelaskan tempat penyerapan sari makanan", 40]];
const TERTAHAN = ["Menjelaskan pengertian dan satuan gaya", "Menjelaskan sifat cahaya merambat lurus"];
const lolos = (t) => BAB1.every(([tj, n]) => new RegExp(`${tj}\\.?\\s*${n}%`).test(t));
const tertahan = (t) => TERTAHAN.every((tj) => !new RegExp(`${tj}\\.?\\s*\\d+\\s*%`).test(t));
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "");
const buka = async (p, path) => { await p.goto(APP + path); await siap(p); return bersih(p); };

try {
  const d = await masuk(orang("w18.dekan"), LEBAR); await siap(d);
  let t = await buka(d, "/pimpinan");
  await R.langkah({ aksi: "The dean's page: the school's figures", harap: `«Murid ${jumlahMurid}»; 90, 70 and 40 over 10 pupils; Gaya and Cahaya «Belum dapat disimpulkan»`, teramati: t.slice(0, 900), cocok: t.includes(`Murid ${jumlahMurid} `) && lolos(t) && tertahan(t) && TERTAHAN.every((tj) => t.includes(`${tj}. Belum dapat disimpulkan`)), p: d });

  const kisi = await d.locator("main table").first().evaluate((tb) => [...tb.rows].map((r) => [...r.cells].map((c) => c.textContent.replace(/\s+/g, " ").trim()))).catch(() => []);
  const kolom = (kisi[0] ?? []).map((x) => x.split(" (")[0]);
  const sel = (tj, kelas) => { const r = kisi.find((x) => x[0]?.includes(tj)); const i = kolom.indexOf(kelas); return r && i > 0 ? r[i] : undefined; };
  const rata = BAB1.map(([tj, n]) => { const a = parseInt(sel(tj, "8P"), 10), b = parseInt(sel(tj, "8Q"), 10); return { tj, a, b, n, cocok: (a + b) / 2 === n }; });
  await R.langkah({ aksi: "Topics by class: 8P and 8Q against the school", harap: "each topic's 8P and 8Q figures (five pupils each) average to the school's figure; 8R is «—»", teramati: rata.map((x) => `${x.tj}: 8P ${x.a}, 8Q ${x.b}, school ${x.n}, 8R ${sel(x.tj, "8R")}`).join(" · "), cocok: rata.every((x) => x.cocok && sel(x.tj, "8R") === "—") });

  const simpul = await d.getByRole("link", { name: /Lihat lebih rinci|See in more detail/i }).first().getAttribute("href");
  t = await buka(d, simpul);
  await R.langkah({ aksi: "«Lihat lebih rinci»", harap: "the same figures for the same unit; nothing withheld above is shown here", teramati: t.slice(0, 900), cocok: t.includes(`Murid ${jumlahMurid} `) && lolos(t) && tertahan(t), p: d });

  await d.getByRole("link", { name: /Murid dalam lingkup ini|Students in this scope/i }).first().click(); await d.waitForURL(/\/murid$/); await siap(d);
  t = await bersih(d);
  const nama = await d.locator("main a[href*='/murid/']").allInnerTexts();
  await R.langkah({ aksi: "The pupils in this scope", harap: `names in alphabetical order (the ${jumlahMurid} with results among them), no figures, says opening one is recorded`, teramati: t.slice(0, 700), cocok: nama.length >= Number(jumlahMurid) && nama.join("|") === [...nama].sort((a, b) => a.localeCompare(b, "id")).join("|") && !/\d+\s*%/.test(t) && /tercatat|recorded/i.test(t), p: d });
  await R.langkah({ aksi: "The same list and the words «bukan peringkat»", harap: "the list says it is not a ranking (design checklist B14)", teramati: /bukan peringkat|not a ranking/i.test(t) ? "said" : "not said", cocok: /bukan peringkat|not a ranking/i.test(t) });

  await d.getByRole("link", { name: "Putri Ayuningtyas" }).first().click(); await d.waitForURL(/\/murid\/[0-9a-f-]{36}/); await siap(d);
  t = await bersih(d);
  const hasil = JSON.parse(baca(`select json_agg(x) from (select c.title, d.mode::text as mode, round(100*r.mastery) as persen from assessment_sessions s join persons p on p.id=s.person_id join assessment_definitions d on d.id=s.assessment_definition_id join courses c on c.id=d.course_id join lateral (select mastery from official_results y where y.session_id=s.id union all select mastery from assessment_results z where z.session_id=s.id limit 1) r on true where p.display_name='Putri Ayuningtyas' and s.status='FINALIZED' order by c.title, d.mode) x`));
  const angka = (t.match(/\d+%/g) ?? []).map((x) => parseInt(x, 10)).sort((a, b) => a - b);
  await R.langkah({ aksi: "One pupil's record: the figures", harap: `the database's: ${hasil.map((h) => `${h.title} ${h.mode} ${h.persen}`).join("; ")}; the opening is recorded`, teramati: t.slice(0, 900), cocok: angka.join(",") === hasil.map((h) => h.persen).sort((a, b) => a - b).join(",") && /sudah tercatat|has been recorded/i.test(t), p: d });
  const tanpa = [...new Set(hasil.map((h) => h.title))].filter((x) => !t.toUpperCase().includes(x.toUpperCase()));
  await R.langkah({ aksi: "The same record: which chapter each figure is for", harap: "every figure says its chapter", teramati: tanpa.length ? `no chapter name for: ${tanpa.join(", ")}` : "every chapter named", cocok: tanpa.length === 0 });

  t = await buka(d, `/dekan/ringkasan?simpul=${simpul.split("/")[2]}&dari=pimpinan`);
  await R.langkah({ aksi: "The school report", harap: `90, 70 and 40; «Murid ${jumlahMurid}»; no figure for Gaya or Cahaya; 40 marked «Perlu penguatan»`, teramati: t.slice(0, 1800), cocok: lolos(t) && t.includes(`Murid ${jumlahMurid}`) && tertahan(t) && /40%\s*Perlu penguatan/.test(t), p: d });
  await d.emulateMedia({ media: "print" });
  const cetak = await bersih(d);
  await R.langkah({ aksi: "The same report as it prints (print media, on screen)", harap: "the same figures, and no figure that the screen does not show", teramati: cetak.slice(0, 1800), cocok: lolos(cetak) && tertahan(cetak) && (cetak.match(/\d+%/g) ?? []).every((x) => t.includes(x)), p: d });
  await d.emulateMedia({ media: "screen" });

  const k = await masuk(orang("w18.kaprodi"), LEBAR); await siap(k);
  t = await buka(k, "/pimpinan");
  await R.langkah({ aksi: "The head of department of IPA", harap: "only IPA's classes, no school figure, nothing of Matematika", teramati: t.slice(0, 900), cocok: !/Murid \d+ Banyaknya|di sekolah ini\./.test(t) && !/Matematika|persamaan|perkalian|9A|8K|8J|5B/i.test(t) && /8P/.test(t), p: k });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
