// E10: Uji Penguasaan, submit, result, conditions, what next: the verdict and the count against answers worked out
// here, on screen and in the database. Two sittings: the first misses one required (safety-critical) question and
// nothing else; the second answers a multi-answer question only in part and misses one other. The hand rule is the
// scoring policy's own words: equal weight per question, a multi-answer set all or nothing, every required question
// delivered must be right, and the school's pass mark (60%). It starts where E08 ends (run e08.mjs first, same width).
import { baca } from "./lib.mjs";
import { APP, BAHASA, browser, tenang, halaman, perangkat, lewati } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
const R = rekam("E10", {
  judul: "Uji Penguasaan: the verdict and the count match the answers, on screen and in the database",
  mulai: "the learner of E08, mapped; two attempts allowed, pass mark 60%",
  peran: "learner",
  akhir: "verdict and count equal the hand-worked ones on screen and in the database",
  skrip: "e10.mjs",
}, LEBAR);

const tugas = baca(`select a.id from learning_assignments a join institutions n on n.id=a.institution_id where n.slug like 'synth-siklus%'`);
const aku = baca(`select ac.person_id from accounts ac join auth.users u on u.id=ac.auth_user_id where u.email='${MURID.email}'`);
const diDb = () => baca(`select s.status::text||' · pass mark '||coalesce(s.pass_mark::text,'-')||' · mastery '||coalesce((r.mastery)::text,'-')||' · required questions '||coalesce(case when r.safety_gate_passed then 'met' else 'not met' end,'-') from assessment_sessions s left join lateral (select mastery, safety_gate_passed from assessment_results x where x.session_id=s.id union all select mastery, safety_gate_passed from official_results y where y.session_id=s.id limit 1) r on true where s.person_id='${aku}' and s.mode='POST_TEST' order by s.created_at desc limit 1`);
const hitung = (jawaban) => { const benar = jawaban.filter((j) => j.benar).length; const wajibSalah = jawaban.filter((j) => j.soal.wajib && !j.benar).length; return { benar, n: jawaban.length, wajibSalah, lulus: benar / jawaban.length >= 0.6 && wajibSalah === 0 }; };
const benarSemua = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
const salah = (q) => ({ opsi: [q.opsi.find((o) => !o.benar)], benar: false, kata: "wrong" });
const sebagian = (q) => ({ opsi: [q.opsi.find((o) => o.benar)], benar: false, kata: "only one of the right options" });

try {
  const bank = bankSoal(baca, "synth-siklus%", "POST_TEST");
  const p = await halaman(LEBAR);
  await p.goto(`${APP}/masuk`); await tenang(p);
  await p.locator("#identitas").fill(MURID.email); await p.locator("#password").fill(MURID.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await tenang(p); await perangkat(p); await siap(p);

  const rencana = [
    { nama: "Sitting 1", pilih: (q, sebelum) => (q.wajib && !sebelum.some((j) => !j.benar) ? salah(q) : benarSemua(q)) },
    { nama: "Sitting 2", pilih: (q, sebelum) => {
      if (q.jenis === "MCQ_MULTI" && !sebelum.some((j) => j.soal.jenis === "MCQ_MULTI")) return sebagian(q);
      if (!q.wajib && q.jenis !== "MCQ_MULTI" && !sebelum.some((j) => !j.benar && j.soal.jenis !== "MCQ_MULTI")) return salah(q);
      return benarSemua(q);
    } },
  ];
  for (const { nama, pilih } of rencana) {
    await p.goto(`${APP}/belajar/${tugas}/penguasaan`); await siap(p);
    await R.langkah({ aksi: `${nama}: opens Uji Penguasaan`, harap: "before starting: the number of questions and when it closes", cocok: /JUMLAH SOAL|QUESTIONS/i.test(await isi(p)) && /DITUTUP|CLOSES/i.test(await isi(p)), teramati: (await isi(p)).slice(0, 600), p });
    await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
    const jawaban = await kerjakan(p, bank, pilih);
    const h = hitung(jawaban);
    await R.langkah({ oleh: "fixture", aksi: `${nama}: what was drawn and answered`, harap: `${h.benar} of ${h.n} right, ${h.wajibSalah} required question(s) wrong, so ${h.lulus ? "passed" : "not passed"}`, teramati: jawaban.map((j) => `${j.soal.jenis === "MCQ_MULTI" ? "multi " : ""}${j.soal.wajib ? "required " : ""}${j.kata}`).join(", "), cocok: h.n === 5 });
    await p.getByRole("button", { name: /^(Kumpulkan|Selesaikan)/ }).filter({ visible: true }).first().click();
    await p.waitForTimeout(1500);
    const tanya = p.locator('[aria-labelledby="kumpulkan-tanya"]');
    await tanya.waitFor();
    await R.langkah({ aksi: `${nama}: «Kumpulkan»`, harap: "asks once before handing in", teramati: (await tanya.innerText()).replace(/\s+/g, " "), cocok: /tidak bisa diubah|cannot be changed/i.test(await tanya.innerText()), p });
    await tanya.getByRole("button", { name: /^(Kumpulkan|Submit)$/ }).click();
    await p.waitForURL((u) => !/\/penguasaan$/.test(u.pathname), { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(2000); await siap(p);
    if (!/Belum lulus|Lulus|Not passed|Passed/.test(await isi(p))) { await p.goto(`${APP}/belajar/${tugas}/hasil`); await siap(p); }
    const t = await isi(p);
    const belum = /Belum lulus|Not passed/i.test(t), sudah = /(^|[^m] )Lulus[.!]|You passed|(^| )Passed[.!]/.test(t);
    await R.langkah({ aksi: `${nama}: the result`, harap: h.lulus ? "«Lulus»" : "«Belum lulus»", teramati: t.slice(0, 900), cocok: h.lulus ? sudah && !belum : belum, p });
    const angka = t.match(/\d+ dari \d+[^.]*|\d+ of \d+[^.]*|\d+\s*%/g);
    await R.langkah({ aksi: `${nama}: any count on the result page`, harap: `if a count is shown, it is ${h.benar} of ${h.n}`, teramati: angka ? angka.join(" · ") : "no count or percentage shown", cocok: angka ? angka.some((a) => a.startsWith(`${h.benar} dari ${h.n}`) || a.startsWith(`${h.benar} of ${h.n}`) || a === `${Math.round((100 * h.benar) / h.n)}%`) : null });
    const db = diDb();
    await R.langkah({ oleh: "fixture", aksi: `${nama}: the database`, harap: `FINALIZED, mastery ${h.benar}/${h.n}, required ${h.wajibSalah ? "not met" : "met"}`, teramati: db, cocok: /^FINALIZED /.test(db) && new RegExp(`mastery ${(h.benar / h.n).toString().replace(".", "\\.")}0*( |$)`).test(db) && db.includes(`required questions ${h.wajibSalah ? "not met" : "met"}`) });
  }
  await p.goto(`${APP}/belajar/${tugas}`); await siap(p);
  await R.langkah({ aksi: "Back on the chapter after both attempts", harap: "the result in force and what comes next; no further attempt offered", cocok: /Lihat hasil|See (the|your) result/i.test(await isi(p)) && !/Mulai Uji Penguasaan|Start the Mastery/i.test(await isi(p)), teramati: (await isi(p)).slice(0, 700), p });
  await p.goto(`${APP}/belajar/${tugas}/penguasaan`); await siap(p);
  const tombol = await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).count();
  await R.langkah({ aksi: "Asks for Uji Penguasaan a third time", harap: "no start button; says why", teramati: `${tombol ? "a start button is offered" : "no start button"}: ${(await isi(p)).slice(0, 400)}`, cocok: tombol === 0, p });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
