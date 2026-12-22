// A person's first activation as they would do it: «Aktifkan akun», the emailed code, the wizard, «Komputer siapa
// ini?», and the first-visit tour. Each screen is recorded. Local stack: the mail is read from its sink.
import { APP, tenang, teks, perangkat } from "./bantu.mjs";

const MAIL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const cari = async (email) => ((await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json()).messages ?? []);
export const jumlahSurel = async (email) => (await cari(email)).length;

async function kodeTerbaru(email, sesudah) {
  for (let i = 0; i < 30; i++) {
    const baru = (await cari(email)).filter((m) => new Date(m.Created) > sesudah);
    if (baru.length) {
      const m = await (await fetch(`${MAIL}/api/v1/message/${baru[0].ID}`)).json();
      return { kode: /class="pin-kode"[^>]*>([\d\s]+)</.exec(m.HTML ?? "")?.[1]?.replace(/\s+/g, "") ?? null, subjek: m.Subject };
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return { kode: null, subjek: null };
}

export async function aktifkan(p, { email, username, pin, sandi }, R, siapa) {
  const t0 = new Date(Date.now() - 1000);
  await p.goto(`${APP}/aktifkan`); await tenang(p);
  await p.locator("#email").fill(email);
  await p.getByRole("button", { name: /^(Kirim kode|Send code)/ }).click();
  await p.locator("#kode").waitFor();
  const { kode, subjek } = await kodeTerbaru(email, t0);
  await R.langkah({ aksi: `${siapa} opens «Aktifkan akun», gives the address, «Kirim kode»`, harap: "a code arrives by email", teramati: `subject «${subjek}», code ${kode ? "arrived" : "did not arrive"}`, cocok: !!kode, p });
  await p.locator("#kode").fill(kode);
  await p.getByRole("button", { name: /^(Lanjut|Continue)$/ }).click();
  await tenang(p);
  for (let putaran = 0; putaran < 10; putaran++) {
    const jalur = new URL(p.url()).pathname;
    if (jalur === "/perangkat") {
      await R.langkah({ aksi: `${siapa}: «Komputer siapa ini?»`, harap: "asked whose computer this is", cocok: /Komputer siapa ini|Whose computer/i.test(await teks(p)), teramati: (await teks(p)).slice(0, 300), p });
      await perangkat(p); continue;
    }
    if (jalur !== "/aktifkan") return;
    await p.locator('#username, #pin, #password, button:text-is("Sudah benar"), button:text-is("Correct"), a:has-text("Masuk ke PINTAR"), a:has-text("Sign in to PINTAR")').first().waitFor().catch(() => {});
    if (new URL(p.url()).pathname !== "/aktifkan") continue;
    const layar = (await teks(p)).slice(0, 300);
    const selesai = p.getByRole("link", { name: /^(Masuk ke PINTAR|Sign in to PINTAR)/ });
    let apa;
    if (await selesai.count()) apa = "finished: «Masuk ke PINTAR»";
    else if (await p.locator("#username").count()) apa = "username";
    else if (await p.locator("#pin").count()) apa = "PIN";
    else if (await p.locator("#password").count()) apa = "password";
    else if (await p.getByRole("button", { name: /^(Sudah benar|That is right|Correct)$/ }).count()) apa = "name";
    else throw new Error(`the wizard shows nothing to answer: ${layar}`);
    await R.langkah({ aksi: `${siapa}, wizard step: ${apa}`, harap: "one clear question", cocok: ({ username: /Pilih username|Choose a username/i, password: /Buat password|Make a password/i, PIN: /Buat PIN|Make a PIN/i, name: /Periksa nama|Check your name/i }[apa] ?? /Selamat datang|Welcome/i).test(layar), teramati: layar, p });
    if (apa.startsWith("finished")) await selesai.click();
    else if (apa === "username") { await p.locator("#username").fill(username); await p.getByRole("button", { name: /^(Simpan username|Save username)/ }).click(); }
    else if (apa === "PIN") { await p.locator("#pin").fill(pin); await p.locator("#pin-ulang").fill(pin); await p.getByRole("button", { name: /^(Simpan PIN|Save PIN)/ }).click(); }
    else if (apa === "password") { await p.locator("#password").fill(sandi); await p.locator("#ulang").fill(sandi); await p.getByRole("button", { name: /^(Simpan password|Save password)/ }).click(); }
    else await p.getByRole("button", { name: /^(Sudah benar|That is right|Correct)$/ }).click();
    await p.waitForTimeout(1500); await tenang(p);
    const tolak = p.locator('.pin-msg-err[role="alert"]');
    if (await tolak.count()) throw new Error(`the wizard refused the ${apa} step: ${rata(await tolak.first().innerText())}`);
  }
}

// the first-visit tour, read card by card to its end as a person who does not skip it
export async function tur(p, R, siapa) {
  const kartu = p.locator(".pin-tur-kartu");
  await kartu.waitFor({ timeout: 8000 }).catch(() => {});
  const isi = [];
  for (let i = 0; i < 20 && (await kartu.count()); i++) {
    isi.push(rata(await kartu.innerText()).slice(0, 220));
    const maju = kartu.getByRole("button", { name: /^(Lanjut|Berikutnya|Selesai|Mengerti|Next|Finish|Got it)/ });
    if (!(await maju.count())) break;
    if (i === 0) await R.langkah({ aksi: `${siapa}: the first-visit tour, first card`, harap: "a tour that can be read or left", cocok: /Lewati tur|Skip tour/i.test(isi[0]) && /1 \/ \d/.test(isi[0]), teramati: isi[0], p });
    await maju.last().click(); await p.waitForTimeout(600);
  }
  await R.langkah({ aksi: `${siapa}: reads the tour to its end`, harap: "it ends and leaves the person on their own page", teramati: isi.length ? `${isi.length} card(s): ${isi.map((x) => x.slice(0, 80)).join(" // ")}; still open: ${await kartu.count()}` : "no tour was shown", cocok: (await kartu.count()) === 0, p });
}
