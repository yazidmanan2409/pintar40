import { format, t, type HleEvent, type Locale } from "@/lib/hle";
import type { Envelope } from "@/components/bukti";
import { nilaiMetrik } from "@/lib/nilai-metrik";
import { persenJujur } from "@/components/laporan/KomposisiKelas";
import { daftarKata, JudulBagian } from "@/components/laporan/tata";
import { kalimatSelesai, susunBarisKisi, type BarisKisi, type ElemenTopik } from "@/lib/kisi-sel";
import { isi } from "@/lib/isi";

/**
 * CONTOH LAPORAN 3-kadep (Daisy, «DESIGN DIRECTION APPROVED», 7 Nov): TOPICS × CLASSES, FOR A PATTERN OR ONE CLASS.
 *
 * A head of department's question is whether a difficulty is a pattern across the branch or one class. Each cell is
 * that class's own «Penguasaan per topik» figure, the envelope its teacher's report reads, re-authorized for this
 * reader: its value, a short bar on 0–100% and the class's own target tick; below its target it is amber AND says
 * «di bawah target» (G-03). Reading across a row shows a pattern; reading down a column shows one class. Drawn with
 * no colour ramp, so it needs no new token. A class whose figure the reader may not see is left out without a word
 * about it (the refusal discloses nothing). Classes only, named by class, never by teacher; no student. The table IS
 * its text equivalent.
 *
 * KESETIAAN (Daisy's fidelity check, 7 Nov): under each class its base («29 dari 32 murid», its own readiness
 * envelope's population); a class without enough evidence says so once, in its header, its cells «—» (#13); the
 * class's Kenaikan as the foot row (#14); a list said as a sentence (#1); the section lettered and read (#4); the
 * scrolling grid a focusable, named region (#15).
 *
 * The lead sentence counts only: the topics below their target in more than half of the classes that have the
 * figure. Nothing is summed or averaged across classes (WP7C).
 *
 * AR-D2 (ARD2-DESIGN §4, src/lib/kisi-sel.ts): rows align across classes by objective_id ALONE; every figure says the
 * day(s) it became final; a row whose figured cells differ in test or version letters them and says they are not
 * compared; a cell behind which more than one test stands says «Lebih dari satu tes» and no figure; a topic that
 * cannot be named is its own row in its own class's column. No ranking, no time threshold.
 */
export type KolomKisi = {
  id: string; nama: string; topik: Envelope | null | undefined; target: number | null | undefined;
  /** The class's own readiness envelope's population: who is placed, who has sat. */
  populasi?: { placed?: number; assessed?: number } | null;
  /** The class's own Kenaikan envelope. */
  kenaikan?: Envelope | null;
};

export function susunKisi(kolom: readonly KolomKisi[]) {
  const ada = kolom.filter((k) => k.topik && k.topik.status !== "not_permitted" && k.topik.status !== "unavailable");
  const terbaca = ada.filter((k) => k.topik?.status === "ok" && Array.isArray(k.topik.value));
  const rows: BarisKisi[] = susunBarisKisi(terbaca.map((k) => ({ id: k.id, elemen: k.topik!.value as ElemenTopik[] })));
  // each class's figures by row: only a FIGURED cell is a value (a withheld or dash cell is never a number)
  const nilai = new Map<string, Map<string, number>>(terbaca.map((k) => [k.id, new Map<string, number>()]));
  for (const r of rows) for (const [id, sel] of r.sel) if (sel.jenis === "angka") nilai.get(id)?.set(r.kunci, sel.nilai);
  const baris: Array<[string, string]> = rows.map((r) => [r.kunci, r.nama ?? ""]);
  const pernyataan = new Map(rows.filter((r) => r.pernyataan).map((r) => [r.kunci, r.pernyataan as string]));
  const berangka = ada.filter((k) => nilai.has(k.id));
  // a pattern: below its own target in more than half of the classes that have the figure and a target (an
  // unidentified row lives in one class, so it is never a pattern)
  const pola = rows.filter((r) => r.nama !== null).filter((r) => {
    const ukur = berangka.filter((k) => typeof k.target === "number" && nilai.get(k.id)!.has(r.kunci));
    const bawah = ukur.filter((k) => nilai.get(k.id)!.get(r.kunci)! < (k.target as number));
    return ukur.length >= 2 && bawah.length * 2 > ukur.length;
  }).map((r) => r.nama as string);
  // Reporting Quality Gate (9 Nov): the lead sentence may say «no topic is below target» only where it could have found
  // one: at least two classes with the figure AND a target this reader can read. A Dekan reads no class's target
  // (assessment_assignments is the authors' and assigners' read), and was told «Tidak ada topik yang di bawah target»
  // over cells that were below it.
  const bertarget = berangka.filter((k) => typeof k.target === "number").length;
  const adaBanyakTes = rows.some((r) => [...r.sel.values()].some((x) => x.jenis === "banyak_tes"));
  return { kolom: ada, rows, baris, pernyataan, nilai, pola, berangka: berangka.length, bertarget, adaBanyakTes };
}

/** One cell's content, the same in the table and in the stacked phone layout. */
function IsiSel({ r, k, locale, s }: { r: BarisKisi; k: KolomKisi; locale: Locale; s: (k: string) => string }) {
  const sel = r.sel.get(k.id);
  if (!sel || sel.jenis === "kosong") return <>—</>;
  // AR-D2: more than one test behind the cell, at or above the minimum: words only, no figure, no label, no dash
  if (sel.jenis === "banyak_tes") return <span data-kisi-banyak-tes=""><span aria-hidden="true">{s("kisi.tes.banyak")}</span><span className="pin-sr">{s("kisi.tes.banyak_sr")}</span></span>;
  // a withholding word this page does not know: never a figure
  if (sel.jenis === "ditahan") return <span data-kisi-ditahan="">—</span>;
  const tg = typeof k.target === "number" ? k.target : null;
  const bawah = tg !== null && sel.nilai < tg;
  const label = sel.label ? isi(s("kisi.tes.label"), { huruf: sel.label.huruf, n: sel.label.versi ?? "—" }) : null;
  const selesai = kalimatSelesai(sel.dari, sel.sampai, locale, (x) => s(x));
  const keterangan = [label, selesai].filter(Boolean).join(" · ");
  return (
    <span className="pin-lk-sel" data-bawah={bawah ? "" : undefined}>
      <b>{persenJujur(sel.nilai, locale, [tg])}</b>
      <span className="pin-lk-mini" aria-hidden="true">
        <i style={{ width: `${Math.max(0, Math.min(1, sel.nilai)) * 100}%` }} />
        {tg !== null ? <u style={{ left: `${tg * 100}%` }} /> : null}
      </span>
      {bawah ? <span className="pin-sr">{` ${s("mengajar.murid1.di_bawah_target")}`}</span> : null}
      {keterangan ? <small data-kisi-keterangan="" data-kisi-huruf={sel.label?.huruf}>{keterangan}</small> : null}
    </span>
  );
}

/** A row's name: its topic, or, for a topic that cannot be named, the words and their basis (never its code). */
function NamaBaris({ r, s }: { r: BarisKisi; s: (k: string) => string }) {
  if (r.nama === null) return <>{s("kisi.topik.belum_ditentukan")}<span className="pin-lk-pernyataan" data-kisi-tak-tentu="">{s("kisi.topik.belum_ditentukan_dasar")}</span></>;
  return <>{r.nama}{r.pernyataan ? <span className="pin-lk-pernyataan">{r.pernyataan}</span> : null}</>;
}

export default function KisiTopik({ kolom, locale, huruf = "A" }: { kolom: readonly KolomKisi[]; locale: Locale; huruf?: string }) {
  const s = (k: string) => t(k as HleEvent, "staff", { locale });
  const { kolom: ada, rows, nilai, pola, berangka, bertarget, adaBanyakTes } = susunKisi(kolom);
  // N4 (Daisy): the meaning line and the key say only what is drawn: every class's target, some classes', or none
  const targetSemua = bertarget > 0 && bertarget === berangka;
  const artiKunci = bertarget === 0 ? "laporan.kisi.arti_tanpa_target" : targetSemua ? "laporan.kisi.arti" : "laporan.kisi.arti_sebagian";
  const kunciKunci = bertarget === 0 ? "laporan.kisi.tanpa_target" : targetSemua ? "laporan.kisi.kunci" : "laporan.kisi.kunci_sebagian";
  if (ada.length === 0) return null;
  // AR-D3: a class whose Kenaikan stands on more than one test says «Lebih dari satu tes» in its cell, and the row says why once
  const banyakKenaikan = (k: (typeof ada)[number]) => k.kenaikan?.withheld?.reason === "definitions";
  const adaBanyakKenaikan = ada.some(banyakKenaikan);
  const adaKenaikan = ada.some((k) => k.kenaikan?.status === "ok" || banyakKenaikan(k));
  const selKenaikan = (k: (typeof ada)[number]) => banyakKenaikan(k)
    ? <span data-kisi-banyak-tes=""><span aria-hidden="true">{s("kisi.tes.banyak")}</span><span className="pin-sr">{s("kisi.tes.banyak_sr")}</span></span>
    : k.kenaikan?.status === "ok" && Number.isFinite(Number(k.kenaikan.value))
      ? <b>{nilaiMetrik("class.net_gain", Number(k.kenaikan.value), locale)}</b> : "—";
  return (
    // #15: more classes than an A4 portrait page holds legibly print on a landscape page
    <section className="pin-lk pin-lk-kisi" aria-labelledby="pin-kisi" data-lk="kisi" data-kisi-lebar={ada.length > 6 ? "" : undefined}>
      <div className="pin-lk-bagian">
        <JudulBagian huruf={huruf} judul={s("metrik.topik.label")} id="pin-kisi" locale={locale} />
        <div className="pin-lk-inti">
          {berangka > 0 && bertarget >= 2 ? (
            <p className="pin-lk-kalimat" data-lk-kalimat="">
              {pola.length > 2
                ? isi(s("laporan.kisi.pola_banyak"), { n: format.number(pola.length, locale) })
                : pola.length > 0 ? isi(s("laporan.kisi.pola"), { daftar: daftarKata(pola, locale) }) : s("laporan.kisi.tanpa_pola")}
            </p>
          ) : null}
          <p className="pin-lk-arti" data-kisi-arti={artiKunci}>{s(artiKunci)}</p>
          {/* a narrow screen scrolls the grid sideways: the region takes keyboard focus so it can be scrolled without a mouse (axe scrollable-region-focusable) */}
          <div className="pin-lk-kisi-wadah" role="region" tabIndex={0} aria-labelledby="pin-kisi">
            <table className="pin-lk-tabel pin-lk-kisi-tabel">
              <thead>
                <tr>
                  <th scope="col" className="pin-lk-kol-nama">{s("laporan.komposisi.kolom_topik")}</th>
                  {ada.map((k) => {
                    const punya = nilai.has(k.id);
                    const pop = k.populasi;
                    return (
                      <th key={k.id} scope="col" data-kisi-kelas={k.id}>
                        {k.nama}
                        {punya && typeof pop?.assessed === "number" && typeof pop?.placed === "number"
                          ? <small data-kisi-dasar="">{isi(s("laporan.kisi.dasar"), { n: format.number(pop.assessed, locale), m: format.number(pop.placed, locale) })}</small> : null}
                        {punya && typeof k.target === "number"
                          ? <small>{isi(s("laporan.komposisi.target"), { p: format.percent(k.target, locale) })}</small> : null}
                        {/* KESETIAAN #13: a class without enough evidence says so once, here; its cells are «—» */}
                        {/* S2b (Pete, row 4): a leader's class view carries no count: the phrase alone, the same for nobody sat and too few */}
                        {!punya ? <small data-kisi-belum="">{s("laporan.belum_dapat_disimpulkan")}</small> : null}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => [
                  <tr key={r.kunci} data-kisi-tak-tentu={r.hanyaKelas ? "" : undefined}>
                    <th scope="row"><NamaBaris r={r} s={s} /></th>
                    {ada.map((k) => {
                      // an unidentified topic is drawn in its own class's column only: nothing at all elsewhere
                      if (r.hanyaKelas && r.hanyaKelas !== k.id) return <td key={k.id} data-kisi-bukan-kelas="" />;
                      const sel = r.sel.get(k.id);
                      return <td key={k.id} className={!sel || sel.jenis === "kosong" ? "pin-lk-sel-kosong" : undefined}><IsiSel r={r} k={k} locale={locale} s={s} /></td>;
                    })}
                  </tr>,
                  // AR-D2: once, directly after a row whose figures differ in test or version, in reading order
                  r.catatan ? <tr key={`${r.kunci}-catatan`} data-kisi-catatan=""><td colSpan={ada.length + 1} className="pin-lk-arti">{s("kisi.tes.catatan")}</td></tr> : null,
                ])}
              </tbody>
              {adaKenaikan ? (
                <tfoot>
                  <tr data-kisi-kenaikan="">
                    <th scope="row">{s("metrik.kenaikan.label")}</th>
                    {ada.map((k) => (
                      <td key={k.id} className={k.kenaikan?.status === "ok" || banyakKenaikan(k) ? undefined : "pin-lk-sel-kosong"}>
                        {selKenaikan(k)}
                      </td>
                    ))}
                  </tr>
                  {adaBanyakKenaikan ? <tr data-kisi-kenaikan-catatan=""><td colSpan={ada.length + 1} className="pin-lk-arti">{s("kisi.kenaikan.banyak_alasan")}</td></tr> : null}
                </tfoot>
              ) : null}
            </table>
          </div>
          {/* A3 (owner, 9 Nov): at phone width the grid is STACKED, one topic at a time with each class's figure under it;
              the same cells, the same marks, read down instead of across. Only one of the two is ever displayed (CSS), so a
              screen reader meets the figures once. */}
          <div className="pin-lk-kisi-tumpuk" data-kisi-tumpuk="">
            <dl className="pin-lk-kisi-kelas">
              {ada.map((k) => {
                const punya = nilai.has(k.id);
                const pop = k.populasi;
                return (
                  <div key={k.id}>
                    <dt>{k.nama}</dt>
                    <dd>
                      {[
                        punya && typeof pop?.assessed === "number" && typeof pop?.placed === "number"
                          ? isi(s("laporan.kisi.dasar"), { n: format.number(pop.assessed, locale), m: format.number(pop.placed, locale) }) : null,
                        punya && typeof k.target === "number" ? isi(s("laporan.komposisi.target"), { p: format.percent(k.target, locale) }) : null,
                        !punya ? s("laporan.belum_dapat_disimpulkan") : null,
                      ].filter(Boolean).join(" · ")}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <ul className="pin-lk-kisi-topik">
              {rows.map((r) => (
                <li key={r.kunci} data-kisi-tak-tentu={r.hanyaKelas ? "" : undefined}>
                  <p className="pin-lk-kisi-nama"><NamaBaris r={r} s={s} /></p>
                  <dl>
                    {ada.filter((k) => !r.hanyaKelas || r.hanyaKelas === k.id).map((k) => {
                      const sel = r.sel.get(k.id);
                      return (
                        <div key={k.id}>
                          <dt>{k.nama}</dt>
                          <dd className={!sel || sel.jenis === "kosong" ? "pin-lk-sel-kosong" : undefined}><IsiSel r={r} k={k} locale={locale} s={s} /></dd>
                        </div>
                      );
                    })}
                  </dl>
                  {r.catatan ? <p className="pin-lk-arti" data-kisi-catatan="">{s("kisi.tes.catatan")}</p> : null}
                </li>
              ))}
              {adaKenaikan ? (
                <li data-kisi-kenaikan="">
                  <p className="pin-lk-kisi-nama">{s("metrik.kenaikan.label")}</p>
                  <dl>
                    {ada.map((k) => (
                      <div key={k.id}>
                        <dt>{k.nama}</dt>
                        <dd className={k.kenaikan?.status === "ok" || banyakKenaikan(k) ? undefined : "pin-lk-sel-kosong"}>
                          {selKenaikan(k)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {adaBanyakKenaikan ? <p className="pin-lk-arti" data-kisi-kenaikan-catatan="">{s("kisi.kenaikan.banyak_alasan")}</p> : null}
                </li>
              ) : null}
            </ul>
          </div>
          {/* AR-D2 (Daisy 1b): once under the grid, only when a «Lebih dari satu tes» cell is drawn */}
          {adaBanyakTes ? <p className="pin-lk-arti" data-kisi-banyak-alasan="">{s("kisi.tes.banyak_alasan")}</p> : null}
          {/* F3 (Daisy, 9 Nov): the key explains the target line and amber only where a target is drawn */}
          <p className="pin-lk-arti" data-kisi-kunci={kunciKunci}>{s(kunciKunci)}</p>
        </div>
      </div>
    </section>
  );
}
