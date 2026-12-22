// E11: both attempts used up without a pass; the teacher asks for one more; the head of department approves; the extra
// sitting is interrupted (the browser is closed) and resumed with the teacher's permission; then it is passed. Expected
// end, written before any run: one passing result in force, the two earlier attempts kept, no further attempt.
// It starts where E08 ends (run e08.mjs first, same width).
import { baca } from "./lib.mjs";
import { APP, browser, tenang, masuk } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
const GURU = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
const KAPRODI = { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
const NAMA = "Siswa Siklus Email (sintetis)";
const R = rekam("E11", {
  judul: "Attempts used up, one more asked and approved, the sitting interrupted and resumed, one result in force",
  mulai: "the learner of E08, mapped; two attempts allowed, pass mark 60%",
  peran: "learner, teacher, head of department",
  akhir: "one passing result in force, history kept, no further attempt",
  skrip: "e11.mjs",
}, LEBAR);

const tugas = baca(`select a.id from learning_assignments a join institutions n on n.id=a.institution_id where n.slug like 'synth-siklus%'`);
const kelas = baca(`select node_id from learning_assignments where id='${tugas}'`);
const up = baca(`select aa.id from assessment_assignments aa join assessment_definitions d on d.id=aa.assessment_definition_id where d.mode='POST_TEST' and aa.node_id='${kelas}' order by aa.created_at desc limit 1`);
const aku = baca(`select ac.person_id from accounts ac join auth.users u on u.id=ac.auth_user_id where u.email='${MURID.email}'`);
const sesi = () => baca(`select coalesce(string_agg(s.status::text || coalesce(' ' || r.mastery, ''), '; ' order by s.created_at), 'none') from assessment_sessions s left join lateral (select mastery from assessment_results x where x.session_id=s.id union all select mastery from official_results y where y.session_id=s.id limit 1) r on true where s.person_id='${aku}' and s.mode='POST_TEST'`);
const terbuka = () => baca(`select coalesce(string_agg(left(s.id::text,8) || ' ' || s.status::text || ' answered ' || (select count(distinct x.presented_item_id) from responses x where x.session_id=s.id), ', '), 'none') from assessment_sessions s where s.person_id='${aku}' and s.mode='POST_TEST' and s.status in ('CREATED','IN_PROGRESS','PAUSED')`);
const minta = () => baca(`select coalesce(string_agg(status::text, ',' order by requested_at), 'none') from attempt_requests where person_id='${aku}'`);
const lulus = () => baca(`select public.lulus_berlaku('${aku}', '${tugas}')`);

const salah = (q) => ({ opsi: [q.opsi.find((o) => !o.benar)], benar: false, kata: "wrong" });
const benar = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
const tombolMulai = (p) => p.getByRole("button", { name: /^(Mulai|Start)/ }).filter({ visible: true });
const buka = async (p, path) => { await p.goto(APP + path); await siap(p); return isi(p); };
const serahkan = async (p) => {
  await p.getByRole("button", { name: /^(Kumpulkan|Selesaikan|Submit)/ }).filter({ visible: true }).first().click();
  const tanya = p.locator('[aria-labelledby="kumpulkan-tanya"]');
  await tanya.waitFor();
  await tanya.getByRole("button", { name: /^(Kumpulkan|Submit)$/ }).click();
  await p.waitForURL((u) => !/\/penguasaan$/.test(u.pathname), { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(2000); await siap(p);
};

try {
  const bank = bankSoal(baca, "synth-siklus%", "POST_TEST");
  let p = await masuk(MURID, LEBAR); await siap(p);
  for (const n of [1, 2]) {
    await buka(p, `/belajar/${tugas}/penguasaan`);
    await tombolMulai(p).first().click();
    await kerjakan(p, bank, salah);
    await serahkan(p);
    let t = await isi(p);
    if (!/Belum lulus|Not passed/.test(t)) t = await buka(p, `/belajar/${tugas}/hasil`);
    await R.langkah({ aksi: `Attempt ${n}: every question answered wrong, handed in`, harap: `«Belum lulus»; the database holds ${n} finished sitting(s) at mastery 0; not passed in force`, teramati: `${t.slice(0, 500)} || ${sesi()} || passed in force: ${lulus()}`, cocok: /Belum lulus|Not passed/.test(t) && sesi() === Array(n).fill("FINALIZED 0.0000").join("; ") && lulus() === "f", p });
  }
  await buka(p, `/belajar/${tugas}/penguasaan`);
  let t = await isi(p);
  await R.langkah({ aksi: "Asks for Uji Penguasaan again, attempts used up", harap: "no start button; says the attempts are used up and whom to ask", teramati: t.slice(0, 600), cocok: (await tombolMulai(p).count()) === 0 && /(kesempatan|attempt)/i.test(t) && /guru|teacher/i.test(t), p });

  const g = await masuk(GURU, LEBAR); await siap(g);
  const halGuru = `/mengajar/${kelas}/siapa?penugasan=${up}`;
  await buka(g, halGuru);
  await g.getByRole("link", { name: `Atur · ${NAMA}` }).first().click();
  const kirim = g.getByRole("button", { name: /Kirim permintaan|Send request/i }).first();
  await kirim.waitFor(); await tenang(g);
  await R.langkah({ oleh: "product", aksi: "Teacher opens «Atur» for the learner", harap: "offers to ask for one more attempt, and says another person decides", teramati: (await isi(g)).slice(0, 900), cocok: /Minta satu kesempatan lagi|Request one more attempt/i.test(await isi(g)) && /setuju|disetujui|approv/i.test(await isi(g)), p: g });
  await g.getByRole("textbox", { name: /^(Alasan|Reason)$/i }).first().fill("Sintetis: murid sudah membaca lagi, mohon satu kesempatan.");
  await kirim.click(); await g.waitForTimeout(1500); await tenang(g);
  await R.langkah({ aksi: "Teacher sends the request", harap: "the screen says it waits for approval; one request PENDING; nothing granted yet", teramati: `${(await isi(g)).slice(0, 500)} || requests: ${minta()}`, cocok: minta() === "PENDING" && /menunggu persetujuan|waiting for approval/i.test(await isi(g)), p: g });
  await buka(p, `/belajar/${tugas}/penguasaan`);
  await R.langkah({ aksi: "Learner looks while the request waits", harap: "still no start button", teramati: (await isi(p)).slice(0, 300), cocok: (await tombolMulai(p).count()) === 0, p });
  await g.goto(`${APP}/konfigurasi/kesempatan`); await tenang(g);
  const setujuGuru = await g.getByRole("button", { name: /^(Setujui|Approve)/ }).count();
  await R.langkah({ aksi: "Teacher tries the approval page", harap: "the teacher cannot approve their own request: no «Setujui»", teramati: `${new URL(g.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}: ${setujuGuru} approve button(s)`, cocok: setujuGuru === 0, p: g });

  const k = await masuk(KAPRODI, LEBAR); await siap(k);
  const ruang = k.getByRole("button", { name: /Saya memimpin bagian sekolah|I lead part of the school/i }).first();
  if (await ruang.isVisible().catch(() => false)) { await ruang.click(); await tenang(k); }
  await buka(k, "/pimpinan");
  const tautan = k.getByRole("link", { name: /permintaan kesempatan tambahan|requests for an extra attempt/i }).first();
  if (await tautan.count()) { await tautan.click(); await tenang(k); await siap(k); }
  await R.langkah({ aksi: "Head of department opens the requests", harap: "the request with the learner, the teacher's reason and the result so far", teramati: (await isi(k)).slice(0, 900), cocok: (await isi(k)).includes(NAMA) && /mohon satu kesempatan/.test(await isi(k)), p: k });
  await k.getByRole("button", { name: new RegExp(`^(Setujui|Approve)\\s*·\\s*${NAMA.replace(/[()]/g, "\\$&")}`) }).first().click();
  await k.waitForTimeout(2000); await tenang(k);
  await R.langkah({ aksi: "Head of department presses «Setujui»", harap: "the request is APPROVED; earlier results unchanged", teramati: `${(await isi(k)).slice(0, 400)} || requests: ${minta()} || ${sesi()}`, cocok: minta() === "APPROVED" && sesi() === "FINALIZED 0.0000; FINALIZED 0.0000", p: k });

  await buka(p, `/belajar/${tugas}/penguasaan`);
  await R.langkah({ aksi: "Learner opens Uji Penguasaan after the approval", harap: "a start button is offered", teramati: (await isi(p)).slice(0, 500), cocok: (await tombolMulai(p).count()) > 0, p });
  await tombolMulai(p).first().click();
  const awal = await kerjakan(p, bank, benar, undefined, 2);
  const sebelum = terbuka();
  await R.langkah({ oleh: "fixture", aksi: "Answers two questions, then the browser is closed without signing out", harap: "one open sitting with 2 answers", teramati: sebelum, cocok: awal.length === 2 && /IN_PROGRESS answered 2$/.test(sebelum), p });
  await p.context().close();

  p = await masuk(MURID, LEBAR); await siap(p);
  t = await buka(p, `/belajar/${tugas}/penguasaan`);
  await R.langkah({ aksi: "Signs in again and opens Uji Penguasaan", harap: "says the teacher's permission is needed; the same sitting is still open with 2 answers", teramati: `${t.slice(0, 500)} || ${terbuka()}`, cocok: /diizinkan guru|teacher.{0,20}permission/i.test(t) && terbuka() === sebelum, p });

  await buka(g, halGuru);
  await g.getByRole("link", { name: `Atur · ${NAMA}` }).first().click();
  const izin = g.locator("form", { has: g.locator("#atur-izinkan-alasan") }).first();
  await izin.waitFor(); await tenang(g);
  const janji = (await isi(g)).match(/(Izinkan|Allow) [^?]*\?[^.]*\.[^.]*\.[^.]*\./)?.[0] ?? "";
  await izin.locator("#atur-izinkan-alasan").fill("Sintetis: komputernya tertutup; boleh dilanjutkan.");
  await izin.getByRole("button", { name: /^(Izinkan|Allow)$/i }).click();
  await g.waitForTimeout(1500); await tenang(g);
  await R.langkah({ aksi: "Teacher allows the learner to continue", harap: "asks in words that the saved answers stay, then says it is allowed", teramati: `${janji} || ${(await isi(g)).slice(0, 300)}`, cocok: /tetap ada|kept/i.test(janji) && /dapat melanjutkan sampai|can continue until/i.test(await isi(g)), p: g });

  await buka(p, `/belajar/${tugas}/penguasaan`);
  for (const nama of [/^(Coba lagi|Try again)$/i, /^(Lanjutkan|Continue)/i, /Lanjutkan di sini|Continue here/i]) {
    const b = p.getByRole("button", { name: nama }).or(p.getByRole("link", { name: nama })).filter({ visible: true }).first();
    if (await b.isVisible().catch(() => false)) { await b.click(); await tenang(p); }
  }
  await R.langkah({ aksi: "Learner continues", harap: "the same sitting opens, still with 2 answers in the database", teramati: `${terbuka()} || ${(await isi(p)).slice(0, 400)}`, cocok: terbuka() === sebelum && (await p.locator("button.pin-op").count()) > 0, p });
  // back to the first question, so that the two answered before the interruption are on screen again
  const kembali = p.getByRole("button", { name: /^(Kembali|Back|Previous)$/ }).filter({ visible: true }).first();
  for (let n = 0; n < 6 && (await kembali.count()) && (await kembali.isEnabled()); n++) { await kembali.click(); await p.waitForTimeout(600); }
  const lanjutan = await kerjakan(p, bank, benar);
  const dipilih = awal.map((a) => lanjutan.find((x) => x.soal.id === a.soal.id)?.sudahDipilih);
  await R.langkah({ aksi: "The two questions answered before the interruption", harap: "each still shows its chosen option(s)", teramati: awal.map((a, i) => `question ${i + 1}: ${dipilih[i] === undefined ? "not shown again" : `${dipilih[i]} option(s) shown chosen, ${a.opsi.length} were chosen`}`).join("; "), cocok: awal.every((a, i) => dipilih[i] === a.opsi.length) });
  await serahkan(p);
  t = await isi(p);
  if (!/Lulus|Passed/.test(t)) t = await buka(p, `/belajar/${tugas}/hasil`);
  await R.langkah({ aksi: "Finishes, every question right, hands in", harap: "«Lulus»; three finished sittings (0, 0, 1); passed in force", teramati: `${t.slice(0, 600)} || ${sesi()} || passed in force: ${lulus()}`, cocok: !/Belum lulus|Not passed/.test(t) && /Lulus|Passed/.test(t) && sesi() === "FINALIZED 0.0000; FINALIZED 0.0000; FINALIZED 1.0000" && lulus() === "t", p });
  t = await buka(p, `/belajar/${tugas}/penguasaan`);
  await R.langkah({ aksi: "Asks for Uji Penguasaan once more", harap: "no start button; says the learner has passed", teramati: t.slice(0, 400), cocok: (await tombolMulai(p).count()) === 0 && /sudah lulus|already passed/i.test(t), p });
  await buka(g, `/mengajar/${kelas}/murid/${aku}`);
  t = await isi(g);
  await R.langkah({ aksi: "Teacher opens the learner's page", harap: "says both assessments are handed in; no figure, because this seeded school is synthetic and its results do not count as evidence", teramati: t.slice(0, 900), cocok: /(Sudah mengumpulkan|Submitted)/i.test(t) && /Belum ada bukti yang memenuhi syarat|No qualifying evidence/i.test(t), p: g });
  await R.langkah({ oleh: "fixture", aksi: "The teacher's view of the result in force and of the earlier attempts", harap: "the passing result in force, earlier attempts kept: needs a school whose results count", teramati: "not walked: this school is synthetic" });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
