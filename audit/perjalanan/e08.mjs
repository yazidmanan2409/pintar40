// E08: a new learner with provided material: Pemetaan Awal, submit, Peta Bacaan, the recommended lesson. The expected
// map is worked out here from the authored keys, topics and safety marks of the questions the learner actually got,
// NOT from the product's scoring. The thresholds (under 50% «Perlu dibaca», under 80% «Sebaiknya dibaca», a missed
// safety question first) are read from the product's own reading_map: no approved document states them.
// World: the seeded learning-cycle class 5S (synthetic). Local stack.
import { muatUlang, baca } from "./lib.mjs";
import { APP, BAHASA, browser, tenang, teks, halaman, perangkat, lewati } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
// per topic: what the learner answers ("selang": right, wrong, right, …)
const RENCANA = { "MTK5-1.1": "selang", "MTK5-1.2": "benar", "MTK5-2.1": "salah", "MTK5-2.2": "selang" };
const KATA = { PERLU_SEGERA: /Baca ini lebih dulu|Read this first/i, WAJIB: /Perlu dibaca|Needs reading/i, DISARANKAN: /Sebaiknya dibaca|Worth reading/i, KUAT: /Sudah kuat|Already strong/i };   // the tier is drawn in capitals
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

const R = rekam("E08", {
  judul: "a new learner's initial mapping becomes a reading map that matches the answers",
  mulai: "a learner of the synthetic class 5S with material provided and no sitting (seeded world)",
  peran: "learner",
  akhir: "the map matches answers worked out by hand, and the recommended lesson opens",
  skrip: "e08.mjs",
}, LEBAR);

const siap = async (p) => {
  await p.waitForFunction(() => !/Memuat halaman|Loading page/.test(document.querySelector("main")?.innerText ?? "Memuat halaman"));
  await tenang(p); await lewati(p);
};
const isi = async (p) => rata(await p.locator("main").innerText());

try {
  muatUlang();
  const bank = JSON.parse(baca(`select json_agg(x) from (select i.id, i.stem, i.item_type::text as jenis, i.is_safety_critical as keselamatan, lo.code, lo.statement, l.title as pelajaran, (select json_agg(json_build_object('isi', o.body, 'benar', o.is_correct) order by o.label) from item_options o where o.item_id=i.id) as opsi from learning_assignments a join institutions n on n.id=a.institution_id cross join lateral release_cycle_definition(a.plp_release_id,'PRE_TEST') d cross join lateral eligible_items_for_definition(d.id) e join items i on i.id=e.item_id join learning_objectives lo on lo.id=any(i.objective_ids) join lessons l on l.id=lo.lesson_id where n.slug like 'synth-siklus%') x`));
  const p = await halaman(LEBAR);
  await p.goto(`${APP}/masuk`); await tenang(p);
  await p.locator("#identitas").fill(MURID.email); await p.locator("#password").fill(MURID.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await tenang(p); await perangkat(p); await siap(p);
  const tugas = baca(`select a.id from learning_assignments a join institutions n on n.id=a.institution_id where n.slug like 'synth-siklus%'`);
  await R.langkah({ aksi: "Learner signs in and reads «Belajar»", harap: "the chapter, with Pemetaan Awal as the next step", teramati: (await isi(p)).slice(0, 350), cocok: /Pemetaan Awal/.test(await isi(p)), p });
  await p.goto(`${APP}/belajar/${tugas}/pemetaan`); await siap(p);
  await R.langkah({ aksi: "Opens Pemetaan Awal", harap: "says it is not an exam, before starting", cocok: /bukan ujian|not an exam/i.test(await isi(p)), teramati: (await isi(p)).slice(0, 350), p });
  await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
  await p.locator("button.pin-op").first().waitFor(); await tenang(p);

  const jawaban = [], hitung = {};
  for (let n = 0; n < 12; n++) {
    await p.locator("button.pin-op").first().waitFor();
    const layar = await isi(p);
    const soal = bank.find((q) => layar.includes(rata(q.stem)) && !jawaban.some((j) => j.soal.id === q.id));
    if (!soal) throw new Error(`no authored question matches the screen: ${layar.slice(0, 200)}`);
    hitung[soal.code] = (hitung[soal.code] ?? 0) + 1;
    const rencana = RENCANA[soal.code];
    const benar = rencana === "benar" || (rencana === "selang" && hitung[soal.code] % 2 === 1);
    const pilih = benar ? soal.opsi.filter((o) => o.benar) : [soal.opsi.find((o) => !o.benar)];
    const tombol = p.locator("button.pin-op").filter({ visible: true });
    const teksTombol = (await tombol.allInnerTexts()).map(rata);
    for (const o of pilih) {
      const i = teksTombol.findIndex((t) => t.replace(/^[A-E]\s+/, "") === rata(o.isi));
      if (i < 0) throw new Error(`option «${o.isi}» not on screen: ${teksTombol.join(" / ")}`);
      await tombol.nth(i).click();
    }
    const simpan = p.getByRole("button", { name: /^Simpan jawaban/ }).filter({ visible: true }).first();
    if ((await simpan.count()) && (await simpan.isEnabled())) await simpan.click();
    await p.waitForTimeout(900);
    jawaban.push({ soal, benar });
    if (n === 0) await R.langkah({ aksi: "The first question, answered", harap: "one question, its options, progress", cocok: /Soal 1 dari 5|Question 1 of 5/i.test(await isi(p)) && (await p.locator("button.pin-op").count()) >= 2, teramati: (await isi(p)).slice(0, 350), p });
    const lanjut = p.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
    if ((await lanjut.count()) && (await lanjut.isEnabled())) { await lanjut.click(); await p.waitForTimeout(900); continue; }
    break;
  }
  await R.langkah({ oleh: "fixture", aksi: "What was drawn and how it was answered (from the authored keys)", harap: "five questions of the chapter", teramati: jawaban.map((j) => `${j.soal.code}${j.soal.keselamatan ? " safety" : ""} ${j.benar ? "right" : "wrong"}`).join(", "), cocok: jawaban.length === 5 });
  await p.getByRole("button", { name: /^Selesaikan/ }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const ya = p.getByRole("button", { name: /^(Ya, |Selesaikan sekarang)/ }).filter({ visible: true }).first();
  if (await ya.count()) await ya.click();
  await p.waitForURL((u) => !/\/pemetaan$/.test(u.pathname), { timeout: 30000 }).catch(() => {});
  await siap(p);
  await R.langkah({ aksi: "«Selesaikan pemetaan»", harap: "lands on the reading map", cocok: /\/peta$/.test(new URL(p.url()).pathname), teramati: `${new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}: ${(await isi(p)).slice(0, 300)}`, p });
  if (!(await p.locator(".pin-peta").count())) { await p.goto(`${APP}/belajar/${tugas}/peta`); await siap(p); }
  const tersimpan = baca(`select s.status||', answers '||(select count(*) from session_final_responses(s.id)) from assessment_sessions s where s.learning_assignment_id='${tugas}' order by s.created_at desc limit 1`);
  await R.langkah({ oleh: "fixture", aksi: "What the database holds for the sitting", harap: "finished, with five answers", teramati: tersimpan, cocok: /, answers 5$/.test(tersimpan) });

  // ── the expected map, worked out here
  const per = {};
  for (const j of jawaban) { const t = (per[j.soal.code] ??= { kode: j.soal.code, teks: j.soal.statement, pelajaran: j.soal.pelajaran, n: 0, benar: 0, aman: false }); t.n++; if (j.benar) t.benar++; else if (j.soal.keselamatan) t.aman = true; }
  const tingkat = (t) => t.aman ? [1, "PERLU_SEGERA"] : t.benar / t.n < 0.5 ? [2, "WAJIB"] : t.benar / t.n < 0.8 ? [3, "DISARANKAN"] : [4, "KUAT"];
  const urutPelajaran = ["Pecahan Senilai", "Menjumlahkan Pecahan"];
  const harap = Object.values(per).map((t) => ({ ...t, t: tingkat(t) })).sort((a, b) => a.t[0] - b.t[0] || urutPelajaran.indexOf(a.pelajaran) - urutPelajaran.indexOf(b.pelajaran) || a.kode.localeCompare(b.kode));
  const kartu = (await p.locator(".pin-peta .pin-kartu").evaluateAll((es) => es.map((e) => ({ tier: e.querySelector(".pin-tier")?.innerText ?? "", klaim: e.querySelector(".pin-claim")?.innerText ?? "", sebab: e.querySelector(".pin-why")?.innerText ?? "" })))).map((k) => ({ tier: rata(k.tier), klaim: rata(k.klaim), sebab: rata(k.sebab) }));
  const harapTeks = harap.map((h) => `${h.t[1]} «${h.teks}» (${h.benar}/${h.n}${h.aman ? ", safety missed" : ""})`).join(" · ");
  const adaTeks = kartu.map((k) => `${k.tier} «${k.klaim}»`).join(" · ");
  const sama = kartu.length === harap.length && harap.every((h, i) => KATA[h.t[1]].test(kartu[i].tier) && kartu[i].klaim === rata(h.teks));
  await R.langkah({ aksi: "Reads the reading map", harap: `in this order: ${harapTeks}`, teramati: adaTeks, cocok: sama, p });
  await R.langkah({ aksi: "Reads why each card is there", harap: "a reason on every card", teramati: kartu.map((k) => `${k.klaim.slice(0, 40)}: ${k.sebab}`).join(" · "), cocok: kartu.every((k) => k.sebab.length > 0) });
  const halamanPeta = await isi(p);
  await R.langkah({ aksi: "Looks for a score on the map's page", harap: "no score, percentage or count of wrong answers", teramati: /\d+\s*%|\d+ (dari|of) \d+|\bsalah\b|\bwrong\b/i.exec(halamanPeta)?.[0] ?? "none found", cocok: !/\d+\s*%|\d+ (dari|of) \d+/.test(halamanPeta) });

  // ── the recommended lesson
  const utama = harap.find((h) => h.t[1] !== "KUAT");
  const pintu = p.locator("main a[href*='/pelajaran']").filter({ visible: true }).first();
  await R.langkah({ aksi: "Looks for the way to the recommended lesson", harap: "a way to the first card's lesson", teramati: (await pintu.count()) ? rata(await pintu.innerText()) : "no lesson link", cocok: (await pintu.count()) > 0 });
  await pintu.click(); await p.waitForURL(/pelajaran/); await siap(p);
  const bacaan = await isi(p);
  await R.langkah({ aksi: "Opens it", harap: `the lesson «${utama?.pelajaran}», the top card's`, teramati: bacaan.slice(0, 300), cocok: !!utama && bacaan.slice(0, 300).includes(utama.pelajaran), p });
  // another way to the top card's lesson: the chapter's own page
  await p.goto(`${APP}/belajar/${tugas}`); await siap(p);
  const semua = await p.locator("main a[href*='/pelajaran/']").evaluateAll((as) => as.map((a) => ({ t: a.innerText.replace(/\s+/g, " ").trim(), h: a.getAttribute("href") })));
  await R.langkah({ aksi: "Looks on the chapter's page for the lessons", harap: `a way to «${utama?.pelajaran}»`, teramati: semua.map((x) => x.t).join(" · ") || "no lesson links", cocok: !!utama && semua.some((x) => x.t.includes(utama.pelajaran)), p });
  const tujuanUtama = semua.find((x) => utama && x.t.includes(utama.pelajaran));
  if (tujuanUtama) {
    await p.goto(APP + tujuanUtama.h); await siap(p);
    await R.langkah({ aksi: "Opens it from there, before reading the other lesson", harap: "the lesson opens", teramati: (await isi(p)).slice(0, 200), cocok: (await isi(p)).slice(0, 300).includes(utama.pelajaran), p });
  }
  await p.goto(`${APP}/belajar/${tugas}/peta`); await siap(p);
  const kembali = (await p.locator(".pin-peta .pin-kartu .pin-claim").allInnerTexts()).map(rata).join(" · ");
  await R.langkah({ aksi: "Goes back to the map", harap: "the same map in the same order", teramati: kembali, cocok: kembali === kartu.map((k) => k.klaim).join(" · "), p });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
