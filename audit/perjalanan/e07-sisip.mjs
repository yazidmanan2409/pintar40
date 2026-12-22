// E07: assessment rules made on screen, then used. It is the product's own audit/studio-ujung.mjs with steps inserted:
// writes audit/studio-ujung-e07.mjs beside it (run that from the product's folder, then remove it).
//   E07a  the school admin changes a rule on «Aturan Asesmen» while the chapter is a draft (Uji Penguasaan 2 → 3)
//   E07a2 whether that change survives the author's corrected workbook; E07a3 makes it again on the new version
//   E07b  the author, who may not approve, asks the database to approve: refused, nothing moves
//   E07c  who approved the rules, and the teacher reads the changed rule on «Siapkan» before giving the chapter
//   E07d  a pupil of the class can start; a pupil of the same school in another class sees nothing and cannot open it
import { readFileSync, writeFileSync } from "node:fs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
let s = readFileSync("audit/studio-ujung.mjs", "utf8");
const sisip = (sebelum, blok) => {
  const i = s.indexOf(sebelum);
  if (i < 0 || s.indexOf(sebelum, i + 1) >= 0) throw new Error(`insertion point not unique or missing: ${sebelum}`);
  s = s.slice(0, i) + blok + s.slice(i);
};

const ubahAturan = (id, judul) => `
await step("${id}", "${judul}", async (rec) => {
  if (!course) { rec.verdict = "BLOCKED"; return; }
  const [rid, judulAturan, n] = sql(\`select id||'|'||title||'|'||item_count from public.assessment_definitions where course_id='\${course}' and mode='POST_TEST'\`).split("|");
  harus(rec, n === "2", \`the rule asks \${n} questions before\`);
  await g.goto(\`\${APP}/studio/definisi\`, { waitUntil: "networkidle" });
  harus(rec, new URL(g.url()).pathname === "/studio", \`the teacher asking for the screen is taken to \${new URL(g.url()).pathname}\`);
  const { page: adm } = sesi.admin;
  // one page of rules at a time: turn the pages until the chapter's rule is there
  let baris, hal = 1;
  for (; hal <= 12; hal++) {
    await adm.goto(\`\${APP}/studio/definisi?hal=\${hal}\`, { waitUntil: "networkidle" }); await adm.waitForTimeout(500);
    baris = adm.locator("main li", { has: adm.locator(\`a[href*="ubah=\${rid}"]\`) }).first();
    if (await baris.count()) break;
  }
  rec.catatan.push(\`the rule is on page \${hal} of «Aturan Asesmen»\`);
  harus(rec, (await baris.count()) > 0, "the chapter's Uji Penguasaan rule is listed");
  rec.catatan.push(\`the row says: \${norm(await baris.innerText())}\`);
  await shot(adm, rec, "aturan-sebelum");
  rec.catatan.push(\`rows with this name on that page: \${await adm.locator("main li", { hasText: judulAturan }).count()}\`);
  const f = adm.locator(\`#definisi-\${rid} form, form#definisi-\${rid}\`).first();
  const awal = sql(\`select string_agg(mode::text||' asks '||item_count, ', ' order by mode) from public.assessment_definitions where course_id='\${course}'\`);
  rec.catatan.push(\`rules as the product's example workbook made them: \${awal}; the screen states at least 3 for each\`);
  const coba = async (jumlah, nama) => {
    await adm.goto(\`\${APP}/studio/definisi?hal=\${hal}&ubah=\${rid}\`, { waitUntil: "networkidle" }); await adm.waitForTimeout(800);
    await f.locator('input[name="jumlah"]').fill(jumlah);
    await f.getByRole("button", { name: "Simpan perubahan" }).click();
    await adm.waitForURL(/hasil=/); await adm.waitForLoadState("networkidle"); await adm.waitForTimeout(800);
    await shot(adm, rec, nama);
    const kata = norm((await adm.locator('[role="alert"], [role="status"]').allInnerTexts()).join(" | "));
    const versi = sql(\`select string_agg(version||' asks '||item_count||' ('||status::text||')', ', ' order by version) from public.assessment_definitions where course_id='\${course}' and mode='POST_TEST'\`);
    rec.catatan.push(\`set to \${jumlah}: the page says «\${kata}»; database: \${versi}\`);
    return { kata, versi };
  };
  const satu = await coba("1", "aturan-satu");
  harus(rec, !/asks 1 /.test(satu.versi) && satu.kata.length > 0, "1 question is refused, and said");
  const tiga = await coba("3", "aturan-tiga");
  harus(rec, /asks 3 /.test(tiga.versi), "3 questions is saved as the rule");
});
`;
sisip('await step("U3"', ubahAturan("E07a", "the school admin changes a rule on «Aturan Asesmen» while the chapter is a draft: Uji Penguasaan from 2 questions to 1 (refused) and to 3; the teacher is not let into that screen"));
sisip('await step("U7"', `
await step("E07a2", "after the author's corrected workbook: is the admin's rule change still there?", async (rec) => {
  const v = sql(\`select string_agg(mode::text||' asks '||item_count, ', ' order by mode) from public.assessment_definitions where course_id='\${course}'\`);
  harus(rec, /POST_TEST asks 3/.test(v), \`the corrected version's rules: \${v}\`);
});
`);
sisip('await step("U7"', ubahAturan("E07a3", "the school admin makes the same change again, on the corrected version"));

sisip('await step("U8"', `
await step("E07b", "the author, who may not approve, asks the database directly: refused, nothing moves", async (rec) => {
  const { createClient } = require("@supabase/supabase-js");
  const c = createClient(SB, ANON, { auth: { persistSession: false } });
  await c.auth.signInWithPassword({ email: ORANG.guru.email, password: ORANG.guru.password });
  const sebelum = keadaan();
  const { error } = await c.rpc("langkah_konten", { p_course: course, p_ke: "APPROVED" });
  harus(rec, !!error && keadaan() === sebelum, \`refused «\${error?.details ?? ""} \${error?.message ?? "no error"}»; state \${sebelum} → \${keadaan()}\`);
});
`);

sisip('await step("U10"', `
await step("E07c", "who approved the rules; the teacher reads the changed rule on «Siapkan» before giving the chapter", async (rec) => {
  const siapa = sql(\`select string_agg(d.mode::text||' v'||d.version||' '||d.item_count||' question(s) '||d.status::text||' by '||coalesce(p.display_name,'-'), '; ' order by d.mode, d.version) from public.assessment_definitions d left join public.persons p on p.id=d.reviewed_by_person_id where d.course_id='\${course}'\`);
  harus(rec, /APPROVED by Kaprodi Bootstrap/.test(siapa), \`rules: \${siapa}\`);
  const kelas = sql(\`select n.id from public.org_nodes n join public.role_assignments r on r.scope_node_id=n.id join public.accounts a on a.person_id=r.person_id join auth.users u on u.id=a.auth_user_id where u.email='\${ORANG.guru.email}' and r.role='EDUCATOR'\`);
  const rilis = sql(\`select id from public.plp_releases where course_id='\${course}' order by created_at desc limit 1\`);
  await g.goto(\`\${APP}/mengajar/\${kelas}/siapkan?terbitan=\${rilis}\`, { waitUntil: "networkidle" });
  await g.waitForTimeout(1500);
  await shot(g, rec, "siapkan-aturan");
  const t = norm(await g.locator("main").innerText());
  const i = t.indexOf("Uji Penguasaan");
  const daftar = t.match(/Uji Penguasaan \\d+ soal/g) ?? [];
  harus(rec, daftar.length === 1 && daftar[0] === "Uji Penguasaan 3 soal", \`«Siapkan» lists \${daftar.length} Uji Penguasaan (\${daftar.join(", ")}); \${t.slice(Math.max(0, i), i + 140)}\`);
  const sedia = g.getByRole("button", { name: /^Sediakan / }).first();
  const dipakai = sql(\`select (public.release_cycle_definition('\${rilis}', 'POST_TEST')).item_count || ' asked, ' || (select count(*) from public.eligible_items_for_definition((public.release_cycle_definition('\${rilis}', 'POST_TEST')).id)) || ' questions qualify'\`);
  const alasan = /Soal [^.]+ kurang dari yang diminta\\./.exec(t)?.[0] ?? "no reason shown";
  harus(rec, (await sedia.count()) > 0 && (await sedia.isEnabled()), \`the chapter can be given: «Sediakan» enabled. The rule used asks \${dipakai}; the page says: \${alasan}\`);
});
`);

sisip('await step("U12"', `
await step("E07d", "a pupil of 5B can start; a pupil of the same school in another class sees nothing and cannot open it", async (rec) => {
  const { page: m } = sesi.murid;
  await m.goto(\`\${APP}/belajar\`, { waitUntil: "networkidle" });
  await m.waitForTimeout(1500); await tutupTur(m);
  harus(rec, norm(await m.locator("main").innerText()).includes("disusun guru"), "the pupil of 5B sees the chapter on Belajar");
  const tugas = sql(\`select a.id from public.learning_assignments a join public.plp_releases r on r.id=a.plp_release_id where r.course_id='\${course}' limit 1\`);
  const alamat = \`/belajar/\${tugas}/pemetaan\`;
  await m.goto(APP + alamat, { waitUntil: "networkidle" }); await m.waitForTimeout(1000); await tutupTur(m);
  harus(rec, (await m.locator("main a, main button").filter({ hasText: /Mulai/ }).count()) > 0, "and has a way to start");
  await shot(m, rec, "murid-5b");
  const D = JSON.parse(readFileSync("audit/dunia/dunia.json", "utf8"));
  const lain = await masuk(browser, { key: "lain", tujuan: "BELAJAR", email: D["j2.murid_resmi"].email, password: D["j2.murid_resmi"].password });
  await lain.page.goto(\`\${APP}/belajar\`, { waitUntil: "networkidle" }); await lain.page.waitForTimeout(1000); await tutupTur(lain.page);
  await shot(lain.page, rec, "murid-kelas-lain");
  harus(rec, !norm(await lain.page.locator("main").innerText()).includes("disusun guru"), "the pupil of 8J does not see it on Belajar");
  const r = await lain.page.goto(APP + alamat, { waitUntil: "networkidle" }); await lain.page.waitForTimeout(1000);
  const t = norm(await lain.page.locator("main").innerText().catch(() => ""));
  await shot(lain.page, rec, "murid-kelas-lain-alamat");
  harus(rec, !t.includes("disusun guru"), \`the chapter's address gives them: \${r?.status()} \${new URL(lain.page.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")} «\${t.slice(0, 160)}»\`);
  await lain.context.close();
});
`);

s = s.replace("viewport: { width: 1280, height: 900 }", `viewport: { width: ${LEBAR}, height: ${LEBAR > 700 ? 900 : 844} }`);
writeFileSync("audit/studio-ujung-e07.mjs", s);
console.log("written audit/studio-ujung-e07.mjs");
