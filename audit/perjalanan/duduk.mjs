// Sitting an assessment as a learner does: read the question on screen, find it in the authored bank, choose by a plan.
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const bankSoal = (baca, slugSeperti, mode) => JSON.parse(baca(`select json_agg(x) from (select i.id, i.stem, i.item_type::text as jenis, i.is_safety_critical as wajib, lo.code, lo.statement, l.title as pelajaran, (select json_agg(json_build_object('isi', o.body, 'benar', o.is_correct) order by o.label) from item_options o where o.item_id=i.id) as opsi from learning_assignments a join institutions n on n.id=a.institution_id cross join lateral release_cycle_definition(a.plp_release_id,'${mode}') d cross join lateral eligible_items_for_definition(d.id) e join items i on i.id=e.item_id join learning_objectives lo on lo.id=any(i.objective_ids) join lessons l on l.id=lo.lesson_id where ${slugSeperti.startsWith("id:") ? `a.id='${slugSeperti.slice(3)}'` : `n.slug like '${slugSeperti}'`}) x`));

// pilih(soal, jawabanSebelumnya) returns { opsi: [...], benar, kata }; the questions are answered in the order shown,
// at most `sampai` of them. `sudahDipilih` says how many options the screen already showed chosen (a resumed sitting).
export async function kerjakan(p, bank, pilih, sesudahPertama, sampai = 12) {
  await p.locator("button.pin-op").first().waitFor();
  const jawaban = [];
  for (let n = 0; n < sampai; n++) {
    await p.locator("button.pin-op").first().waitFor();
    const layar = rata(await p.locator("main").innerText());
    const soal = bank.find((q) => layar.includes(rata(q.stem)) && !jawaban.some((j) => j.soal.id === q.id));
    if (!soal) throw new Error(`no authored question matches the screen: ${layar.slice(0, 200)}`);
    const j = pilih(soal, jawaban);
    const tombol = p.locator("button.pin-op").filter({ visible: true });
    const teksTombol = (await tombol.allInnerTexts()).map(rata);
    const sudahDipilih = await p.locator('button.pin-op[aria-pressed="true"]').filter({ visible: true }).count();
    for (const o of j.opsi) {
      const i = teksTombol.findIndex((t) => t.replace(/^[A-E]\s+/, "") === rata(o.isi));
      if (i < 0) throw new Error(`option «${o.isi}» not on screen: ${teksTombol.join(" / ")}`);
      if ((await tombol.nth(i).getAttribute("aria-pressed")) !== "true") await tombol.nth(i).click();
    }
    const simpan = p.getByRole("button", { name: /^Simpan jawaban/ }).filter({ visible: true }).first();
    if ((await simpan.count()) && (await simpan.isEnabled())) await simpan.click();
    await p.waitForTimeout(900);
    jawaban.push({ soal, ...j, sudahDipilih });
    if (n === 0 && sesudahPertama) await sesudahPertama();
    if (n === sampai - 1) break;
    const lanjut = p.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
    if ((await lanjut.count()) && (await lanjut.isEnabled())) { await lanjut.click(); await p.waitForTimeout(900); continue; }
    break;
  }
  return jawaban;
}
