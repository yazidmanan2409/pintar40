import { format, t, type HleEvent, type Locale } from "@/lib/hle";
import { nilaiIsi, nilaiMetrik, urutkanPita } from "@/lib/nilai-metrik";
import type { Envelope } from "./types";
import { sambungFrasa } from "./BelumDapat";
import PopulasiKelas from "./PopulasiKelas";
import { angkaBoleh, banyakTes } from "@/lib/kisi-sel";
import { isi } from "@/lib/isi";

/**
 * W9 (J7.3, J7.4) — A FIGURE AS A READER READS IT, ROWS INCLUDED.
 *
 * The report pages printed a figure's raw value (`0.75`), a distribution's raw
 * counts beside raw keys, a cohort row with nothing in it (its rows carry a
 * node id and no label) and a competency row with its name and no score. This
 * draws each kind by what it is: one figure through `nilaiMetrik`; a
 * distribution's rows through `nilaiIsi` (a readiness tier by its own label);
 * a cohort row by the place's visible name with its mean mastery and learners;
 * a competency row with its mean score and learners; a misconception row with
 * its remediation, as before. Nothing here computes: every value is the
 * evaluator's.
 */
type Baris = Record<string, unknown>;

export default function NilaiLaporan({ entry, locale, tempat = {}, persona = "educator" }: {
  entry: Envelope;
  locale: Locale;
  /** H24 (Daisy C1 part B §8): the reader's words — a teacher's in Mengajar, staff words on every staff page. */
  persona?: "educator" | "staff";
  /** The visible name of each place a row names (cohort rows), by id. */
  tempat?: Readonly<Record<string, string>>;
}) {
  const s = (k: string) => t(k as HleEvent, persona, { locale });
  const v = entry.value;
  const murid = s("mengajar.bukti.murid");
  const persen = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? format.percent(x, locale) : "—");
  const jumlah = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? `${format.number(x, locale)} ${murid}` : null);

  if (Array.isArray(v)) {
    return (
      <ul className="pin-lap-baris">
        {(v as Baris[]).map((row, i) => {
          // S2b (spec rows 2 and 3; Pete, Daisy, Sharon): a leader reads a withheld row as its name and one neutral phrase, with NO count of learners
          // and no bar (a figure that is not shown must not be inferable from how many sat it); the educator's own class report keeps its progress line
          const tertahanTujuan = typeof row.competency === "string" && angkaBoleh(row) === null && !banyakTes(row);
          const tertahanAngkatan = (typeof row.cohort_node_id === "string" || (row as { recorded?: boolean }).recorded === false)
            && (typeof row.mean_mastery !== "number" || row.withheld != null);
          const nama = typeof row.cohort_node_id === "string" ? tempat[row.cohort_node_id] ?? "—" : typeof row.competency === "string" ? row.competency : s("laporan.sekolah.angkatan_tak_tercatat");
          if (persona === "staff" && (tertahanTujuan || tertahanAngkatan)) {
            return (
              <li key={i} data-baris-tujuan="" data-belum-dapat="">
                <span>{sambungFrasa(nama, s("laporan.belum_dapat_disimpulkan"))}</span>
              </li>
            );
          }
          // D5: a row of sittings that recorded no Angkatan is named so; D6: a withheld mean reads «—», never 0
          if (typeof row.cohort_node_id === "string" || (row as { recorded?: boolean }).recorded === false) {
            return (
              <li key={i} data-baris-tujuan="">
                <span>{nama}</span>
                <span className="pin-num">{[persen(row.mean_mastery), jumlah(row.learners)].filter(Boolean).join(" · ")}</span>
              </li>
            );
          }
          if (typeof row.competency === "string") {
            // AR-D2: a figure only where nothing is withheld; more than one test behind it reads as such, never «—»
            // (the word for «not enough data»); any other withholding word draws no figure
            return (
              <li key={i} data-banyak-tes={banyakTes(row) ? "" : undefined} data-baris-tujuan="">
                <span>{row.competency}</span>
                <span className="pin-num">{banyakTes(row)
                  ? s("kisi.tes.banyak")
                  : [persen(angkaBoleh(row)), jumlah(row.learners)].filter(Boolean).join(" · ")}</span>
              </li>
            );
          }
          return (
            <li key={i}>
              <span>{String(row.label ?? row.code ?? "")}</span>
              {row.remediation ? <span className="pin-meta">{String(row.remediation)}</span> : null}
            </li>
          );
        })}
      </ul>
    );
  }

  if (v !== null && typeof v === "object") {
    // D-095: PINTAR's fixed performance bands in band order, with the line that says what they are not
    const baris = urutkanPita(Object.entries(v as Record<string, unknown>));
    const pita = baris.some(([k]) => k.startsWith("kesiapan."));
    return (
      <>
      {/* CR-81 (GQ1, 11-validation.md §4): the bands' heading names the population they are drawn over */}
      {pita && entry.population ? (
        <p className="pin-ml">{isi(s("kesiapan.pita.judul"), { n: format.number(Number(entry.population.assessed) || 0, locale) })}</p>
      ) : null}
      <dl className="pin-lap-isi">
        {baris.map(([k, n]) => (
          <div key={k}>
            {/* H24 (Daisy C1 part B §8): every label is words; a key the copy table lacks reads as its dash, never as itself */}
            <dt>{s(k)}</dt>
            <dd className="pin-num">{nilaiIsi(entry.metric_id, n, locale)}</dd>
          </div>
        ))}
      </dl>
      {pita ? <p className="pin-meta">{s("kesiapan.catatan")}</p> : null}
      {/* CR-81 (D-123(3)): the class's population, apart from the bands */}
      {/* S2b (Z-UX's S2B-Q2): a leader is told no class count of any kind, so the population line is the educator's own */}
      {persona !== "staff" ? <PopulasiKelas populasi={entry.population} locale={locale} /> : null}
      </>
    );
  }

  return <p className="pin-lap-satu pin-num">{nilaiMetrik(entry.metric_id, v, locale)}</p>;
}
