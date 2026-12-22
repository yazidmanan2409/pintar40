// E03: sign in, sign out, «Keluar dari semua perangkat», password reset, wrong PINs and lockout, PIN reset by the school.
// End: back in with the new secret, the old one refused. It starts where E02 ends (run e02.mjs first at the same width):
// the teacher E02 activated, who has a recovery PIN, and a world pupil with a class card. Local stack, synthetic people.
import { baca, dunia } from "./lib.mjs";
import { APP, BAHASA, browser, tenang, teks, halaman, masuk, perangkat, lewati, orang } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const MAIL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const GURU = { email: "dewi@uji-dua.pintar.test", password: "Sintetis-Uji-Dua-2026!Qz", pin: "2817" };
const SANDI_BARU = "Sintetis-Uji-Tiga-Baru-2026!Kx", SANDI_AKHIR = "Sintetis-Uji-Tiga-Akhir-2026!Wm";
const PIN_BARU = "5862";

const R = rekam("E03", {
  judul: "signing in and out, a forgotten password, wrong PINs and a reset by the school",
  mulai: "activated accounts: the teacher E02 activated, and a pupil with a class card (world)",
  peran: "teacher, pupil, school admin",
  akhir: "back in with the new secret, the old one refused",
  skrip: "e03.mjs",
}, LEBAR);

const masukDi = async (p, id, sandi) => {
  await p.goto(`${APP}/masuk`); await tenang(p);
  await p.locator("#identitas").fill(id); await p.locator("#password").fill(sandi); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 8000 }).catch(() => {});
  await tenang(p); await perangkat(p);
  if (new URL(p.url()).pathname !== "/masuk") await siap(p).catch(() => {});
  return new URL(p.url()).pathname;
};
const di = async (p) => { await p.reload(); await tenang(p); await p.waitForTimeout(800); return new URL(p.url()).pathname; };
const peringatan = async (p) => rata((await p.locator('[role="alert"], [role="status"]').allInnerTexts().catch(() => [])).join(" | ")).replace(/^[| ]+|[| ]+$/g, "");
async function kodeSurel(email, sesudah) {
  for (let i = 0; i < 30; i++) {
    const j = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json();
    const baru = (j.messages ?? []).filter((m) => new Date(m.Created) > sesudah);
    if (baru.length) {
      const m = await (await fetch(`${MAIL}/api/v1/message/${baru[0].ID}`)).json();
      const kode = /class="pin-kode"[^>]*>([\d\s]+)</.exec(m.HTML ?? "")?.[1]?.replace(/\s+/g, "") ?? null;
      if (kode) return { kode, subjek: m.Subject };
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return { kode: null, subjek: null };
}
const lupaDenganPin = async (p, id, pin) => {
  await p.goto(`${APP}/masuk/lupa`); await tenang(p);
  await p.getByRole("button", { name: /PINTAR ID/ }).first().click();
  await p.locator("#id").fill(id); await p.locator("#pin").fill(pin); await p.locator("#pin").press("Enter");
  await p.waitForTimeout(2000); await tenang(p);
  return { maju: (await p.locator("#ulang").count()) > 0, kata: await peringatan(p) };
};
const passwordBaru = async (p, sandi) => {
  await p.locator("#password").fill(sandi); await p.locator("#ulang").fill(sandi); await p.keyboard.press("Enter");
  await p.getByRole("link", { name: /^(Lanjut|Continue)/ }).first().waitFor();
};

try {
  const orangnya = baca(`select p.pintar_id from persons p join accounts a on a.person_id=p.id join auth.users u on u.id=a.auth_user_id where u.email='${GURU.email}'`);
  if (!orangnya) throw new Error("the E02 teacher is not in this world: run e02.mjs first");

  // ── sign in, sign out
  const A = await halaman(LEBAR), B = await halaman(LEBAR);
  const a1 = await masukDi(A, GURU.email, GURU.password), b1 = await masukDi(B, GURU.email, GURU.password);
  await R.langkah({ aksi: "Teacher signs in on two browsers", harap: "both on the teaching page", teramati: `first ${a1}, second ${b1}`, cocok: a1 === "/mengajar" && b1 === "/mengajar", p: A });
  if (!(await A.getByRole("button", { name: /^(Keluar|Sign out)$/ }).filter({ visible: true }).count())) await A.getByRole("button", { name: /^(Buka menu|Open menu)/ }).click();
  await A.getByRole("button", { name: /^(Keluar|Sign out)$/ }).filter({ visible: true }).first().click();
  await A.waitForURL((u) => u.pathname === "/" || u.pathname.startsWith("/masuk")); await tenang(A);
  const sesudahKeluar = await teks(A);
  await R.langkah({ aksi: "First browser: «Keluar»", harap: "signed out: a public page with a way to sign in, nothing of the teacher", teramati: `${new URL(A.url()).pathname}: ${sesudahKeluar.slice(0, 300)}`, cocok: !/Dewi|Kelas dalam lingkup/.test(sesudahKeluar) && /Saya mengajar|I teach|Masuk|Sign in/.test(sesudahKeluar), p: A });
  await A.goBack(); await tenang(A); await A.waitForTimeout(1500);
  const balik = await teks(A);
  await R.langkah({ aksi: "First browser: the browser's Back", harap: "nothing of the teacher's class is shown", teramati: `${new URL(A.url()).pathname}: ${balik.slice(0, 250)}`, cocok: !/Kelas dalam lingkup|Classes in your/.test(balik), p: A });
  const b2 = await di(B);
  await R.langkah({ aksi: "Second browser is reloaded", harap: "still signed in: «Keluar» left the other alone", teramati: b2, cocok: b2 === "/mengajar" });

  // ── all devices
  await masukDi(A, GURU.email, GURU.password);
  await lewati(B);
  if (!(await B.locator("button.pin-menu-tombol").filter({ visible: true }).count())) await B.getByRole("button", { name: /^(Buka menu|Open menu)/ }).click();
  await B.locator("button.pin-menu-tombol").filter({ visible: true }).first().click();
  await B.getByRole("menuitem", { name: /semua perangkat|all devices/i }).click();
  const dialog = B.getByRole("dialog").filter({ has: B.locator(".pin-bahaya-pasti") }).filter({ visible: true }).first();
  await dialog.waitFor();
  await R.langkah({ aksi: "Second browser: own name → «Keluar dari semua perangkat»", harap: "asked before acting", cocok: (await dialog.locator(".pin-bahaya-pasti").count()) === 1 && /semua perangkat|all devices/i.test(await dialog.innerText()), teramati: rata(await dialog.innerText()), p: B });
  await dialog.locator(".pin-bahaya-pasti").click();
  await B.waitForURL(/\/masuk/); await tenang(B);
  const a3 = await di(A);
  await R.langkah({ aksi: "Confirmed; the first browser is reloaded", harap: "both are at the sign-in page", teramati: `second ${new URL(B.url()).pathname}, first ${a3}`, cocok: new URL(B.url()).pathname === "/masuk" && a3.startsWith("/masuk"), p: A });

  // ── forgotten password
  const C = await halaman(LEBAR), D = await halaman(LEBAR);
  await masukDi(D, GURU.email, GURU.password);
  await C.goto(`${APP}/masuk`); await tenang(C);
  await C.getByRole("link", { name: /Lupa password\?|Forgot your password\?/ }).first().click();
  await C.locator("#nama").waitFor();
  const t0 = new Date(Date.now() - 1000);
  await C.locator("#nama").fill(GURU.email); await C.keyboard.press("Enter");
  await C.locator("#kode").waitFor();
  const { kode, subjek } = await kodeSurel(GURU.email, t0);
  await R.langkah({ aksi: "A third browser: «Lupa password?», the address", harap: "a code by email; the page says the same whether or not an account exists", teramati: `subject «${subjek}», code ${kode ? "arrived" : "did not arrive"}; page: ${(await teks(C)).slice(0, 300)}`, cocok: !!kode, p: C });
  await C.locator("#kode").fill(kode); await C.keyboard.press("Enter");
  await C.locator("#ulang").waitFor();
  await passwordBaru(C, SANDI_BARU);
  await R.langkah({ aksi: "The code, then a new password", harap: "said to be changed, with what happens to other devices", cocok: /keluar dari semua perangkat lain|signed out of all other/i.test(await teks(C)), teramati: (await teks(C)).slice(0, 400), p: C });
  const d1 = await di(D);
  await R.langkah({ aksi: "A browser signed in before the reset is reloaded", harap: "signed out, as the reset page said", teramati: d1, cocok: d1.startsWith("/masuk"), p: D });
  const E = await halaman(LEBAR);
  const lama = await masukDi(E, GURU.email, GURU.password);
  const kataLama = await peringatan(E);
  await R.langkah({ aksi: "Sign in with the old password", harap: "refused, and said", teramati: `${lama}: ${kataLama}`, cocok: lama === "/masuk" && kataLama.length > 0, p: E });
  const baru = await masukDi(E, GURU.email, SANDI_BARU);
  await R.langkah({ aksi: "Sign in with the new password", harap: "in", teramati: baru, cocok: baru === "/mengajar", p: E });

  // ── wrong recovery PINs, then the school
  const F = await halaman(LEBAR);
  const urut = [];
  for (let n = 1; n <= 4; n++) { const r = await lupaDenganPin(F, orangnya, "1357"); urut.push(`${n}: ${r.kata.slice(0, 200)}`); }
  await R.langkah({ aksi: "«Lupa password?» by PINTAR ID: a wrong PIN four times", harap: "refused each time, then stopped, with what to do", cocok: urut.slice(0, 2).every((x) => /tidak cocok|do not match/i.test(x)) && /ditutup sementara|paused|closed for/i.test(urut[3]), teramati: urut.join(" / "), p: F });
  const terkunci = await lupaDenganPin(F, orangnya, GURU.pin);
  await R.langkah({ aksi: "Then the right PIN", harap: "not let through while stopped, and said", teramati: `${terkunci.maju ? "goes on to a new password" : "not let through"}: ${terkunci.kata.slice(0, 250)}`, cocok: !terkunci.maju && terkunci.kata.length > 0, p: F });
  const S = await masuk(orang("sd.admin"), LEBAR); await siap(S);
  await S.goto(`${APP}/konfigurasi/keamanan`); await siap(S);
  const seksi = S.locator('section[aria-labelledby="pin-keamanan-pin"]');
  await seksi.locator('input[name="id"]').fill(orangnya); await seksi.locator('input[name="id"]').press("Enter");
  await seksi.locator('input[name="alasan"]').waitFor();
  await R.langkah({ aksi: "School admin: Keamanan akun, the teacher's PINTAR ID, «Lihat»", harap: "the person and that the PIN path is stopped", cocok: /Ditutup sementara|Temporarily/i.test(await seksi.innerText()), teramati: rata(await seksi.innerText()).slice(0, 350), p: S });
  const sesiSebelum = await di(E);
  await seksi.locator('input[name="alasan"]').fill("Guru lupa PIN; dipastikan di sekolah.");
  await seksi.locator('input[name="alasan"]').press("Enter");
  await S.waitForTimeout(3000); await tenang(S);
  const sudah = rata(await seksi.innerText());
  const tanya = await S.getByRole("dialog").filter({ visible: true }).count() + await S.locator("[data-bahaya-tanya]").filter({ visible: true }).count();
  await R.langkah({ aksi: "A reason, then Enter in that field", harap: "asked before resetting (it ends every session of the person)", teramati: `${tanya ? "a question is drawn" : "no question"}: ${sudah.slice(0, 350)}`, cocok: tanya > 0, p: S });
  if (tanya) { await S.locator(".pin-bahaya-pasti").first().click(); await S.waitForTimeout(2000); }
  const surel = (await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${GURU.email}"`)}`)).json()).messages ?? [];
  await R.langkah({ aksi: "The teacher's inbox after the reset", harap: "told by email what was done and what to do", cocok: surel.some((m) => /diatur ulang|was reset/i.test(m.Subject)), teramati: surel.slice(0, 3).map((m) => `«${m.Subject}»`).join(", "), p: undefined });
  const e2 = await di(E);
  await R.langkah({ aksi: "The teacher's signed-in browser is reloaded", harap: "signed out, as the admin's page said", teramati: `before the reset ${sesiSebelum}, after ${e2}`, cocok: e2.startsWith("/masuk"), p: E });

  // ── the new PIN
  const e3 = await masukDi(E, GURU.email, SANDI_BARU);
  await R.langkah({ aksi: "Teacher signs in again with the password", harap: "lands on their own home; the instruction to make a new PIN came by email (the inbox step)", cocok: e3 === "/mengajar", teramati: `${e3}: ${(await teks(E)).slice(0, 400)}`, p: E });
  if (!(await E.locator('input[name="pin"], #pin').count())) { await E.goto(`${APP}/akun`); await siap(E); }
  const pinBaru = E.getByLabel(/^(PIN baru|New PIN)/).first();
  await pinBaru.waitFor();
  await R.langkah({ aksi: "Akun saya", harap: "«Buat PIN baru» with its one field", cocok: (await E.getByLabel(/^(PIN baru|New PIN)/).count()) >= 1, teramati: (await isi(E)).slice(0, 500), p: E });
  await pinBaru.fill(PIN_BARU);
  await E.getByLabel(/^(Ketik PIN itu sekali lagi|Type that PIN again|Type the PIN again)/).first().fill(PIN_BARU);
  await E.getByRole("button", { name: /^(Simpan PIN baru|Save the new PIN)/ }).click();
  await E.waitForTimeout(2500); await tenang(E);
  await R.langkah({ aksi: "A new PIN, «Simpan PIN baru»", harap: "saved, and said", cocok: /PIN baru tersimpan|new PIN is saved/i.test((await peringatan(E)) || (await isi(E))), teramati: (await peringatan(E)) || (await isi(E)).slice(0, 300), p: E });
  const G = await halaman(LEBAR);
  await G.waitForTimeout(4000);
  const pinLama = await lupaDenganPin(G, orangnya, GURU.pin);
  await R.langkah({ aksi: "«Lupa password?» by PINTAR ID with the old PIN", harap: "refused", teramati: `${pinLama.maju ? "goes on" : "not let through"}: ${pinLama.kata.slice(0, 250)}`, cocok: !pinLama.maju, p: G });
  await G.waitForTimeout(8000);
  let pinOk = await lupaDenganPin(G, orangnya, PIN_BARU);
  // the network's own limit counts this machine's tries: wait what the page says, then go on
  for (let n = 0; n < 2 && !pinOk.maju; n++) {
    const detik = Number(/(?:Tunggu|Wait) (\d+) (?:detik|seconds?)/.exec(pinOk.kata)?.[1] ?? 0);
    if (!detik) break;
    await R.langkah({ aksi: "Too many tries from this network: waits what the page says", harap: "a stated wait", cocok: /(Tunggu|Wait) \d+/.test(pinOk.kata), teramati: pinOk.kata.slice(0, 200), p: G });
    await G.waitForTimeout((detik + 3) * 1000);
    pinOk = await lupaDenganPin(G, orangnya, PIN_BARU);
  }
  await R.langkah({ aksi: "The same with the new PIN", harap: "goes on to a new password", teramati: `${pinOk.maju ? "goes on to a new password" : "not let through"}: ${pinOk.kata.slice(0, 200)}`, cocok: pinOk.maju, p: G });
  if (pinOk.maju) {
    await passwordBaru(G, SANDI_AKHIR);
    const H = await halaman(LEBAR);
    const akhir = await masukDi(H, GURU.email, SANDI_AKHIR);
    await R.langkah({ aksi: "A new password by that PIN, then sign in with it", harap: "in", teramati: akhir, cocok: akhir === "/mengajar", p: H });
  }

  // ── the pupil's card
  const murid = dunia()["w1.murid1"];
  const M = await halaman(LEBAR);
  const kartuMasuk = async (kartu, pin) => {
    await M.context().clearCookies();
    await M.goto(`${APP}/masuk`); await tenang(M);
    await M.getByRole("button", { name: /kartu kelas|class card/i }).first().click();
    await M.locator("#kartu").fill(kartu); await M.locator("#pin").fill(pin); await M.locator("#pin").press("Enter");
    await M.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 6000 }).catch(() => {});
    await tenang(M); await perangkat(M);
    return { jalur: new URL(M.url()).pathname, kata: await peringatan(M) };
  };
  const salah = murid.pin === "111111" ? "222222" : "111111";
  const deret = [];
  let tunggu = 0;
  for (let n = 1; n <= 8 && !tunggu; n++) {
    const r = await kartuMasuk(murid.kartu, salah);
    deret.push(`${n}: ${r.kata.slice(0, 160)}`);
    tunggu = Number(/(?:Tunggu|Wait) (\d+) /.exec(r.kata)?.[1] ?? 0);
  }
  await R.langkah({ aksi: "Pupil: the class card with a wrong PIN until told to wait", harap: "refused each time; after some tries held, with how long and what to do", teramati: deret.join(" / "), cocok: tunggu > 0, p: M });
  const segera = await kartuMasuk(murid.kartu, murid.pin);
  await R.langkah({ aksi: "At once, the right PIN", harap: "not let in while the wait runs", teramati: `${segera.jalur}: ${segera.kata.slice(0, 200)}`, cocok: segera.jalur === "/masuk", p: M });
  await M.waitForTimeout((tunggu + 5) * 1000);
  const sesudah = await kartuMasuk(murid.kartu, murid.pin);
  await R.langkah({ aksi: "After the wait, the right PIN", harap: "in", teramati: `${sesudah.jalur}: ${sesudah.kata.slice(0, 200)}`, cocok: sesudah.jalur === "/belajar" });

  // ── a new card from the school
  await S.goto(`${APP}/aktivasi`); await siap(S);
  const nama = baca(`select display_name from persons where id='${murid.person}'`);
  const bagian = S.locator('section[aria-labelledby="pin-akt-ulang"]');
  const cari = bagian.locator('input[type="search"], input[type="text"]').first();
  if (await cari.count()) { await cari.fill(nama); await cari.press("Enter").catch(() => {}); await S.waitForTimeout(1500); await tenang(S); }
  const baris = bagian.locator("li", { hasText: nama }).first();
  await baris.getByRole("button", { name: /^(Terbitkan kartu baru|Issue a new card)/ }).click();
  await baris.getByRole("radio").first().check();
  await R.langkah({ aksi: "School admin: Aktivasi → «Kartu hilang atau rusak», the pupil, «Terbitkan kartu baru», the reason", harap: "asked before the old card stops", cocok: /berhenti berlaku|stop working/i.test(await baris.innerText()), teramati: rata(await baris.innerText()), p: S });
  await baris.getByRole("button", { name: /^(Ya, terbitkan kartu baru|Yes, issue the new card)/ }).click();
  const lembar = S.locator(".pin-akt-lembar li.pin-akt-kartu").filter({ hasText: nama }).first();
  await lembar.waitFor({ timeout: 60000 });
  const [kartuBaru, pinKartuBaru] = await lembar.locator("dd.pin-num").evaluateAll((ds) => ds.map((d) => (d.textContent ?? "").trim()));
  await R.langkah({ aksi: "«Ya, terbitkan kartu baru»", harap: "a new number and PIN, shown once", teramati: `number of ${kartuBaru?.length} characters, PIN of ${pinKartuBaru?.length}; the sheet is not captured`, cocok: !!kartuBaru && !!pinKartuBaru });
  const tua = await kartuMasuk(murid.kartu, murid.pin);
  await R.langkah({ aksi: "Pupil: the old card and PIN", harap: "refused", teramati: `${tua.jalur}: ${tua.kata.slice(0, 250)}`, cocok: tua.jalur === "/masuk", p: M });
  const muda = await kartuMasuk(kartuBaru, pinKartuBaru);
  await R.langkah({ aksi: "Pupil: the new card and PIN", harap: "in, on their own learning page (the earlier wrong tries do not hold the new card)", teramati: `${muda.jalur}: ${muda.kata.slice(0, 200)} ${(await teks(M)).slice(0, 200)}`, cocok: muda.jalur === "/belajar" });
  await R.langkah({ oleh: "fixture", aksi: "Not walked here: the screen lock of a shared computer after five minutes and a wrong PIN on it", harap: "walked in j10 (L5) on an older build; to be rerun on the final version", teramati: "not walked in this run" });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
