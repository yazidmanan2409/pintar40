// E01: no school → the operator founds it → the platform admin adds its first administrator → that person activates,
// signs in and sees what the school still lacks. Local stack, synthetic people.
// The founding statement is the one found-school.yml runs, read from the workflow file, and run here on the local
// stack only: an operator step, with no screen by design.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { muatUlang, baca } from "./lib.mjs";
import { APP, BAHASA, orang, browser, tenang, teks, halaman, masuk, perangkat, lewati } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const DB = process.env.SUPABASE_DB_URL;
const MAIL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";
const u = new URL(DB);
if (!["127.0.0.1", "localhost"].includes(u.hostname) || u.port !== "54322") throw new Error("E01 runs against the local stack only");

const SEKOLAH = { nama: "SD Uji Pendirian", slug: "uji-pendirian", tahun: "2026/2027", mulai: "2026-07-13", selesai: "2027-06-30", rujukan: "local E01 operator step" };
const ADMIN = { nama: "Rini Wulandari", email: "admin@uji-pendirian.pintar.test", username: "rini_wulandari", pin: "2817", sandi: "Sintetis-Uji-Pendirian-2026!Qz" };
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

const R = rekam("E01", {
  judul: "a school is founded and its first admin sees what it still lacks",
  mulai: `no school «${SEKOLAH.nama}»; a base world with other schools and a platform admin account (fixture)`,
  peran: "operator, platform admin, school admin",
  akhir: "the school admin is signed in and sees what the school still lacks",
  skrip: "e01.mjs",
}, LEBAR);

async function keKonteks(p, { platform = false, nama = null }) {
  await p.goto(`${APP}/`); await tenang(p); await lewati(p);
  const pintu = p.locator('[data-pemilih="konteks"] button[data-konteks]');
  await pintu.first().waitFor();
  const semua = await pintu.evaluateAll((bs) => bs.map((b) => ({ k: b.getAttribute("data-konteks"), t: b.innerText.replace(/\s+/g, " ") })));
  const cocok = semua.filter((x) => platform ? x.k === "MENGELOLA:PLATFORM" : x.k.startsWith("MENGELOLA:") && x.k !== "MENGELOLA:PLATFORM" && x.t.includes(nama));
  if (cocok.length !== 1) throw new Error(`the chooser offers ${cocok.length} doors: ${semua.map((x) => x.t).join(" / ")}`);
  await p.locator(`[data-pemilih="konteks"] button[data-konteks="${cocok[0].k}"]`).click();
  await p.waitForURL((x) => x.pathname !== "/"); await tenang(p); await lewati(p);
  return { pintu: semua.map((x) => x.t) };
}

async function kodeTerbaru(email, sesudah) {
  for (let i = 0; i < 30; i++) {
    const j = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json();
    const baru = (j.messages ?? []).filter((m) => new Date(m.Created) > sesudah);
    if (baru.length) {
      const m = await (await fetch(`${MAIL}/api/v1/message/${baru[0].ID}`)).json();
      return { kode: /class="pin-kode"[^>]*>([\d\s]+)</.exec(m.HTML ?? "")?.[1]?.replace(/\s+/g, "") ?? null, subjek: m.Subject };
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return { kode: null, subjek: null };
}
const jumlahSurel = async (email) => ((await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json()).messages ?? []).length;

try {
  muatUlang();
  const PA = orang("pintar.admin1");
  const sebelum = baca(`select count(*) from institutions where slug='${SEKOLAH.slug}'`);
  await R.langkah({ oleh: "fixture", aksi: "Base world loaded (audit/dunia)", harap: "no school with this short name", teramati: `schools with it: ${sebelum}`, cocok: sebelum === "0" });

  // The founding makes a real (not synthetic) school, which a database allows only in production posture. Set here on
  // the local stack as the CI journey's W0 does.
  execFileSync("psql", [DB, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", "update public.platform_environment set environment='production', local_fixtures_enabled=false"], { encoding: "utf8" });
  await R.langkah({ oleh: "fixture", aksi: "The local database is put in production posture (as the CI journey's W0 does)", harap: "production, local fixtures off", teramati: baca("select environment||', local fixtures '||local_fixtures_enabled from platform_environment"), cocok: true });

  // ── operator step
  const wf = readFileSync(".github/workflows/found-school.yml", "utf8");
  const sql = /<<'SQL'\n([\s\S]*?)\n\s*SQL\n/.exec(wf)?.[1]?.trim();
  if (!sql?.includes("operator_found_school")) throw new Error("the founding statement was not found in the workflow file");
  const v = Object.entries(SEKOLAH).flatMap(([k, x]) => ["-v", `${k}=${x}`]);
  const id = execFileSync("psql", [DB, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", ...v], { input: sql, encoding: "utf8" }).trim();
  const jejak = baca(`select string_agg(action, ', ' order by action) from audit_log where institution_id='${id}'`);
  const isi = baca(`select 'school years: '||(select count(*) from academic_periods where institution_id='${id}')||', structure rows: '||(select count(*) from org_nodes where institution_id='${id}')||', roles: '||(select count(*) from role_assignments where institution_id='${id}')||', time zone: '||coalesce((select zona_waktu from institutions where id='${id}'),'none')`);
  await R.langkah({ oleh: "operator", aksi: "Found the school: the one statement of found-school.yml, on the local stack", harap: "a school, its school year and a founding record; no people", teramati: `${isi}; audit: ${jejak}`, cocok: /school years: 1,/.test(isi) && /roles: 0,/.test(isi) && /school\.founded/.test(jejak) });

  // ── platform admin makes the person
  const g = await masuk(PA, LEBAR);
  await lewati(g);
  const { pintu } = await keKonteks(g, { platform: true });
  await R.langkah({ aksi: "Platform admin signs in; reads the chooser", harap: "a door «Mengelola» for the new school", teramati: pintu.join(" / "), cocok: pintu.some((t) => t.includes(SEKOLAH.nama)) });
  await g.goto(`${APP}/aktivasi`); await tenang(g); await lewati(g);
  const baru = g.locator("section.pin-akt-baru");
  await baru.getByLabel(BAHASA === "en" ? "Name" : "Nama").fill(ADMIN.nama);
  await baru.locator('input[type="email"]').fill(ADMIN.email);
  const surel0 = await jumlahSurel(ADMIN.email);
  await baru.getByRole("button", { name: /^(Buat dan aktifkan|Create and activate)/ }).click();
  const yakin = baru.getByRole("button", { name: /^(Sudah benar, buat|That is right|Correct)/ });
  await yakin.waitFor();
  await R.langkah({ aksi: "Aktivasi → «Orang baru di luar pendataan»: name, address, «Buat dan aktifkan»", harap: "what will be made is shown before it is made", teramati: rata(await baru.innerText()), p: g });
  await yakin.click();
  const jawab = baru.locator('[role="status"], [role="alert"]').first();
  await jawab.waitFor(); await tenang(g);
  const t1 = rata(await jawab.innerText());
  await R.langkah({ aksi: "«Sudah benar, buat dan aktifkan»", harap: "made; it says what comes next; no email is sent", teramati: `${t1} · emails to the address: ${(await jumlahSurel(ADMIN.email)) - surel0}`, cocok: t1.includes(ADMIN.nama) && (await jumlahSurel(ADMIN.email)) === surel0, p: g });

  // ── platform admin appoints the first administrator
  await keKonteks(g, { nama: SEKOLAH.nama });
  await g.goto(`${APP}/konfigurasi`); await tenang(g); await lewati(g);
  await R.langkah({ aksi: "Platform admin, Mengelola · the new school, opens Konfigurasi", harap: "the school's page, with nothing set up yet", teramati: rata(await g.locator("main").innerText()).slice(0, 900), p: g });
  await g.goto(`${APP}/konfigurasi/roles#roles`); await tenang(g); await lewati(g);
  const bagian = g.locator("[data-admin-pertama]");
  await R.langkah({ aksi: "Peran & akses", harap: "«Menunjuk admin sekolah pertama» is offered", teramati: rata(await bagian.innerText().catch(() => "not offered")), cocok: (await bagian.count()) === 1, p: g });
  const form = bagian.locator("form");
  const opsi = form.locator('select[name="person"] option').filter({ hasText: ADMIN.nama });
  await form.locator('select[name="person"]').selectOption(await opsi.first().getAttribute("value"));
  await form.locator('input[name="valid_until"]').fill(SEKOLAH.selesai);
  await form.getByRole("button", { name: /^(Berikan peran|Give role|Grant role)/ }).click();
  await g.waitForURL(/pertama=/); await tenang(g);
  const tanya = rata(await bagian.innerText());
  await R.langkah({ aksi: "Choose the person and the end date, «Berikan peran»", harap: "asked before appointing", teramati: tanya, cocok: /\?/.test(tanya), p: g });
  await bagian.getByRole("button", { name: /^(Ya, jadikan admin|Yes,)/ }).click();
  await g.waitForURL((x) => x.searchParams.has("hasil")); await tenang(g);
  const peran = baca(`select string_agg(r.role||' at '||case when r.scope_node_id='${id}' then 'the school' else 'elsewhere' end||' until '||r.valid_until::date, '; ') from role_assignments r join persons p on p.id=r.person_id where p.display_name='${ADMIN.nama}' and r.revoked_at is null`);
  await R.langkah({ aksi: "«Ya, jadikan admin sekolah»", harap: "Admin sekolah at this school until the date chosen, and the page says so", teramati: `database: ${peran} · page: ${rata(await g.locator("main").innerText()).slice(0, 500)}`, cocok: /INSTITUTION_ADMIN at the school until 2027-0(6-30|7-01)/.test(peran), p: g });

  // ── the new admin activates, on a browser of their own
  const p = await halaman(LEBAR);
  const t0 = new Date(Date.now() - 1000);
  await p.goto(`${APP}/aktifkan`); await tenang(p);
  await p.locator("#email").fill(ADMIN.email);
  await p.getByRole("button", { name: /^(Kirim kode|Send code)/ }).click();
  await p.locator("#kode").waitFor();
  const { kode, subjek } = await kodeTerbaru(ADMIN.email, t0);
  await R.langkah({ aksi: "New admin opens «Aktifkan akun», gives the address, «Kirim kode»", harap: "a code arrives by email", teramati: `subject «${subjek}», code ${kode ? "arrived" : "did not arrive"}`, cocok: !!kode, p });
  await p.locator("#kode").fill(kode);
  await p.getByRole("button", { name: /^(Lanjut|Continue)$/ }).click();
  await tenang(p);
  for (let putaran = 0; putaran < 10; putaran++) {
    const jalur = new URL(p.url()).pathname;
    if (jalur === "/perangkat") {
      await R.langkah({ aksi: "«Komputer siapa ini?»", harap: "asked whose computer this is", teramati: (await teks(p)).slice(0, 300), p });
      await perangkat(p); continue;
    }
    if (jalur !== "/aktifkan") break;
    await p.locator('#username, #pin, #password, button:text-is("Sudah benar"), button:text-is("Correct"), a:has-text("Masuk ke PINTAR"), a:has-text("Sign in to PINTAR")').first().waitFor().catch(() => {});
    if (new URL(p.url()).pathname !== "/aktifkan") continue;
    const layar = (await teks(p)).slice(0, 300);
    let apa;
    if (await p.getByRole("link", { name: /^(Masuk ke PINTAR|Sign in to PINTAR)/ }).count()) { apa = "finished: «Masuk ke PINTAR»"; }
    else if (await p.locator("#username").count()) apa = "username";
    else if (await p.locator("#pin").count()) apa = "PIN";
    else if (await p.locator("#password").count()) apa = "password";
    else if (await p.getByRole("button", { name: /^(Sudah benar|That is right|Correct)$/ }).count()) apa = "name";
    else throw new Error(`the wizard shows nothing to answer: ${layar}`);
    await R.langkah({ aksi: `Wizard step: ${apa}`, harap: "one clear question", teramati: layar, p });
    if (apa.startsWith("finished")) await p.getByRole("link", { name: /^(Masuk ke PINTAR|Sign in to PINTAR)/ }).click();
    else if (apa === "username") { await p.locator("#username").fill(ADMIN.username); await p.getByRole("button", { name: /^(Simpan username|Save username)/ }).click(); }
    else if (apa === "PIN") { await p.locator("#pin").fill(ADMIN.pin); await p.locator("#pin-ulang").fill(ADMIN.pin); await p.getByRole("button", { name: /^(Simpan PIN|Save PIN)/ }).click(); }
    else if (apa === "password") { await p.locator("#password").fill(ADMIN.sandi); await p.locator("#ulang").fill(ADMIN.sandi); await p.getByRole("button", { name: /^(Simpan password|Save password)/ }).click(); }
    else await p.getByRole("button", { name: /^(Sudah benar|That is right|Correct)$/ }).click();
    await p.waitForTimeout(1500); await tenang(p);
    const tolak = p.locator('.pin-msg-err[role="alert"]');
    if (await tolak.count()) throw new Error(`the wizard refused the ${apa} step: ${rata(await tolak.first().innerText())}`);
  }
  await tenang(p);
  await R.langkah({ aksi: "Lands after the wizard", harap: "signed in, on a page for running the school", teramati: `${new URL(p.url()).pathname}: ${(await teks(p)).slice(0, 700)}`, cocok: new URL(p.url()).pathname === "/konfigurasi", p });
  await lewati(p);

  // ── what the school still lacks
  if (new URL(p.url()).pathname !== "/konfigurasi") { await p.goto(`${APP}/konfigurasi`); await tenang(p); await lewati(p); }
  const siap = p.locator("#persiapan");
  const tSiap = rata(await siap.innerText().catch(() => "no «Persiapan sekolah»"));
  const db = baca(`select 'active classes: '||(select count(*) from org_nodes where institution_id='${id}' and kind='CLASS' and is_active)||', structure rows: '||(select count(*) from org_nodes where institution_id='${id}')||', teachers: '||(select count(*) from role_assignments where institution_id='${id}' and role='EDUCATOR' and revoked_at is null)||', admins: '||(select count(distinct person_id) from role_assignments where institution_id='${id}' and role='INSTITUTION_ADMIN' and revoked_at is null)||', time zone: '||coalesce((select zona_waktu from institutions where id='${id}'),'none')`);
  const belum = (tSiap.match(/\b(Belum|Not yet)\b/g) ?? []).length;
  await R.langkah({ aksi: "Reads «Persiapan sekolah»", harap: "each thing still missing is named «Belum» with where to do it; agrees with the database (no class, no learner, no teacher)", teramati: `${tSiap} · database: ${db}`, cocok: belum === 3 && /active classes: 0,/.test(db) && /teachers: 0,/.test(db), p });
  await siap.screenshot({ path: `${R.dir}/persiapan.png` }).catch(() => {});

  // every door the checklist names must open for this person
  const tautan = await siap.locator("a[href]").evaluateAll((as) => as.map((a) => ({ t: a.innerText.replace(/\s+/g, " "), h: a.getAttribute("href") })));
  for (const a of tautan) {
    await p.goto(new URL(a.h, APP + "/konfigurasi").href); await tenang(p); await lewati(p);
    const isiHalaman = (await teks(p)).slice(0, 350);
    await R.langkah({ aksi: `Follows «${a.t}» from the checklist`, harap: "the place where it is done opens for this admin", teramati: `${new URL(p.url()).pathname}${new URL(p.url()).hash}: ${isiHalaman}`, p });
  }
  // two things the checklist does not name: pass marks, and a sign-in on another browser
  await p.goto(`${APP}/konfigurasi`); await tenang(p); await lewati(p);
  await p.getByRole("link", { name: /^(Batas ketuntasan|Mastery thresholds|Passing)/ }).first().click(); await p.waitForURL(/ketuntasan|bagian=/).catch(() => {});
  await p.waitForFunction(() => !/Memuat halaman|Loading/.test(document.querySelector("main")?.innerText ?? "Memuat halaman")); await tenang(p); await lewati(p);
  await R.langkah({ aksi: "Opens «Batas ketuntasan», which the checklist does not name", harap: "says which mark is in force for the new school, or that one must be set", teramati: rata(await p.locator("main").innerText()).slice(0, 700), p });
  const lagi = await masuk({ email: ADMIN.email, password: ADMIN.sandi }, LEBAR);
  await R.langkah({ aksi: "Signs in on /masuk on a second browser with the address and the new password", harap: "back on the school's page", teramati: `${new URL(lagi.url()).pathname}: ${(await teks(lagi)).slice(0, 250)}`, cocok: new URL(lagi.url()).pathname === "/konfigurasi", p: lagi });
  if (!tautan.length) await R.langkah({ aksi: "Looks for a way to each missing thing from the checklist", harap: "a link or a named place", teramati: "no link inside the checklist" });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
