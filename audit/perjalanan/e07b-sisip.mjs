// Three short walks after E07 (Bob, 22 Dec): the way out of the blocked chapter; a chapter with enough questions; and
// whether the rule screen itself drives the number to 3. Like e07-sisip.mjs, it writes a copy of the product's own
// audit/studio-ujung.mjs with steps inserted, as audit/studio-ujung-e07b.mjs (run it, then remove it).
// E07B_JALAN=keluar (walks 3 and 1) or cukup (walk 2).
import { readFileSync, writeFileSync } from "node:fs";

const JALAN = process.env.E07B_JALAN ?? "keluar";
let s = readFileSync("audit/studio-ujung.mjs", "utf8");
const letak = (tanda) => {
  const i = s.indexOf(tanda);
  if (i < 0 || s.indexOf(tanda, i + 1) >= 0) throw new Error(`insertion point not unique or missing: ${tanda}`);
  return i;
};
const sisip = (sebelum, blok) => { const i = letak(sebelum); s = s.slice(0, i) + blok + s.slice(i); };
const potong = (dari, sampai) => s.slice(letak(dari), letak(sampai));

// the school admin finds the chapter's Uji Penguasaan rule on «Aturan Asesmen» (one page of rules at a time)
const BERSAMA = `
const aturanIni = async (adm) => {
  const [rid, judul, n] = sql(\`select id||'|'||title||'|'||item_count from public.assessment_definitions where course_id='\${course}' and mode='POST_TEST' order by version desc limit 1\`).split("|");
  for (let hal = 1; hal <= 12; hal++) {
    await adm.goto(\`\${APP}/studio/definisi?hal=\${hal}\`, { waitUntil: "networkidle" }); await adm.waitForTimeout(500);
    if (await adm.locator(\`main a[href*="ubah=\${rid}"]\`).count()) return { rid, judul, n, hal };
  }
  return { rid, judul, n, hal: 0 };
};
const versiAturan = () => sql(\`select string_agg(version||' asks '||item_count||' attempts '||coalesce(attempt_limit::text,'-')||' ('||status::text||') «'||title||'»', '; ' order by version, created_at) from public.assessment_definitions where course_id='\${course}' and mode='POST_TEST'\`);
const kataHalaman = async (p) => norm((await p.locator('[role="alert"], [role="status"]').allInnerTexts()).join(" | ")).replace(/^[| ]+|[| ]+$/g, "").replace(/ \\| Studio$/, "");
const simpanBaris = async (adm, a, isian) => {
  await adm.goto(\`\${APP}/studio/definisi?hal=\${a.hal}&ubah=\${a.rid}\`, { waitUntil: "networkidle" }); await adm.waitForTimeout(800);
  const f = adm.locator(\`#definisi-\${a.rid} form, form#definisi-\${a.rid}\`).first();
  for (const [nama, nilai] of Object.entries(isian)) await f.locator(\`input[name="\${nama}"]\`).fill(nilai);
  await f.getByRole("button", { name: "Simpan perubahan" }).click();
  await adm.waitForURL(/hasil=/); await adm.waitForLoadState("networkidle"); await adm.waitForTimeout(800);
  return { f, kata: await kataHalaman(adm) };
};
`;
sisip('await step("U0"', BERSAMA);

const UBAH3 = `
await step("W-3soal", "the school admin changes the Uji Penguasaan rule to 3 questions", async (rec) => {
  const { page: adm } = sesi.admin;
  const a = await aturanIni(adm);
  harus(rec, a.hal > 0, \`the rule is found (asks \${a.n})\`);
  const r = await simpanBaris(adm, a, { jumlah: "3" });
  await shot(adm, rec, "aturan-3");
  harus(rec, /asks 3 /.test(versiAturan()), \`the page says «\${r.kata}»; database: \${versiAturan()}\`);
});
`;

if (JALAN === "keluar") {
  sisip('await step("U3"', `
await step("W3", "the pull towards 3: on the example chapter (rule asks 2, the screen's least is 3), change something else and leave 2", async (rec) => {
  const { page: adm } = sesi.admin;
  const a = await aturanIni(adm);
  harus(rec, a.hal > 0 && a.n === "2", \`the rule asks \${a.n}\`);
  await adm.goto(\`\${APP}/studio/definisi?hal=\${a.hal}&ubah=\${a.rid}\`, { waitUntil: "networkidle" }); await adm.waitForTimeout(800);
  const isian = await adm.locator(\`#definisi-\${a.rid} form, form#definisi-\${a.rid}\`).first().locator("input:not([type=hidden]), select, textarea").evaluateAll((es) => es.map((e) => e.name + "=" + e.value));
  rec.catatan.push(\`the fields a rule's own edit form has: \${isian.join(" · ")}\`);
  await shot(adm, rec, "form-baris");
  // (a) the name only, the number left at 2
  const r = await simpanBaris(adm, a, { judul: a.judul + " (diubah)" });
  await shot(adm, rec, "nama-saja");
  rec.catatan.push(\`(a) name changed, 2 left: the page says «\${r.kata}»; database: \${versiAturan()}\`);
  // (b) attempts or time are only on «Buat aturan»: a new Uji Penguasaan rule for this chapter, 2 questions, 1 attempt
  await adm.goto(\`\${APP}/studio/definisi\`, { waitUntil: "networkidle" }); await adm.waitForTimeout(800);
  const f = adm.locator("form#definisi-baru");
  await f.locator('select[name="course"]').selectOption(course);
  await f.locator('input[name="judul"]').fill("Aturan sintetis, satu kesempatan");
  await f.locator('input[name="jumlah"]').fill("2");
  await f.locator('input[name="percobaan"]').fill("1");
  await f.getByRole("button", { name: "Buat aturan" }).click();
  await adm.waitForTimeout(2500); await adm.waitForLoadState("networkidle");
  await shot(adm, rec, "buat-2");
  const lihat = await f.locator('input[name="jumlah"]').evaluate((e) => e.validationMessage).catch(() => "");
  rec.catatan.push(\`(b) «Buat aturan» with 2 questions and 1 attempt: the page says «\${await kataHalaman(adm)}»\${lihat ? \`; the field says «\${lihat}»\` : ""}; database: \${versiAturan()}\`);
});
`);
  sisip('await step("U7"', UBAH3);
  // walk 1: after publication, what can the school do; then the way through a corrected workbook, to giving
  const u7 = potong('await step("U7"', 'await step("U7a"').replace('await step("U7"', 'await step("W1-ajukan"');
  const u8 = potong('await step("U8"', 'await step("U9"').replace('await step("U8"', 'await step("W1-setujui"');
  const u9 = potong('await step("U9"', 'await step("U10"').replace('await step("U9"', 'await step("W1-terbit"');
  sisip('await step("U10"', `
let buntu = "";
await step("W1-apa", "walk 1: the published chapter no class can be given: what each role is offered", async (rec) => {
  buntu = course;
  const lihat = async (p, siapa, nama) => {
    await p.goto(\`\${APP}/studio/paket/\${course}\`, { waitUntil: "networkidle" }); await p.waitForTimeout(1000);
    const apa = await p.locator("main button, main a.pin-btn, main a[href*='revisi'], main a[href*='definisi']").filter({ visible: true }).allInnerTexts();
    rec.catatan.push(\`\${siapa} on the package page: \${[...new Set(apa.map(norm))].filter(Boolean).join(" · ")}\`);
    await shot(p, rec, nama);
  };
  await lihat(g, "the author", "buntu-penyusun");
  await lihat(sesi.admin.page, "the school admin", "buntu-admin");
  const a = await aturanIni(sesi.admin.page);
  rec.catatan.push(a.hal ? "«Aturan Asesmen» still offers «Ubah» on the published chapter's rule" : "«Aturan Asesmen» offers no «Ubah» on the published chapter's rules");
});
await step("W1-unggah", "walk 1: the author uploads a corrected workbook (the same file as before) as the next version", async (rec) => {
  await g.goto(\`\${APP}/studio/paket/\${buntu}\`, { waitUntil: "networkidle" });
  const jalan = g.locator('a[href*="/studio/unggah?revisi="]').first();
  harus(rec, (await jalan.count()) > 0, "the package page offers «Unggah» of a corrected workbook");
  await jalan.click();
  await g.waitForURL((u) => u.pathname === "/studio/unggah"); await g.waitForLoadState("networkidle");
  await g.locator("#ung-berkas").setInputFiles(tulisBerkas("bab-guru-jalan-keluar.xlsx", bukuGuru(false, true)));
  await g.locator("#ung-ringkasan").fill("Aturan Uji Penguasaan dikembalikan ke dua soal.");
  await g.getByRole("button", { name: "Periksa buku kerja" }).click();
  const lolos = await g.getByText("Buku kerja lolos pemeriksaan.").waitFor({ timeout: SLOW }).then(() => true).catch(() => false);
  harus(rec, lolos, lolos ? "the unchanged workbook passes the check" : \`the check does not pass: \${norm(await g.locator("main").innerText()).slice(0, 400)}\`);
  await g.getByRole("button", { name: "Simpan ke Studio" }).click();
  const saved = await g.getByText("Tersimpan di Studio sebagai draf.").waitFor({ timeout: SLOW }).then(() => true).catch(() => false);
  await shot(g, rec, "jalan-keluar-tersimpan");
  harus(rec, saved, "«Tersimpan di Studio sebagai draf.»");
  const baru = sql(\`select coalesce((select id::text from public.courses where supersedes_course_id='\${buntu}' order by created_at desc limit 1), '')\`);
  harus(rec, !!baru, \`a further version exists (\${baru || "none"})\`);
  if (baru) course = baru;
  rec.catatan.push(\`its Uji Penguasaan rules: \${versiAturan()}\`);
});
{ ${u7} }
{ ${u8} }
{ ${u9} }
`);
} else {
  sisip('await step("U7"', `
await step("W2-soal", "walk 2: two more Uji Penguasaan questions are added on screen while the corrected version is a draft", async (rec) => {
  const [lesson, urut] = sql(\`select l.id||'|'||(select count(*) from public.lessons x join public.modules mx on mx.id=x.module_id where mx.course_id=m.course_id and (mx.ordinal, x.ordinal) <= (m.ordinal, l.ordinal)) from public.items i join public.lessons l on l.id=i.lesson_id join public.modules m on m.id=l.module_id where m.course_id='\${course}' and i.cycle_role='POST_TEST' limit 1\`).split("|");
  for (const [soal, nomor] of [["Bilangan manakah yang merupakan kelipatan 3?", 1], ["Bilangan manakah yang merupakan kelipatan 9?", 2]]) {
  await g.goto(\`\${APP}/studio/paket/\${course}?pelajaran=\${urut}&tambah=\${lesson}#tambah-\${lesson}\`, { waitUntil: "networkidle" }); await g.waitForTimeout(1000);
  const f = g.locator(\`#tambah-\${lesson} form\`).first();
  await f.locator('textarea[name="pertanyaan"]').fill(soal);
  for (const [x, isi, alasan] of [["A", "9", "9 = 3 × 3."], ["B", "10", "10 bersisa 1 bila dibagi 3."], ["C", "11", "11 bersisa 2 bila dibagi 3."], ["D", "13", "13 bersisa 1 bila dibagi 3."]]) {
    if (await f.locator(\`textarea[name="pilihan_\${x}"]\`).count()) {
      await f.locator(\`textarea[name="pilihan_\${x}"]\`).fill(isi);
      await f.locator(\`textarea[name="alasan_\${x}"]\`).fill(alasan);
    }
  }
  await f.locator('input[name="kunci"][value="A"]').check();
  const tujuan = f.locator('select[name="tujuan"]');
  if (await tujuan.count()) await tujuan.selectOption({ index: (await tujuan.inputValue()) ? 0 : 1 }).catch(() => {});
  if (await f.locator('select[name="kegunaan"]').count()) await f.locator('select[name="kegunaan"]').selectOption("POST_TEST");
  await f.getByRole("button", { name: "Simpan soal" }).click();
  await g.waitForURL(/c1h=/); await g.waitForLoadState("networkidle"); await g.waitForTimeout(800);
  await shot(g, rec, "soal-tambah");
  }
  const n = sql(\`select count(*) from public.items i join public.lessons l on l.id=i.lesson_id join public.modules m on m.id=l.module_id where m.course_id='\${course}' and i.cycle_role='POST_TEST'\`);
  harus(rec, n === "4", \`\${n} Uji Penguasaan questions; the rules now: \${versiAturan()}\`);
});
` + UBAH3);
  sisip('await step("U9"', `
await step("W2-tinjau", "walk 2: after the lock, is a quality note that was reviewed asked for again?", async (rec) => {
  const { page: adm } = sesi.admin;
  await adm.goto(\`\${APP}/studio/paket/\${course}\`, { waitUntil: "networkidle" }); await adm.waitForTimeout(1500);
  const lagi = adm.getByRole("button", { name: /^Sudah saya tinjau/ }).first();
  rec.catatan.push(\`notes before and after the lock: \${sql(\`select string_agg(severity::text||' '||pattern_class||' '||(case when acknowledged_at is null then 'not reviewed' else 'reviewed' end), ', ' order by created_at) from public.mcq_quality_findings where course_id='\${course}'\`)}\`);
  if (await lagi.count()) { await shot(adm, rec, "catatan-lagi"); await lagi.click(); await adm.waitForTimeout(2500); rec.catatan.push("the school admin reviews it again, then publishes"); }
});
`);
  sisip('await step("U10"', `
await step("W2-siapkan", "walk 2: what «Siapkan» lists for a chapter with enough questions", async (rec) => {
  const kelas = sql(\`select n.id from public.org_nodes n join public.role_assignments r on r.scope_node_id=n.id join public.accounts a on a.person_id=r.person_id join auth.users u on u.id=a.auth_user_id where u.email='\${ORANG.guru.email}' and r.role='EDUCATOR'\`);
  const rilis = sql(\`select id from public.plp_releases where course_id='\${course}' order by created_at desc limit 1\`);
  await pilihPintu(g, "MENGAJAR");
  await g.goto(\`\${APP}/mengajar/\${kelas}/siapkan?terbitan=\${rilis}\`, { waitUntil: "networkidle" }); await g.waitForTimeout(1500);
  await shot(g, rec, "siapkan-cukup");
  const t = norm(await g.locator("main").innerText());
  const daftar = t.match(/Uji Penguasaan \\d+ soal/g) ?? [];
  harus(rec, daftar.length === 1, \`«Siapkan» lists \${daftar.length}: \${daftar.join(", ")}; it counts «\${/\\d+ pelajaran · \\d+ soal/.exec(t)?.[0]}»; the chapter has \${sql(\`select count(*) from public.items i join public.lessons l on l.id=i.lesson_id join public.modules m on m.id=l.module_id where m.course_id='\${course}'\`)} questions\`);
  harus(rec, await g.getByRole("button", { name: /^Sediakan / }).first().isEnabled(), "«Sediakan» is enabled");
});
`);
  sisip('await step("U12"', `
await step("W2-murid", "walk 2: the pupil sits Pemetaan Awal, then Uji Penguasaan: how many questions?", async (rec) => {
  const { page: m } = sesi.murid;
  const tugas = sql(\`select a.id from public.learning_assignments a join public.plp_releases r on r.id=a.plp_release_id where r.course_id='\${course}' limit 1\`);
  const jawab = async (bagian, nama) => {
    await m.goto(\`\${APP}/belajar/\${tugas}/\${bagian}\`, { waitUntil: "networkidle" }); await m.waitForTimeout(1500); await tutupTur(m);
    const mulai = m.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first();
    if (await mulai.count()) await mulai.click();
    await m.locator("button.pin-op").first().waitFor({ timeout: SLOW });
    await m.waitForTimeout(800); await shot(m, rec, nama);
    const muka = norm(await m.locator("main").innerText());
    let n = 0;
    for (; n < 12; n++) {
      const op = m.locator("button.pin-op").filter({ visible: true }).first();
      if (await op.count()) await op.click();
      await m.waitForTimeout(700);
      const lanjut = m.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
      if ((await lanjut.count()) && (await lanjut.isEnabled())) { await lanjut.click(); await m.waitForTimeout(700); continue; }
      break;
    }
    const selesai = m.getByRole("button", { name: /^(Selesaikan|Kumpulkan)/ }).filter({ visible: true }).first();
    await selesai.click(); await m.waitForTimeout(1200);
    const ya = m.getByRole("button", { name: /^(Ya, |Kumpulkan sekarang)/ }).filter({ visible: true }).first();
    if (await ya.count()) await ya.click();
    await m.waitForTimeout(2500); await m.waitForLoadState("networkidle");
    return muka;
  };
  await jawab("pemetaan", "murid-pemetaan");
  const muka = await jawab("penguasaan", "murid-penguasaan");
  const sesiKu = sql(\`select d.version||' asks '||d.item_count||', questions on the sitting: '||(select count(*) from public.presented_items si where si.session_id=s.id) from public.assessment_sessions s join public.assessment_definitions d on d.id=s.assessment_definition_id where d.course_id='\${course}' and d.mode='POST_TEST' order by s.created_at desc limit 1\`);
  harus(rec, /asks 3, questions on the sitting: 3/.test(sesiKu), \`the pupil's Uji Penguasaan is rule version \${sesiKu}; the first screen: «\${muka.slice(0, 160)}»\`);
});
`);
}
writeFileSync("audit/studio-ujung-e07b.mjs", s);
console.log(`written audit/studio-ujung-e07b.mjs (${JALAN})`);
