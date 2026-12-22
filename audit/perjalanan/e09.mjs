// E09: after the reading map, the learner reads, leaves, comes back and practises with the worked examples. The place
// is kept, and nothing of the official record changes (read in the database before and after). It starts where E08
// ends (run e08.mjs first at the same width). Local stack, synthetic people.
import { baca } from "./lib.mjs";
import { APP, BAHASA, browser, tenang, halaman, perangkat, lewati } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

const R = rekam("E09", {
  judul: "read, leave, come back and practise",
  mulai: "the learner of E08: Pemetaan Awal finished, each lesson opened at most at its first page",
  peran: "learner",
  akhir: "the place is kept; practice changes no official result",
  skrip: "e09.mjs",
}, LEBAR);

const tugas = baca(`select a.id from learning_assignments a join institutions n on n.id=a.institution_id where n.slug like 'synth-siklus%'`);
const aku = baca(`select ac.person_id from accounts ac join auth.users u on u.id=ac.auth_user_id where u.email='${MURID.email}'`);
// everything official of this learner, as one fingerprint and in words
const resmi = () => baca(`select 'sittings '||(select count(*)||' ['||coalesce(string_agg(s.mode::text||' '||s.status::text, ', ' order by s.created_at),'')||']' from assessment_sessions s where s.person_id='${aku}')||' · answers '||(select count(*) from responses r join assessment_sessions s on s.id=r.session_id where s.person_id='${aku}')||' · official answers '||(select count(*) from official_responses r join assessment_sessions s on s.id=r.session_id where s.person_id='${aku}')||' · certificates '||(select count(*) from certificates c where c.person_id='${aku}')`);
const posisi = () => baca(`select coalesce(string_agg(l.title||' '||p.furthest_position||'/'||coalesce(p.total_positions::text,'?'), ', ' order by l.ordinal, l.title), 'nothing read') from lesson_progress p join lessons l on l.id=p.lesson_id where p.person_id='${aku}'`);

const masukBaru = async () => {
  const p = await halaman(LEBAR);
  await p.goto(`${APP}/masuk`); await tenang(p);
  await p.locator("#identitas").fill(MURID.email); await p.locator("#password").fill(MURID.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await tenang(p); await perangkat(p); await siap(p);
  return p;
};
const halamanKini = async (p) => rata(await p.locator("main [data-posisi]").first().innerText().catch(() => "no page count"));
const maju = async (p) => { await p.getByRole("button", { name: /^(Halaman berikutnya|Next page)$/ }).filter({ visible: true }).first().click(); await p.waitForTimeout(900); };

try {
  if (!tugas || !aku) throw new Error("the E08 learner is not in this world: run e08.mjs first");
  const sebelum = resmi();
  await R.langkah({ oleh: "fixture", aksi: "The official record before any reading", harap: "one finished Pemetaan Awal, no certificate, no lesson read past its first page", teramati: `${sebelum} · read: ${posisi()}`, cocok: /sittings 1 \[PRE_TEST FINALIZED\]/.test(sebelum) && /certificates 0/.test(sebelum) && !/ [2-9]\//.test(posisi()) });
  const a = await masukBaru();
  await a.goto(`${APP}/belajar/${tugas}`); await siap(a);
  await R.langkah({ aksi: "Opens the chapter", harap: "both lessons, neither read", cocok: /Pecahan Senilai/.test(await isi(a)) && /Menjumlahkan Pecahan/.test(await isi(a)), teramati: (await isi(a)).slice(0, 400), p: a });
  await a.goto(`${APP}/belajar/${tugas}/peta`); await siap(a);
  const petaAwal = (await a.locator(".pin-peta .pin-claim").allInnerTexts()).join(" | ");
  await a.goto(`${APP}/belajar/${tugas}`); await siap(a);
  const tautan = a.locator("main a[href*='/pelajaran/']").filter({ hasText: "Pecahan Senilai" }).first();
  const alamat = await tautan.getAttribute("href");
  await tautan.click(); await a.waitForURL(/pelajaran/); await siap(a);
  const awal = await halamanKini(a);
  await R.langkah({ aksi: "Opens «Pecahan Senilai»", harap: "its first page", cocok: /(halaman|page) 1 (dari|of)/i.test(awal), teramati: `${awal}: ${(await isi(a)).slice(0, 250)}`, p: a });
  const banyak = Number(/(?:halaman|page) \d+ (?:dari|of) (\d+)/i.exec(awal)?.[1] ?? 0);
  if (banyak < 3) throw new Error(`the lesson needs at least three pages to be left in the middle: ${awal}`);
  await maju(a);   // stops in the middle: page 2
  const tinggal = await halamanKini(a);
  await a.waitForTimeout(1500);
  await R.langkah({ aksi: "Reads on to a later page", harap: "the page is saved", teramati: `${tinggal} · database: ${posisi()} · page says: ${/[^.]*[Tt]ersimpan\.|[^.]*[Ss]aved\./.exec(await isi(a))?.[0] ?? "nothing about saving"}`, cocok: new RegExp(`Pecahan Senilai 2/`).test(posisi()), p: a });
  const contoh = a.getByRole("button", { name: /^(Tampilkan langkah berikutnya|Show the next step)/ });
  if (await contoh.count()) {
    const panjang0 = (await a.locator("section.pin-contoh").innerText()).length;
    await contoh.first().click(); await a.waitForTimeout(600);
    await R.langkah({ aksi: "Practises: «Tampilkan langkah berikutnya» on the worked example", harap: "one more step shown", cocok: (await a.locator("section.pin-contoh").innerText()).length > panjang0, teramati: (await isi(a)).slice(0, 500), p: a });
  }
  await a.getByRole("link", { name: /Perjalanan belajar|Your learning/ }).first().click(); await a.waitForURL((u) => !/pelajaran/.test(u.pathname)); await siap(a);
  await R.langkah({ aksi: "Leaves by the way back, to the chapter", harap: "the chapter names the step the learner is on", cocok: /LANGKAH ANDA SEKARANG|YOUR STEP/i.test(await isi(a)), teramati: (await isi(a)).slice(0, 450), p: a });
  await a.context().close();

  // ── another day, another device
  const b = await masukBaru();
  await R.langkah({ aksi: "Signs in again on another browser", harap: "«Belajar» names the next step", cocok: /LANGKAH BERIKUTNYA|NEXT STEP/i.test(await isi(b)), teramati: (await isi(b)).slice(0, 350), p: b });
  await b.goto(APP + alamat); await siap(b);
  const dibuka = await halamanKini(b);
  await R.langkah({ aksi: "Opens the same lesson there", harap: `the page where they stopped (${tinggal})`, teramati: dibuka, cocok: dibuka === tinggal, p: b });
  // all the worked example's steps, then back a page, then to the end
  for (let i = 0; i < 12; i++) { const c = b.getByRole("button", { name: /^(Tampilkan langkah berikutnya|Show the next step)/ }); if (!(await c.count())) break; await c.first().click(); await b.waitForTimeout(350); }
  const sebelumnya = b.getByRole("button", { name: /^(Halaman sebelumnya|Previous page)$/ }).filter({ visible: true }).first();
  if ((await sebelumnya.count()) && (await sebelumnya.isEnabled())) { await sebelumnya.click(); await b.waitForTimeout(900); }
  await R.langkah({ aksi: "Shows every step of the example, then goes back a page", harap: "going back does not move the saved place back", teramati: `${await halamanKini(b)} · database: ${posisi()}`, cocok: new RegExp(`Pecahan Senilai 2/`).test(posisi()), p: b });
  for (let i = 0; i < 12; i++) { const n = b.getByRole("button", { name: /^(Halaman berikutnya|Next page)$/ }).filter({ visible: true }).first(); if (!(await n.count()) || !(await n.isEnabled())) break; await maju(b); }
  await b.waitForTimeout(1500);
  await R.langkah({ aksi: "Reads to the last page", harap: "the lesson is read to its end, with a way on", cocok: /(halaman|page) (\d+) (dari|of) \2\b/i.test(await halamanKini(b)) && /Pecahan Senilai 3\/3/.test(posisi()) && /Pelajaran berikutnya|Next lesson/i.test(await isi(b)), teramati: `${await halamanKini(b)} · database: ${posisi()} · ${(await isi(b)).slice(-250)}`, p: b });
  await b.goto(`${APP}/belajar/${tugas}`); await siap(b);
  await R.langkah({ aksi: "Back to the chapter", harap: "«Pecahan Senilai» shown as read, the other as next", cocok: /1 (dari|of) 2 (selesai|done|complete)/i.test(await isi(b)), teramati: (await isi(b)).slice(0, 500), p: b });
  await b.goto(`${APP}/belajar/${tugas}/peta`); await siap(b);
  await R.langkah({ aksi: "Opens the reading map again", harap: "the same cards in the same order as before any reading", cocok: petaAwal.length > 0 && (await b.locator(".pin-peta .pin-claim").allInnerTexts()).join(" | ") === petaAwal, teramati: (await isi(b)).slice(0, 400), p: b });

  const sesudah = resmi();
  await R.langkah({ oleh: "fixture", aksi: "The official record after reading and practising", harap: "exactly as before", teramati: `${sesudah} · before: ${sebelum}`, cocok: sesudah === sebelum });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
