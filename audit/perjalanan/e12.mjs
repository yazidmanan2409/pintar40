// E12: a class with mixed results, read by its teacher: who handed in, per question, one learner, the class's evidence.
// The teacher gives a chapter to 8P through «Siapkan»; 8P's five pupils sit it to a plan, so every expected figure is
// written before the pages are opened: pupil 1 misses nothing, pupil 2 the first question, 3 the first two, 4 the first
// three, 5 all six (questions in alphabetical order of their wording).
import { baca, muatUlang } from "./lib.mjs";
import { APP, browser, tenang, masuk, orang } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const BAB = "Persamaan Linear Satu Variabel";
const R = rekam("E12", {
  judul: "A class with mixed results: every figure the teacher reads agrees with what the pupils did",
  mulai: "audit world; class 8P (bootstrap school, so results count), five pupils, the chapter not yet given to it",
  peran: "teacher, five pupils",
  akhir: "every figure agrees with the database and with the plan",
  skrip: "e12.mjs",
}, LEBAR);

muatUlang();
const K = orang("w18.kelas_p");
const PERSEN = [100, 83, 67, 50, 0], LEPAS = [0, 1, 2, 3, 6];
const serahkan = async (p) => {
  await p.getByRole("button", { name: /^(Kumpulkan|Selesaikan|Submit)/ }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const tanya = p.locator('[aria-labelledby="kumpulkan-tanya"]');
  if (await tanya.count()) await tanya.getByRole("button", { name: /^(Kumpulkan|Submit)$/ }).click();
  else { const ya = p.getByRole("button", { name: /^(Ya, |Selesaikan sekarang)/ }).filter({ visible: true }).first(); if (await ya.count()) await ya.click(); }
  await p.waitForURL((u) => !/\/(penguasaan|pemetaan)$/.test(u.pathname), { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1500); await siap(p);
};
const buka = async (p, path) => { await p.goto(APP + path); await siap(p); return (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, ""); };

try {
  const g = await masuk(orang("w18.guru"), LEBAR); await siap(g);
  await buka(g, `/mengajar/${K}`);
  await g.getByRole("link", { name: new RegExp(BAB) }).first().click(); await g.waitForURL(/\/siapkan/); await tenang(g); await siap(g);
  await R.langkah({ aksi: "Teacher opens «Siapkan» for the chapter", harap: "what the class will receive, 5 pupils, pass mark 60%, before anything changes", teramati: (await isi(g)).slice(0, 700), cocok: /5 murid/.test(await isi(g)) && /60%/.test(await isi(g)) && /Belum ada yang berubah/i.test(await isi(g)), p: g });
  await g.getByRole("button", { name: /^(Sediakan|Make available)/ }).first().click(); await g.waitForTimeout(2000); await siap(g);
  const tugas = baca(`select a.id from learning_assignments a join courses c on c.id=a.course_id where a.node_id='${K}' and c.title='${BAB}'`);
  const tes = baca(`select string_agg(d.mode::text || ':' || aa.id, ',' order by d.mode::text) from assessment_assignments aa join assessment_definitions d on d.id=aa.assessment_definition_id where aa.learning_assignment_id='${tugas}'`);
  const up = /POST_TEST:([0-9a-f-]{36})/.exec(tes)?.[1];
  await R.langkah({ aksi: "Teacher presses «Sediakan»", harap: "says it is given; the database holds one assignment with Pemetaan Awal and Uji Penguasaan", teramati: `${(await isi(g)).slice(0, 300)} || assessments: ${tes.replace(/:[0-9a-f-]{36}/g, "")}`, cocok: !!up && /PRE_TEST/.test(tes), p: g });

  const bankPra = bankSoal(baca, `id:${tugas}`, "PRE_TEST"), bankUji = bankSoal(baca, `id:${tugas}`, "POST_TEST");
  const urut = [...bankUji].sort((a, b) => a.stem.localeCompare(b.stem, "id"));
  const benar = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
  const salah = (q) => ({ opsi: [q.opsi.find((o) => !o.benar)], benar: false, kata: "wrong" });
  const rencana = (k) => (q) => (urut.findIndex((x) => x.id === q.id) < LEPAS[k] ? salah(q) : benar(q));
  const lulus = (k) => PERSEN[k] >= 60 && !urut.slice(0, LEPAS[k]).some((q) => q.wajib);

  const murid = async (k, sampai) => {
    const p = await masuk(orang(`w18.murid${k + 1}`), LEBAR); await siap(p);
    await buka(p, `/belajar/${tugas}/pemetaan`);
    await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
    await kerjakan(p, bankPra, benar); await serahkan(p);
    await buka(p, `/belajar/${tugas}/penguasaan`);
    await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
    const j = await kerjakan(p, bankUji, rencana(k), undefined, sampai);
    if (sampai) return { p, j };
    await serahkan(p);
    let t = await isi(p);
    if (!/Belum lulus|Lulus/.test(t)) t = await buka(p, `/belajar/${tugas}/hasil`);
    await R.langkah({ aksi: `Pupil ${k + 1} sits both and hands in`, harap: `${6 - LEPAS[k]} of 6 right, «${lulus(k) ? "Lulus" : "Belum lulus"}»`, teramati: t.slice(0, 500), cocok: t.includes(`${6 - LEPAS[k]} dari 6`) && (lulus(k) ? !/Belum lulus/.test(t) && /Lulus/.test(t) : /Belum lulus/.test(t)), p });
    await p.context().close();
  };

  for (const k of [0, 1, 2]) await murid(k);
  const tahan = await murid(3, 2);
  const siapa = `/mengajar/${K}/siapa?penugasan=${up}`;
  let t = await buka(g, siapa);
  await R.langkah({ aksi: "«Siapa yang sudah mengumpulkan» while pupil 4 is in the middle and pupil 5 has not begun", harap: "handed in 3, begun and not handed in 1, not begun 1; alphabetical, no scores", teramati: t.slice(0, 900), cocok: /Sudah mengumpulkan · 3/.test(t) && /Sudah mulai, belum mengumpulkan · 1/.test(t) && /Belum mengerjakan · 1/.test(t) && !/\d+\s*%/.test(t), p: g });
  await kerjakan(tahan.p, bankUji, rencana(3)); await serahkan(tahan.p); await tahan.p.context().close();
  await murid(4);
  t = await buka(g, siapa);
  await R.langkah({ aksi: "The same page after all five", harap: "handed in 5, begun 0, not begun 0", teramati: t.slice(0, 600), cocok: /Sudah mengumpulkan · 5/.test(t) && /belum mengumpulkan · 0/.test(t) && /Belum mengerjakan · 0/.test(t), p: g });

  const nama = [1, 2, 3, 4, 5].map((n) => baca(`select display_name from persons where id='${orang(`w18.murid${n}`).person}'`));
  const dbPersen = baca(`select string_agg(round(100*r.mastery)::text, ',' order by p.display_name) from assessment_sessions s join persons p on p.id=s.person_id join lateral (select mastery from official_results y where y.session_id=s.id union all select mastery from assessment_results x where x.session_id=s.id limit 1) r on true where s.assessment_assignment_id='${up}'`);
  const harapDb = nama.map((n, k) => [n, PERSEN[k]]).sort((a, b) => a[0].localeCompare(b[0])).map((x) => x[1]).join(",");
  await R.langkah({ oleh: "fixture", aksi: "The database's figures for the five sittings", harap: `${harapDb} (by pupil name)`, teramati: dbPersen, cocok: dbPersen === harapDb });

  t = await buka(g, `/mengajar/${K}/soal?penugasan=${up}`);
  const perSoal = urut.map((q, i) => ({ q: q.stem, salah: LEPAS.filter((n) => i < n).length }));
  await R.langkah({ aksi: "Per question", harap: perSoal.map((x) => `«${x.q.slice(0, 40)}» ${5 - x.salah} of 5 right`).join("; "), teramati: t.slice(0, 2500), cocok: perSoal.every((x) => { const i = t.indexOf(x.q.replace(/\s+/g, " ").slice(0, 30)); return i >= 0 && new RegExp(`${5 - x.salah} (dari|of) 5`).test(t.slice(i, i + 700)); }), p: g });

  for (const k of [0, 2, 4]) {
    t = await buka(g, `/mengajar/${K}/murid/${orang(`w18.murid${k + 1}`).person}`);
    const i = t.toUpperCase().indexOf(BAB.toUpperCase());
    await R.langkah({ aksi: `Pupil ${k + 1}'s page`, harap: `the chapter named; its Uji Penguasaan result ${PERSEN[k]}%, «${lulus(k) ? "Lulus" : "Belum lulus"}», attempt 1`, teramati: t.slice(0, 1500), cocok: i >= 0 && new RegExp(`UJI PENGUASAAN · ${BAB} Hasil yang berlaku Kesempatan ke-1 ${lulus(k) ? "Lulus" : "Belum lulus"}[\\s\\S]{0,20}${PERSEN[k]}% \\(target 60%\\)`, "i").test(t), p: g });
    const tanpaNama = (t.match(/UJI PENGUASAAN Hasil yang berlaku/g) ?? []).length;
    await R.langkah({ aksi: `Pupil ${k + 1}'s page, the other official results`, harap: "every result says which chapter it belongs to", teramati: `${tanpaNama} result(s) headed «Uji Penguasaan» with no chapter (chapters given to the whole Angkatan by the fixture)`, cocok: tanpaNama === 0 });
  }
  t = await buka(g, `/mengajar/${K}/bukti`);
  const perTujuan = [...new Set(urut.map((q) => q.statement))].map((tj) => {
    const idx = urut.map((q, i) => [q, i]).filter(([q]) => q.statement === tj).map(([, i]) => i);
    const rata = LEPAS.map((n) => idx.filter((i) => i >= n).length / idx.length).reduce((a, b) => a + b, 0) / 5;
    return { tj, persen: Math.round(100 * rata) };
  });
  await R.langkah({ aksi: "The class's evidence, «Penguasaan per bagian»", harap: perTujuan.map((x) => `«${x.tj}» ${x.persen}`).join("; "), teramati: t.slice(0, 2500), cocok: perTujuan.every((x) => new RegExp(`${x.tj.replace(/[.*+?^$()|[\]\\]/g, "\\$&")}\\s*${x.persen}\\b`).test(t)), p: g });
  t = await buka(g, `/edukator/ringkasan?kelas=${K}&dari=kelas`);
  await R.langkah({ aksi: "«Ringkasan Kelas»", harap: "no pupil is ranked; any figure for this chapter's parts is the same as on the evidence page", teramati: t.slice(0, 2500), cocok: !/peringkat ke|rank(ed)? \d/i.test(t) && perTujuan.every((x) => { const m = new RegExp(`${x.tj.replace(/[.*+?^$()|[\]\\]/g, "\\$&")}\\s*(\\d+)`).exec(t); return !m || Number(m[1]) === x.persen; }), p: g });
  await buka(g, `/mengajar/${K}/murid/${orang("w18.murid3").person}`);
  await g.getByRole("link", { name: /Minta membaca lagi|Ask to read again/i }).first().click(); await tenang(g); await siap(g);
  t = (await isi(g)).replace(/Dr\. dr\.[\s\S]*$/, "");
  const dicentang = await g.locator("main input[type=checkbox]").evaluateAll((as) => as.filter((a) => a.checked).map((a) => (a.closest("label")?.textContent ?? "").replace(/\s+/g, " ").trim()));
  await R.langkah({ aksi: "«Minta membaca lagi» from pupil 3's page", harap: `pupil 3 (${nama[2]}) is selected and nobody else; the lesson of the questions pupil 3 missed, «Menyelesaikan Persamaan», is offered`, teramati: `selected: ${dicentang.join(" | ")} || ${t.slice(0, 700)}`, cocok: dicentang.some((x) => x.includes(nama[2])) && !nama.filter((n, i) => i !== 2).some((n) => dicentang.some((x) => x.includes(n))) && t.includes("Menyelesaikan Persamaan"), p: g });
  const baris = (await g.locator("main li[data-murid]").allInnerTexts()).map((x) => x.replace(/\s+/g, " ").trim());
  // the reviewed wording for a failure on a required question alone (K-01, captured at Z3a) gives the reason, not «Belum lulus»
  const sebab = baris.filter((x) => [1, 2].some((k) => x.includes(nama[k])) && /tetapi ada soal penting yang belum tepat|an important question is not right/i.test(x) && !/(^| )Lulus/.test(x));
  await R.langkah({ aksi: "The lines of pupils 2 and 3, who missed a required question", harap: "the percentage and the reviewed reason, never «Lulus»", teramati: baris.join(" || "), cocok: baris.length === 5 && sebab.length === 2, p: g });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
