// E16: a teacher as «peserta» in professional learning, the whole successful path: opens the chapter, Pemetaan Awal, a
// lesson, Uji Penguasaan passed, then what the facilitator sees. World: fiksasi s3b-pd (the enrolment is a product
// function; the chapter's content is authored by the fixture). The interrupted path is a separate matter, not walked here.
import { baca, muatUlang } from "./lib.mjs";
import { APP, browser, tenang, masuk, orang } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const PESERTA = { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
const FASIL = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
const R = rekam("E16", {
  judul: "A teacher as peserta: enrol, read, sit, result, and the facilitator's view",
  mulai: "the professional-learning class of fiksasi s3b-pd; one enrolled teacher",
  peran: "peserta (a teacher), facilitator",
  akhir: "the peserta finishes; the facilitator's record shows it, without their answers",
  skrip: "e16.mjs",
}, LEBAR);
muatUlang("s3b-pd");
const kelas = String(orang("s3b.pd.kelas")).replace(/"/g, "");
const tugas = baca(`select a.id from learning_assignments a where a.node_id='${kelas}' order by a.created_at desc limit 1`);
const up = baca(`select aa.id from assessment_assignments aa join assessment_definitions d on d.id=aa.assessment_definition_id where aa.learning_assignment_id='${tugas}' and d.mode='POST_TEST'`);
const aku = baca(`select ac.person_id from accounts ac join auth.users u on u.id=ac.auth_user_id where u.email='${PESERTA.email}'`);
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "");
const buka = async (p, path) => { await p.goto(APP + path); await siap(p); await tenang(p); return bersih(p); };
const benar = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
const serahkan = async (p) => {
  await p.getByRole("button", { name: /^(Kumpulkan|Selesaikan|Submit)/ }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const tanya = p.locator('[aria-labelledby="kumpulkan-tanya"]');
  if (await tanya.count()) await tanya.getByRole("button", { name: /^(Kumpulkan|Submit)$/ }).click();
  else { const ya = p.getByRole("button", { name: /^(Ya, |Selesaikan sekarang)/ }).filter({ visible: true }).first(); if (await ya.count()) await ya.click(); }
  await p.waitForURL((u) => !/\/(penguasaan|pemetaan)$/.test(u.pathname), { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1500); await siap(p);
};

try {
  const p = await masuk(PESERTA, LEBAR); await siap(p);
  let t = await buka(p, "/belajar");
  await R.langkah({ aksi: "The peserta opens «Belajar»", harap: "the professional-learning chapter is listed, with a way in", teramati: t.slice(0, 700), cocok: /Pola Bilangan/i.test(t), p });
  t = await buka(p, `/belajar/${tugas}/pemetaan`);
  await R.langkah({ aksi: "Opens Pemetaan Awal", harap: "says it is not an exam", teramati: t.slice(0, 400), cocok: /bukan ujian|not an exam/i.test(t), p });
  await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
  await kerjakan(p, bankSoal(baca, `id:${tugas}`, "PRE_TEST"), benar); await serahkan(p);
  t = await bersih(p);
  await R.langkah({ aksi: "Finishes Pemetaan Awal", harap: "the reading map, no score", teramati: t.slice(0, 500), cocok: /\/peta$/.test(new URL(p.url()).pathname) && !/\d+\s*%|\d+ dari \d+/.test(t), p });
  const pelajaran = p.locator("main a[href*='/pelajaran/']").first();
  await pelajaran.click(); await p.waitForURL(/\/pelajaran\//); await siap(p);
  t = await bersih(p);
  await R.langkah({ aksi: "Opens a lesson from the map", harap: "the lesson's text", teramati: t.slice(0, 300), cocok: /Pelajaran|halaman/i.test(t), p });
  t = await buka(p, `/belajar/${tugas}/penguasaan`);
  await R.langkah({ aksi: "Opens Uji Penguasaan", harap: "before starting: the number of questions; nothing addressed to a pupil («guru Anda»)", teramati: t.slice(0, 700), cocok: /JUMLAH SOAL/i.test(t) && !/guru Anda/i.test(t), p });
  await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
  const j = await kerjakan(p, bankSoal(baca, `id:${tugas}`, "POST_TEST"), benar); await serahkan(p);
  t = await bersih(p);
  if (!/Lulus/.test(t)) t = await buka(p, `/belajar/${tugas}/hasil`);
  await R.langkah({ aksi: "Every question right, hands in", harap: `«Lulus», ${j.length} of ${j.length}; nothing addressed to a pupil, no promise of another attempt`, teramati: t.slice(0, 800), cocok: /Lulus\./.test(t) && !/Belum lulus/.test(t) && t.includes(`${j.length} dari ${j.length}`) && !/guru Anda|Kesempatan ke-2/i.test(t), p });
  t = await buka(p, `/belajar/${tugas}/penguasaan`);
  await R.langkah({ aksi: "Asks for Uji Penguasaan again", harap: "no start button; already passed", teramati: t.slice(0, 300), cocok: (await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).count()) === 0 && /sudah lulus/i.test(t), p });
  t = await buka(p, "/belajar");
  await R.langkah({ aksi: "Back on «Belajar»", harap: "the chapter reads finished, with its result", teramati: t.slice(0, 700), cocok: /Pola Bilangan/i.test(t) && /Selesai|Lulus|Lihat hasil/i.test(t), p });

  const g = await masuk(FASIL, 1280); await siap(g);
  t = await buka(g, `/pengembangan/${kelas}`);
  await R.langkah({ aksi: "The facilitator opens the professional-learning record", harap: "the peserta by name, with what they completed; no answers, no per-question record", teramati: t.slice(0, 900), cocok: t.includes("Kaprodi Siklus") && /Lulus|selesai|100\s*%/i.test(t) && !/menjawab tepat|jawaban salah/i.test(t), p: g });
  await R.langkah({ aksi: "The same record: the «Hasil» column", harap: "whether the peserta passed. Not judged here: the column reads official results, which leave out synthetic schools, so it shows «—»", teramati: (await g.locator("main table tbody tr").first().innerText()).replace(/\s+/g, " "), cocok: null, p: g });
  t = await buka(g, `/mengajar/${kelas}/soal?penugasan=${up}`);
  await R.langkah({ aksi: "The facilitator tries the per-question page", harap: "no per-question record is shown: the refusal page, or the space chooser (by the facilitator's active space, D-132)", teramati: `${new URL(g.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}: ${t.slice(0, 300)}`, cocok: !/menjawab tepat|Kunci ·/i.test(t), p: g });
  t = await buka(g, `/mengajar/${kelas}/murid/${aku}`);
  await R.langkah({ aksi: "The facilitator tries the pupil-record page of the peserta", harap: "no pupil record is shown: the refusal page (with the way to the professional-learning record), or the space chooser", teramati: `${new URL(g.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}: ${t.slice(0, 300)}`, cocok: /belum tersedia untuk akun Anda|Mau ke mana/i.test(t) && !/Hasil resmi|Penguasaan yang tercatat/i.test(t), p: g });
  await R.langkah({ oleh: "fixture", aksi: "The database", harap: "two finished sittings, the second at mastery 1", teramati: baca(`select coalesce(string_agg(s.mode::text || ' ' || s.status::text || coalesce(' ' || r.mastery, ''), '; ' order by s.created_at), 'none') from assessment_sessions s left join lateral (select mastery from official_results y where y.session_id=s.id union all select mastery from assessment_results z where z.session_id=s.id limit 1) r on true where s.person_id='${aku}' and s.learning_assignment_id='${tugas}'`), cocok: /^PRE_TEST FINALIZED.*; POST_TEST FINALIZED 1\.0000$/.test(baca(`select string_agg(s.mode::text || ' ' || s.status::text || coalesce(' ' || r.mastery, ''), '; ' order by s.created_at) from assessment_sessions s left join lateral (select mastery from official_results y where y.session_id=s.id union all select mastery from assessment_results z where z.session_id=s.id limit 1) r on true where s.person_id='${aku}' and s.learning_assignment_id='${tugas}'`)) });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
