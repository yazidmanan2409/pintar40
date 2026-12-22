// E04: a school with its admin only → structure, a teacher, two pupils, the teacher's role with «Berlaku sampai», a
// pass mark → «Persiapan sekolah» all «Sudah» and the teacher opens their class. It starts where E01 ends: run e01.mjs
// first at the same width. Local stack, synthetic people.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { baca } from "./lib.mjs";
import { APP, BAHASA, orang, browser, tenang, teks, halaman, masuk, lewati } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { aktifkan, tur } from "./aktivasi.mjs";
import { catatOrang, siap, isi } from "./pendataan.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const DB = process.env.SUPABASE_DB_URL;
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const ADMIN = { email: "admin@uji-pendirian.pintar.test", password: "Sintetis-Uji-Pendirian-2026!Qz" };
const GURU = { nama: "Bagus Santoso Uji", email: "bagus@uji-pendirian.pintar.test", username: "bagus_santoso_uji", pin: "2817", sandi: "Sintetis-Uji-Empat-2026!Qz" };
const MURID = ["Citra Uji Satu", "Damar Uji Dua"];
const sql = (q) => execFileSync("psql", [DB, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();

const R = rekam("E04", {
  judul: "a school with only its admin is made ready for a teacher and pupils",
  mulai: "the school E01 founded, with its first admin and nothing else",
  peran: "school admin, platform admin (library permission), teacher",
  akhir: "«Persiapan sekolah» says «Sudah» for every step and the teacher opens their class",
  skrip: "e04.mjs",
}, LEBAR);

const id = baca("select id from institutions where slug='uji-pendirian'");
const orangDb = (nama) => baca(`select count(*)||' person(s); accounts '||(select count(*) from accounts a join persons q on q.id=a.person_id where q.display_name='${nama}')||'; roles '||coalesce((select string_agg(r.role::text||' at '||n.name||' until '||r.valid_until::date, ', ') from role_assignments r join persons q on q.id=r.person_id join org_nodes n on n.id=r.scope_node_id where q.display_name='${nama}' and r.revoked_at is null),'none') from persons p where p.display_name='${nama}'`);
const struktur = () => baca(`select coalesce(string_agg(kind::text||' '||name, ', ' order by jalur), 'none') from org_nodes where institution_id='${id}' and kind <> 'INSTITUTION'`);

try {
  if (!id) throw new Error("the E01 school is not in this world: run e01.mjs first");
  const a = await masuk(ADMIN, LEBAR); await siap(a);
  await R.langkah({ aksi: "The school's admin signs in", harap: "three setup steps «Belum»", teramati: rata(await a.locator("#persiapan").innerText()).slice(0, 500), cocok: ((await a.locator('#persiapan li[data-selesai="belum"]').count()) === 3), p: a });

  // ── structure
  await a.goto(`${APP}/konfigurasi/struktur`); await siap(a);
  const tambah = async (tingkatan, nama, tombol) => {
    const f = a.locator(`.pin-str-tambah-${tingkatan} form`).last();
    await f.locator('input[name="nama"]').fill(nama);
    const th = f.locator('input[name="tahun_ajaran"]');
    if (await th.count()) await th.fill("2026/2027");
    await f.getByRole("button", { name: tombol }).click();
    await a.getByText(nama, { exact: false }).first().waitFor(); await a.waitForTimeout(1500); await siap(a);
  };
  await tambah("bagian", "Kelas Rendah", /^(Tambah Bagian|Add Bagian)/);
  await tambah("tingkat", "Kelas 1", /^(Tambah Tingkat|Add Tingkat)/);
  await tambah("kelas", "1A", /^(Tambah Kelas|Add Kelas)/);
  await R.langkah({ aksi: "Struktur sekolah: a Bagian, a Tingkat for 2026/2027, a Kelas 1A", harap: "the three appear, one inside the other", teramati: `${(await isi(a)).slice(0, 500)} · database: ${struktur()}`, cocok: /DEPARTMENT Kelas Rendah/.test(struktur()) && /COHORT Kelas 1/.test(struktur()) && /CLASS 1A/.test(struktur()), p: a });

  // ── people
  await a.goto(`${APP}/pendataan`); await siap(a);
  if (await a.locator("#pin-kode-isi").count()) {
    await R.langkah({ aksi: "Pendataan of a new school", harap: "asks for the school's code first, in words", cocok: /Kode sekolah|School code/i.test(await isi(a)) && (await a.locator("#pin-kode-isi").count()) === 1, teramati: (await isi(a)).slice(0, 500), p: a });
    await a.locator("#pin-kode-isi").fill("SUP");
    await a.getByRole("button", { name: /^(Simpan kode|Save code)/ }).click();
    await a.locator("#pin-tempel").waitFor(); await siap(a);
  }
  await catatOrang(R, a, GURU.nama, { kelas: null }, orangDb);
  for (const m of MURID) await catatOrang(R, a, m, { kelas: "1A" }, orangDb);
  await a.goto(`${APP}/aktivasi`); await siap(a);
  const baris = a.locator("li.pin-akt-orang", { hasText: GURU.nama }).first();
  await baris.locator('input[type="email"]').fill(GURU.email);
  await baris.getByRole("button", { name: /^(Aktifkan dengan email|Activate by email)/ }).click();
  await baris.locator('input[type="email"]').waitFor({ state: "detached" }).catch(() => {});
  await R.langkah({ aksi: "Aktivasi: the teacher's account by email", harap: "an account for the address", teramati: orangDb(GURU.nama), cocok: /accounts 1/.test(orangDb(GURU.nama)) });

  // ── the role, first without its end date
  await a.goto(`${APP}/konfigurasi/roles#roles`); await siap(a);
  const form = a.locator("form").filter({ has: a.locator('select[name="role"]') }).filter({ has: a.locator('select[name="person"]') });
  const nilai = async (nama, t) => form.locator(`select[name="${nama}"] option`).filter({ hasText: t }).first().getAttribute("value");
  await form.locator('select[name="person"]').selectOption(await nilai("person", GURU.nama));
  await form.locator('select[name="role"]').selectOption("EDUCATOR");
  await form.locator('select[name="scope"]').selectOption(await nilai("scope", "1A"));
  const tanggalnya = form.locator('input[name="valid_until"]');
  const beri = form.getByRole("button", { name: /^(Berikan peran|Give role|Grant role)/ });
  await beri.click(); await a.waitForTimeout(1500);
  const bilang = await tanggalnya.evaluate((e) => `${e.required ? "required" : "not required"}; browser says «${e.validationMessage}»`);
  await R.langkah({ aksi: "Peran & akses: Guru of 1A, «Berikan peran» with «Berlaku sampai» left empty", harap: "nothing is given; the empty date is pointed at", teramati: `${bilang}; database: ${orangDb(GURU.nama)}`, cocok: /roles none/.test(orangDb(GURU.nama)), p: a });
  await tanggalnya.fill("2027-06-30");
  await beri.click(); await a.waitForURL(/hasil=/); await siap(a);
  await R.langkah({ aksi: "The same with «Berlaku sampai» 30 Jun 2027", harap: "given until that date, and the page says until when", teramati: `${(await isi(a)).slice(0, 450)} · database: ${orangDb(GURU.nama)}`, cocok: /EDUCATOR at 1A until 2027-0(6-30|7-01)/.test(orangDb(GURU.nama)), p: a });

  // ── a lesson for the school: the PINTAR library's permission, then the school's pass mark
  await a.goto(`${APP}/konfigurasi/ketuntasan`); await siap(a);
  await R.langkah({ aksi: "Batas ketuntasan before the school has any lesson", harap: "says there is no lesson yet, so no mark to set", cocok: /belum punya pelajaran|no lessons yet/i.test(await isi(a)), teramati: (await isi(a)).slice(0, 450), p: a });
  // fixture: the world's library chapter (dua-sekolah) is made under development posture, which is then put back
  sql("update public.platform_environment set environment='development', local_fixtures_enabled=true");
  execFileSync(join("audit", "dunia", "muat.sh"), ["--fiksasi", "dua-sekolah"], { stdio: "pipe" });
  sql("update public.platform_environment set environment='production', local_fixtures_enabled=false");
  await R.langkah({ oleh: "fixture", aksi: "The PINTAR library gets one published chapter (the world's dua-sekolah fixture)", harap: "one release the platform can permit", teramati: baca("select count(*)||' published library release(s)' from plp_releases p join institutions i on i.id=p.institution_id where i.tenant_kind='PLATFORM_CANONICAL' and p.status='PUBLISHED'"), cocok: baca("select count(*) from plp_releases p join institutions i on i.id=p.institution_id where i.tenant_kind='PLATFORM_CANONICAL' and p.status='PUBLISHED'") === "1" });
  const P = await masuk(orang("pintar.admin1"), LEBAR); await lewati(P);
  await P.goto(`${APP}/`); await siap(P);
  const pintu = P.locator('[data-pemilih="konteks"] button[data-konteks]');
  const daftar = await pintu.allInnerTexts();
  await pintu.filter({ hasText: /Kurikulum Nasional|Pustaka/ }).first().click();
  await P.waitForURL((x) => x.pathname !== "/"); await siap(P);
  await P.goto(`${APP}/studio/kanonik`); await siap(P);
  const beriIzin = P.locator("#izin-beri").first();
  await beriIzin.locator('select[name="release"]').selectOption({ index: 1 });
  const sekolahOpsi = await beriIzin.locator('select[name="institution"] option').filter({ hasText: "SD Uji Pendirian" }).first().getAttribute("value");
  await beriIzin.locator('select[name="institution"]').selectOption(sekolahOpsi);
  await beriIzin.locator('[name="alasan"]').fill("Sekolah baru, bab pertama.").catch(() => {});
  await beriIzin.getByRole("button").last().click();
  await P.waitForURL(/hasil=/).catch(() => {}); await siap(P);
  await R.langkah({ aksi: "Platform admin, the library's door → Studio: permits the chapter for this school", harap: "permitted", teramati: `doors: ${daftar.length}; ${(await isi(P)).slice(0, 400)} · database: ${baca(`select count(*)||' permission(s) for this school' from release_distributions where institution_id='${id}' and withdrawn_at is null`)}`, cocok: baca(`select count(*) from release_distributions where institution_id='${id}' and withdrawn_at is null`) === "1", p: P });

  await a.goto(`${APP}/konfigurasi/ketuntasan`); await siap(a);
  const bagian = a.locator("#ketuntasan");
  await bagian.locator("[data-buka-ubah]").first().click(); await a.waitForURL(/ubah=/); await siap(a);
  const f = bagian.locator("form");
  await f.locator('[name="persen"]').fill("70");
  await f.locator('[name="alasan"]').fill("Ketetapan awal sekolah.");
  await f.getByRole("button").last().click();
  await a.waitForURL(/hasil=|ketuntasan/); await a.waitForTimeout(2000); await siap(a);
  const batas = baca(`select coalesce(string_agg(percent::text, ','), 'none') from school_pass_marks m where institution_id='${id}'`);
  await R.langkah({ aksi: "Admin sets the pass mark to 70 per cent with a reason", harap: "in force and said on the lesson's row", teramati: `${(await isi(a)).slice(0, 450)} · database: ${batas}`, cocok: /70/.test(batas), p: a });

  // ── the checklist, then the teacher
  await a.goto(`${APP}/konfigurasi`); await siap(a);
  const siapTeks = rata(await a.locator("#persiapan").innerText());
  await R.langkah({ aksi: "Admin reads «Persiapan sekolah»", harap: "every step «Sudah», with 1 class and 2 pupils", teramati: siapTeks, cocok: (await a.locator('#persiapan li[data-selesai="belum"]').count()) === 0 && (await a.locator('#persiapan li[data-selesai="ya"]').count()) === 3, p: a });
  const g = await halaman(LEBAR);
  await aktifkan(g, GURU, R, "Teacher");
  await g.waitForFunction(() => !/Memuat halaman|Loading page/.test(document.querySelector("main")?.innerText ?? "Memuat halaman")); await tenang(g);
  await tur(g, R, "Teacher");
  await lewati(g);
  await R.langkah({ aksi: "Teacher's home", harap: "class 1A with 2 pupils", teramati: (await isi(g)).slice(0, 450), cocok: /1A/.test(await isi(g)) && /2 (murid|students)/.test(await isi(g)), p: g });
  await g.locator("main a", { hasText: "1A" }).first().click();
  await g.waitForURL(/\/mengajar\/[0-9a-f-]{36}/); await siap(g);
  await R.langkah({ aksi: "Teacher opens class 1A", harap: "the class with its two pupils, and what to do next", teramati: (await isi(g)).slice(0, 600), cocok: /1A/.test(await isi(g)), p: g });
  // past the journey's end: how the library chapter is described to the teacher who may give it
  await g.getByRole("link", { name: /Barisan Bilangan Kanon/ }).first().click();
  await g.waitForURL(/siapkan/); await siap(g);
  const siapkan = await isi(g);
  await R.langkah({ aksi: "Teacher opens the chapter offered to the class", harap: "says whose chapter it is; does not say this school published it (the school has published nothing)", teramati: `${siapkan.slice(0, 700)} · database: ${baca(`select 'releases published by this school: '||count(*) from plp_releases where institution_id='${id}'`)}`, cocok: !/(Diterbitkan sekolah|Published by the school)/.test(siapkan), p: g });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
