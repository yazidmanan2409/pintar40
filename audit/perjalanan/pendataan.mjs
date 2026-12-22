// Recording one person on «Pendataan», as a school admin does it: paste the name, choose the class (or say it is a
// staff list), read the preview, record. Each screen goes into the journey's record.
import { APP, tenang, lewati } from "./bantu.mjs";

const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const siap = async (p) => {
  await p.waitForFunction(() => !/Memuat halaman|Loading page/.test(document.querySelector("main")?.innerText ?? "Memuat halaman"));
  await tenang(p); await lewati(p);
};
export const isi = async (p) => rata(await p.locator("main").innerText());

export async function catatOrang(R, a, nama, { kelas }, orangDb) {
  await a.goto(`${APP}/pendataan`); await siap(a);
  await a.locator("#pin-tempel").fill(`nama\n${nama}`);
  await a.locator("#pin-medan-node_id").waitFor();
  if (kelas) {
    const opsi = await a.locator("#pin-medan-node_id option").evaluateAll((os) => os.map((o) => ({ v: o.value, t: (o.textContent ?? "").trim() })));
    await a.locator("#pin-medan-node_id").selectOption(opsi.find((o) => o.v.startsWith("t:") && o.t.includes(kelas)).v);
    await a.locator("#pin-medan-role").selectOption("t:STUDENT");
  } else {
    await a.getByLabel(/Ini daftar guru atau staf|This is a list of teachers/).check();
  }
  await a.getByRole("button", { name: /^(Lanjut ke pemeriksaan|Continue to the check)/ }).click();
  await a.waitForURL((u) => /^\/pendataan\/[^/]+$/.test(u.pathname)); await siap(a);
  await a.getByRole("button", { name: /^(Periksa daftar ini|Check this list)/ }).click();
  const ya = a.getByRole("button", { name: /^(Ya, catat orang-orang ini|Yes, record these people)/ });
  await ya.waitFor();
  await R.langkah({ aksi: `Pendataan: ${nama}, ${kelas ? `class ${kelas}, pupil` : "a staff list, no class"}; checked before anything is recorded`, harap: "the preview names the person and what will be made", teramati: (await isi(a)).slice(0, 450), cocok: (await isi(a)).includes(nama), p: a });
  await ya.click();
  for (let i = 0; i < 60; i++) {
    await tenang(a);
    if (/· (Selesai|Done)\b/.test(await isi(a))) break;
    for (const t of [/^Sudah saya periksa, lanjutkan sisanya/, /^Mulai mencatat/, /^Lanjutkan$/]) {
      const b = a.getByRole("button", { name: t });
      if ((await b.count()) && (await b.first().isEnabled())) { await b.first().click(); break; }
    }
    await a.waitForTimeout(1000);
  }
  await R.langkah({ aksi: `«Ya, catat orang-orang ini»`, harap: "recorded, with no account yet", teramati: `${(await isi(a)).slice(0, 400)} · database: ${orangDb(nama)}`, cocok: /^1 person\(s\); accounts 0/.test(orangDb(nama)), p: a });
}
