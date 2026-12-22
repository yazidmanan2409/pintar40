// E02: a school admin records a new teacher and a new pupil who have no account. The teacher activates by email, the
// pupil by class card, each signs in for the first time, answers «Komputer siapa ini?», sees the tour and lands on
// their own home. Every step through the product. Local stack, synthetic people.
import { muatUlang, baca } from "./lib.mjs";
import { APP, BAHASA, orang, browser, tenang, teks, halaman, masuk, perangkat, lewati } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { aktifkan, tur, jumlahSurel } from "./aktivasi.mjs";
import { catatOrang } from "./pendataan.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const GURU = { nama: "Dewi Lestari Uji", email: "dewi@uji-dua.pintar.test", username: "dewi_lestari_uji", pin: "2817", sandi: "Sintetis-Uji-Dua-2026!Qz" };
const MURID = { nama: "Lala Uji Coba" };

const R = rekam("E02", {
  judul: "a recorded person with no account becomes a signed-in teacher by email and a signed-in pupil by class card",
  mulai: "base world with class 4A of SD Sintetis Melati and its school admin (fixture); neither person is recorded",
  peran: "school admin, teacher, pupil",
  akhir: "each lands on their own home",
  skrip: "e02.mjs",
}, LEBAR);

const siap = async (p) => {
  await p.waitForFunction(() => !/Memuat halaman|Loading page/.test(document.querySelector("main")?.innerText ?? "Memuat halaman"));
  await tenang(p); await lewati(p);
};
const isi = async (p) => rata(await p.locator("main").innerText());
const orangDb = (nama) => baca(`select count(*)||' person(s); accounts '||(select count(*) from accounts a join persons q on q.id=a.person_id where q.display_name='${nama}')||'; roles '||coalesce((select string_agg(r.role::text||' at '||n.name, ', ') from role_assignments r join persons q on q.id=r.person_id join org_nodes n on n.id=r.scope_node_id where q.display_name='${nama}' and r.revoked_at is null),'none') from persons p where p.display_name='${nama}'`);

try {
  muatUlang("mulai-kelas");
  const a = await masuk(orang("sd.admin"), LEBAR); await siap(a);
  await R.langkah({ oleh: "fixture", aksi: "Neither person is recorded", harap: "0 of each", teramati: `${orangDb(GURU.nama)} / ${orangDb(MURID.nama)}`, cocok: /^0 /.test(orangDb(GURU.nama)) && /^0 /.test(orangDb(MURID.nama)) });
  await catatOrang(R, a, GURU.nama, { kelas: null }, orangDb);
  await catatOrang(R, a, MURID.nama, { kelas: "4A" }, orangDb);

  // ── the teacher's account, by email; the pupil's, by class card
  await a.goto(`${APP}/aktivasi`); await siap(a);
  const barisGuru = a.locator("li.pin-akt-orang", { hasText: GURU.nama }).first();
  await barisGuru.locator('input[type="email"]').fill(GURU.email);
  await barisGuru.getByRole("button", { name: /^(Aktifkan dengan email|Activate by email)/ }).click();
  await barisGuru.locator('input[type="email"]').waitFor({ state: "detached" }).catch(() => {});
  await siap(a);
  await R.langkah({ aksi: "Aktivasi: the teacher's row, address, «Aktifkan dengan email»", harap: "an account for the address; says what the teacher does next; no email sent yet", teramati: `${rata(await barisGuru.innerText().catch(() => "row gone"))} · ${(await isi(a)).slice(0, 300)} · database: ${orangDb(GURU.nama)} · emails: ${await jumlahSurel(GURU.email)}`, cocok: /accounts 1/.test(orangDb(GURU.nama)), p: a });
  await a.goto(`${APP}/aktivasi`); await siap(a);
  const barisMurid = a.locator("li.pin-akt-orang", { hasText: MURID.nama }).first();
  await barisMurid.getByRole("button", { name: /^(Buat kartu kelas|Make a class card)/ }).click();
  const lembar = a.locator(".pin-akt-lembar li.pin-akt-kartu").filter({ hasText: MURID.nama }).first();
  await lembar.waitFor({ timeout: 60000 });
  // the sheet holds the pupil's PIN: read here, never captured or written
  const [kartu, pinKartu] = await lembar.locator("dd.pin-num").evaluateAll((ds) => ds.map((d) => (d.textContent ?? "").trim()));
  await R.langkah({ aksi: "Aktivasi: the pupil's row, «Buat kartu kelas»", harap: "a card number and a PIN, shown once", teramati: `number of ${kartu?.length} characters, PIN of ${pinKartu?.length}; the sheet is not captured; database: ${orangDb(MURID.nama)}`, cocok: !!kartu && !!pinKartu && /accounts 1/.test(orangDb(MURID.nama)) });

  // ── the teacher's role
  await a.goto(`${APP}/konfigurasi/roles#roles`); await siap(a);
  const form = a.locator("form").filter({ has: a.locator('select[name="role"]') }).filter({ has: a.locator('select[name="person"]') });
  const nilai = async (nama, t) => form.locator(`select[name="${nama}"] option`).filter({ hasText: t }).first().getAttribute("value");
  await form.locator('select[name="person"]').selectOption(await nilai("person", GURU.nama));
  await form.locator('select[name="role"]').selectOption("EDUCATOR");
  await form.locator('select[name="scope"]').selectOption(await nilai("scope", "4A"));
  await form.locator('input[name="valid_until"]').fill("2027-06-30");
  await form.getByRole("button", { name: /^(Berikan peran|Give role|Grant role)/ }).click();
  await a.waitForURL(/hasil=/); await siap(a);
  await R.langkah({ aksi: "Peran & akses: Guru of 4A until 30 Jun 2027", harap: "given", teramati: `database: ${orangDb(GURU.nama)}`, cocok: /EDUCATOR at 4A/.test(orangDb(GURU.nama)), p: a });

  // ── the teacher, on a browser of their own
  const g = await halaman(LEBAR);
  await aktifkan(g, GURU, R, "Teacher");
  // nothing here may press «Lewati tur»: the tour is part of the journey
  await g.waitForFunction(() => !/Memuat halaman|Loading page/.test(document.querySelector("main")?.innerText ?? "Memuat halaman")); await tenang(g);
  await tur(g, R, "Teacher");
  await tenang(g);
  await R.langkah({ aksi: "Teacher: where they are after the tour", harap: "the teaching page with their class 4A", teramati: `${new URL(g.url()).pathname}: ${(await isi(g)).slice(0, 500)}`, cocok: /^\/mengajar/.test(new URL(g.url()).pathname) && /4A/.test(await isi(g)), p: g });

  // ── the pupil, on a browser of their own
  const m = await halaman(LEBAR);
  await m.goto(`${APP}/masuk`); await tenang(m);
  await m.getByRole("button", { name: /kartu kelas|class card/i }).first().click();
  await m.locator("#kartu").waitFor();
  await R.langkah({ aksi: "Pupil: «Gunakan kartu kelas» on the sign-in page", harap: "asks for the card number and the PIN", cocok: (await m.locator("#kartu").count()) === 1 && (await m.locator("#pin").count()) === 1, teramati: (await teks(m)).slice(0, 300), p: m });
  await m.locator("#kartu").fill(kartu); await m.locator("#pin").fill(pinKartu); await m.locator("#pin").press("Enter");
  await m.waitForURL((u) => !u.pathname.startsWith("/masuk")); await tenang(m);
  const ditanya = new URL(m.url()).pathname === "/perangkat";
  await R.langkah({ aksi: "Pupil: is «Komputer siapa ini?» asked after the card?", harap: "not asked: a card sign-in has its own shared-computer mode", cocok: !ditanya, teramati: ditanya ? (await teks(m)).slice(0, 400) : `not asked; landed on ${new URL(m.url()).pathname}`, p: m });
  if (ditanya) await perangkat(m);
  await m.waitForFunction(() => !/Memuat halaman|Loading page/.test(document.querySelector("main")?.innerText ?? "Memuat halaman")); await tenang(m);
  await tur(m, R, "Pupil");
  await tenang(m);
  await R.langkah({ aksi: "Pupil: where they are after the tour", harap: "their own learning page, with what is open for class 4A", teramati: `${new URL(m.url()).pathname}: ${(await isi(m)).slice(0, 500)}`, cocok: new URL(m.url()).pathname === "/belajar", p: m });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
