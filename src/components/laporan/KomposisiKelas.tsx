import { format, t, type HleEvent, type Locale, type Persona } from "@/lib/hle";
import { nilaiMetrik, urutkanPita } from "@/lib/nilai-metrik";
import type { JenisAnggota } from "@/lib/mengajar";
import { kalimatJumlah, labelMetrik, PopulasiKelas, type Envelope } from "@/components/bukti";
import { kunciMuncul } from "@/components/bukti/muncul";
import NilaiLaporan from "@/components/bukti/NilaiLaporan";
import { daftarKata, JudulBagian, tanpaTitik } from "@/components/laporan/tata";
import { angkaBoleh, banyakTes } from "@/lib/kisi-sel";
import { isi } from "@/lib/isi";
import { pesertaKelas } from "@/lib/peserta-kelas";

/**
 * CONTOH LAPORAN 2-guru / 2b (Daisy, «DESIGN DIRECTION APPROVED», 7 Nov): THE CLASS REPORT AS ONE COMPOSITION.
 *
 * One sentence first, then the picture that shows it, then each figure in its lettered section (G-02):
 *   A «Penguasaan per topik»: the rows on one 0–100% scale with the class's target line; a row below the target is
 *     amber and says «di bawah target» in words (G-03). The lead sentence names the topics below the target, and the
 *     band and average lines sit under it.
 *   B «Sebaran hasil Uji Penguasaan»: the class's population line (CR-81: «belum mengerjakan» is a count, never a
 *     band), then one bar over the assessed, three steps of one teal, each named with its count.
 *   C «Kenaikan»: the figure, and the people it was computed from (MC-8: each learner's two tests of one chapter).
 *   D «Pemahaman keliru yang berulang»: each with its count and remedy.
 *   E «Murid yang perlu penguatan» (D-195(5)): the teacher's own class only.
 *   … every other figure the school's template carries, as before; then «Apa berikutnya».
 *
 * KESETIAAN (Daisy's fidelity check, 7 Nov): no advice line under a figure (the remedy lives in D and in «Apa
 * berikutnya» only); one heading grammar for every section, its letter read aloud; a list said as a sentence; when
 * every figure still waits for evidence, one lead says how far and the figures say it once each (2b).
 *
 * NOTHING HERE COMPUTES A FIGURE. Every value is the evaluator's envelope from `generate_report`, re-authorized for
 * THIS reader; the sentences only count and name what the envelopes hold (how many rows stop short of the target).
 * A figure not shown keeps its place with the existing sentences (P14, 2b): what it is, how far it is from appearing,
 * and what will make it appear. A metric the reader may not see carries no label (the refusal discloses nothing).
 */
type Baris = { objective_id?: string | null; code?: string; competency?: string; title?: string | null; mean_score?: number | null; learners?: number; needed?: number | null; withheld?: string | null };
/** V2 (owner, 9 Nov; Daisy): a topic by its short title where its lesson names exactly one objective (MC-9), else by the statement. */
/** F4 (Daisy, VI-4 / C1): the summary shows at most eight recurring misconceptions; «Lihat bukti» keeps every one. */
export const KELIRU_MAKS = 8;
export const namaTopik = (b: { title?: string | null; competency?: string }) => (b.title && b.title.trim() !== "" ? b.title : b.competency ?? "");
type Keliru = { code?: string; label?: string; remediation?: string | null; occurrences?: number };

const HURUF = "ABCDEFGHIJ";
const PITA: Record<string, "mantap" | "berkembang" | "penguatan"> = {
  "kesiapan.siap_sertifikasi": "mantap",
  "kesiapan.perlu_review": "berkembang",
  "kesiapan.butuh_pendampingan": "penguatan",
};

export const METRIK_KOMPOSISI = ["class.topic_mastery", "class.readiness_distribution", "class.net_gain", "class.misconceptions"] as const;

/** The class's envelopes by metric; an entry without an id is matched by its label key. */
export function pilahEntri(entries: readonly Envelope[]): { per: Map<string, Envelope>; lain: Envelope[] } {
  const LABEL: Record<string, string> = {
    "metrik.topik.label": "class.topic_mastery", "metrik.kesiapan.label": "class.readiness_distribution",
    "metrik.kenaikan.label": "class.net_gain", "metrik.miskonsepsi.label": "class.misconceptions",
    "metrik.pemahaman.label": "class.comprehension", "metrik.peserta.label": "class.participants",
  };
  const per = new Map<string, Envelope>();
  const lain: Envelope[] = [];
  for (const e of entries) {
    const id = e.metric_id ?? (e.label_key ? LABEL[e.label_key] : undefined);
    if (id && (METRIK_KOMPOSISI as readonly string[]).includes(id) && !per.has(id)) per.set(id, e);
    else { if (id === "class.comprehension" && !per.has(id)) per.set(id, e); lain.push(e); }
  }
  return { per, lain };
}

/** The topics below the target, in the evaluator's own order; none without a target. */
export function diBawahTarget(baris: readonly Baris[], target: number | null): Baris[] {
  if (target === null) return [];
  // AR-D2: only a figure the evaluator SHOWS (a number, nothing withheld) can be below a target
  return baris.filter((b) => { const v = angkaBoleh(b); return v !== null && v < target; });
}

/**
 * R4-02 (CONTOH LAPORAN, 7 Nov): A VALUE NEVER ROUNDS ACROSS A LINE THE READER JUDGES BY. 59,6% shown as «60%» sits in
 * «Perlu penguatan» while reading as its boundary; 74,8% shown as «75%» is below a 75% target while reading as on it.
 * Where whole-percent rounding would carry a value across PINTAR's band boundaries (60%, 80%) or the class's target,
 * the value shows one decimal; everywhere else, whole percents as before. No band or rule changes.
 */
export function persenJujur(x: number, locale: Locale, garis: ReadonlyArray<number | null> = []): string {
  const bulat = Math.round(x * 100) / 100;
  const lewat = [0.6, 0.8, ...garis].some((g) => g !== null && g !== undefined && (x < g) !== (bulat < g));
  return lewat
    ? new Intl.NumberFormat(locale === "en" ? "en-GB" : "id-ID", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x)
    : format.percent(x, locale);
}

/** KESETIAAN #7: the pair beside Kenaikan, one decimal each, so its difference reads as the gain it is (never 43% → 73% beside +31). */
export function persenSatu(x: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "id-ID", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x);
}

export default function KomposisiKelas({ entries, locale, persona, jenis, target, namaKelas, buktiHref, tempat = {}, penguatan = null, muridHref = null, titik = null, awalAkhir = null, perBab = null }: {
  /** Owner ruling O3 (9 Nov): class.chapter_mastery, the class's chapters kept apart; drawn where there are two or more. */
  perBab?: Envelope | null;
  entries: readonly Envelope[];
  locale: Locale;
  persona: Persona;
  jenis: JenisAnggota;
  /** The class's one sealed Uji Penguasaan mark (a fraction), or null when there is not exactly one. */
  target: number | null;
  namaKelas: string;
  /** «Lihat bukti», for a reader who teaches the class; null otherwise (the step is then said, not linked). */
  buktiHref: string | null;
  /** The visible name of each place a row names (cohort rows), by id. */
  tempat?: Readonly<Record<string, string>>;
  /** D-195(5): the class's learners in the lowest band, by name (the teacher's only); null draws no section E. */
  penguatan?: ReadonlyArray<{ id: string; nama: string; ulang: readonly string[] | null; benar?: number | null; total?: number | null; soalWajibTepat?: boolean | null }> | null;
  /** The teacher's view of one learner, as `${muridHref}/${id}`; null: names are not links. */
  muridHref?: string | null;
  /** KESETIAAN #6: the class's score line, one anonymous dot per assessed learner (the teacher's only); null draws none. */
  titik?: ReadonlyArray<{ mastery: number; pita: "mantap" | "berkembang" | "penguatan" }> | null;
  /** KESETIAAN #7: the before → after pair behind Kenaikan, or «TIDAK» when it cannot be compared yet; null draws none. */
  awalAkhir?: { awal: number; akhir: number; pasangan?: number } | "TIDAK" | "DILINDUNGI" | null;
}) {
  const s = (k: string, p: Persona = persona, l: Locale = locale) => t(k as HleEvent, p, { locale: l });
  const untuk = persona === "educator" || persona === "staff" ? persona : "staff";
  const persen = (x: number) => format.percent(x, locale);
  const { per: m, lain: sisa } = pilahEntri(entries);
  const topik = m.get("class.topic_mastery");
  const pita = m.get("class.readiness_distribution");
  const naik = m.get("class.net_gain");
  const keliru = m.get("class.misconceptions");
  const paham = m.get("class.comprehension");
  const kepala = (h: string, judul: string, id?: string) => <JudulBagian huruf={h} judul={judul} id={id} persona={untuk} locale={locale} />;
  // the comprehension figure is said in A's lead when it is shown; otherwise it keeps its own place below
  const dalamKalimat = paham?.status === "ok" && Number.isFinite(Number(paham.value))
    && topik?.status === "ok" && Array.isArray(topik.value) && topik.value.length > 0;
  // KESETIAAN #9: the participants are B's population line; no second «Peserta» tile repeats it
  const adaPopulasi = Boolean(pita?.population);
  // S2b (Z-UX's S2B-Q2, spec row 4): a leader's class view draws no class count of any kind, so the class's own Murid card (class.participants) is not drawn for a leader
  // (nobody, one learner and too few read alike); the educator of the class keeps it. The school's own total is a whole-school card, never this one.
  const kartuPeserta = (e: Envelope) => pesertaKelas(e);
  const lain = sisa.filter((e) => !(e === paham && dalamKalimat)
    && !(adaPopulasi && kartuPeserta(e)) && !(untuk === "staff" && kartuPeserta(e)));
  // …and the participants figure is that line: it keeps its labelled place there (the template's entries stay countable)
  const peserta = adaPopulasi ? sisa.find((e) => e.metric_id === "class.participants" || e.label_key === "metrik.peserta.label") : undefined;
  const entriPeserta = peserta && ["ok", "below_minimum", "deprecated"].includes(peserta.status) ? labelMetrik(peserta, untuk, locale) : undefined;
  let n = 0;
  const huruf = () => HURUF[n++] ?? "";

  // 2b (KESETIAAN #11): every figure still waits for evidence — one lead says how far; each figure says it once
  const komposisi = [topik, pita, naik, keliru].filter((e): e is Envelope => Boolean(e));
  const tertahan = (e: Envelope) => e.status === "below_minimum";
  // S2b (spec row 4, U05; Pete, Daisy, Sharon's build condition): a LEADER reading a class (the reader's relation to the class, decided by the page, never by
  // the dari=pimpinan parameter) is told one neutral phrase for every withheld figure, with no count of learners and no reason, so that «nobody sat»,
  // «one learner sat», «a moved learner» and «a small class» render byte-identically. The educator of the class keeps her progress line.
  const pemimpin = untuk === "staff";
  const tertahanOrang = (e: Envelope) => tertahan(e) && e.withheld?.reason !== "definitions" && e.withheld?.reason !== "not_applicable";
  const semuaTertahan = komposisi.length > 0 && komposisi.every(tertahan) && [...lain].every((e) => e.status !== "ok");
  const pop = pita?.population as { placed?: number; assessed?: number } | undefined;
  const perlu = komposisi.map((e) => e.needed).find((x): x is number => typeof x === "number");
  // the lead's «how far» line says what makes the figures appear (DAISY-07); without its counts each figure says it
  const leadJauh = typeof pop?.assessed === "number" && typeof pop?.placed === "number" && typeof perlu === "number";

  // the absence in a figure's place: what it is, how far, what makes it appear (P14; 2b) — one line when the lead says the rest
  // AR-D3: a figure withheld because a chapter stands on more than one test draws that one line and nothing else about it
  const frasa = s("laporan.belum_dapat_disimpulkan");
  const tiada = (e: Envelope) => pemimpin && tertahanOrang(e) ? (
    <p className="pin-lk-arti" data-lk-tiada="" data-belum-dapat="">{frasa}</p>
  ) : e.withheld?.reason === "definitions" ? (
    <p className="pin-lk-arti" data-lk-tiada="" data-banyak-tes="">{s("laporan.kelas.banyak_tes")}</p>
  ) : semuaTertahan ? (
    <p className="pin-lk-arti" data-lk-tiada="">{[s(e.statement_key ?? "laporan.metrik.tidak_dikenal"), kalimatJumlah(e, locale, untuk, jenis),
      leadJauh || !kunciMuncul(e) ? null : s(kunciMuncul(e)!, untuk, locale)].filter(Boolean).join(" ")}</p>
  ) : (
    <>
      <p className="pin-lk-arti">{s(e.statement_key ?? "laporan.metrik.tidak_dikenal")}</p>
      {kalimatJumlah(e, locale, untuk, jenis) ? <p className="pin-lk-arti">{kalimatJumlah(e, locale, untuk, jenis)}</p> : null}
      {kunciMuncul(e) ? <p className="pin-lk-arti">{s(kunciMuncul(e)!, untuk, locale)}</p> : null}
    </>
  );

  const baris: Baris[] = topik?.status === "ok" && Array.isArray(topik.value) ? (topik.value as Baris[]) : [];
  const bawah = diBawahTarget(baris, target);
  // V2: section E names what to study again by the topic's short title where the class's own topic row has one
  const judulPendek = new Map(baris.filter((b) => b.competency && b.title).map((b) => [b.competency as string, b.title as string]));
  const sebaran = pita?.status === "ok" && pita.value && typeof pita.value === "object"
    ? urutkanPita(Object.entries(pita.value as Record<string, number>)).filter(([k]) => PITA[k]) : [];
  const dinilai = sebaran.reduce((a, [, c]) => a + Number(c), 0);
  type Bab = { plp_release_id?: string; chapter?: string; learners?: number; needed?: number; mean_mastery?: number | string | null; withheld?: string };
  const babBab: Bab[] = perBab?.status === "ok" && Array.isArray(perBab.value) ? (perBab.value as Bab[]) : [];
  const hitung = (p: string) => Number(sebaran.find(([k]) => PITA[k] === p)?.[1] ?? 0);

  // the lead sentence: counted from the rows, with no cause and no advice
  let kalimat: string | null = null;
  // D13 (owner, 9 Nov): the denominator is the topics that have a figure; a topic whose figure is withheld or not yet
  // available is counted apart and named as such, and never folded into «below target» or «reached the target».
  // AR-D2: a topic withheld for more than one test has no figure either; it is counted with the withheld ones, whose
  // tail («… belum dapat ditampilkan, jadi belum diketahui apakah sudah mencapai target») stays true of it (Daisy)
  const berangka = baris.filter((b) => angkaBoleh(b) !== null);
  const topikTertahan = baris.length - berangka.length;
  const sebagian = topikTertahan > 0 ? "_sebagian" : "";
  const ekor = topikTertahan > 0
    ? " " + isi(s(topikTertahan === 1 ? "laporan.komposisi.topik_tertahan.satu" : "laporan.komposisi.topik_tertahan.banyak"), {
      k: format.number(topikTertahan, locale),
    })
    : "";
  if (baris.length > 0 && berangka.length === 0) {
    kalimat = isi(s("laporan.komposisi.topik_tertahan_semua"), { k: format.number(topikTertahan, locale) });
  } else if (baris.length > 0) {
    if (target !== null && bawah.length > 0) {
      kalimat = isi(s(`laporan.komposisi.topik_di_bawah${sebagian}`), {
        n: format.number(bawah.length, locale),
        m: format.number(berangka.length, locale),
        daftar: daftarKata(bawah.map((b) => namaTopik(b)), locale),
      });
      // V2: above two, the count, the lowest and where the rest are (the list below), not a paragraph of objectives
      if (bawah.length > 2) {
        const rendah = [...bawah].sort((a, b) => Number(a.mean_score) - Number(b.mean_score))[0];
        kalimat = isi(s(`laporan.komposisi.topik_di_bawah_banyak${sebagian}`), {
          n: format.number(bawah.length, locale),
          m: format.number(berangka.length, locale),
          nama: tanpaTitik(namaTopik(rendah)),
          p: persenJujur(Number(rendah.mean_score), locale, [target]),
        });
      }
    } else if (target !== null) {
      kalimat = isi(s(`laporan.komposisi.topik_semua${sebagian}`), { target: persen(target), m: format.number(berangka.length, locale) });
    } else {
      const rendah = [...berangka].sort((a, b) => Number(a.mean_score) - Number(b.mean_score))[0];
      if (rendah) kalimat = isi(s("laporan.komposisi.topik_terendah"), { nama: tanpaTitik(namaTopik(rendah)) });
    }
    if (kalimat) kalimat += ekor;
  }
  const sub: Array<{ teks: string; entri?: string }> = [];
  if (dinilai > 0) {
    sub.push({ teks: isi(s("laporan.komposisi.pita_ringkas"), {
      baik: format.number(hitung("mantap") + hitung("berkembang"), locale),
      n: format.number(dinilai, locale),
      kurang: format.number(hitung("penguatan"), locale),
      mantap: s("kesiapan.siap_sertifikasi"),
      berkembang: s("kesiapan.perlu_review"),
    }) });
  }
  if (dalamKalimat && paham) {
    sub.push({ teks: isi(s("laporan.komposisi.rata_rata"), {
      label: labelMetrik(paham, untuk, locale),
      nilai: persenJujur(Number(paham.value), locale, [target]),
    }), entri: labelMetrik(paham, untuk, locale) });
  }

  const hLead = semuaTertahan ? huruf() : "";
  const hTopik = topik ? huruf() : "";
  const hPita = pita ? huruf() : "";
  const hNaik = naik ? huruf() : "";
  const hKeliru = keliru ? huruf() : "";
  // E: only beside a band figure that is shown, so a name never appears where the class's bands do not
  const adaPenguatan = penguatan !== null && pita?.status === "ok" && dinilai > 0;
  const hPenguatan = adaPenguatan ? huruf() : "";
  const hLain = lain.length > 0 ? huruf() : "";
  const hBerikut = huruf();
  // KESETIAAN #6: the dots stack where learners share a score (2% steps), so every learner is one visible dot
  const tumpuk = (() => {
    const isiPerLangkah = new Map<number, number>();
    return [...(titik ?? [])].sort((a, b) => a.mastery - b.mastery).map((d) => {
      // 4% steps: wide enough that a phone keeps every dot apart; each dot is drawn at its step's centre
      const langkah = Math.round(Math.max(0, Math.min(1, d.mastery)) * 25);
      const ke = isiPerLangkah.get(langkah) ?? 0;
      isiPerLangkah.set(langkah, ke + 1);
      return { ...d, ke, x: langkah / 25 };
    });
  })();
  const tinggiTumpuk = tumpuk.reduce((m, d) => Math.max(m, d.ke + 1), 0);
  // V1 (owner, 9 Nov; Daisy): the target is named once, in the key under the figure, never on the scale, so every tick
  // (60% is the band boundary readers judge by) stays readable at any target and any width
  const centang = [0, 0.2, 0.4, 0.6, 0.8, 1];

  // the readiness population («N sudah mengerjakan») is the withheld figure's own count: a leader is not told it while the figure is withheld
  const adaTertahan = pemimpin && (komposisi.some(tertahanOrang)
    || baris.some((b) => angkaBoleh(b) === null && !banyakTes(b)) || babBab.some((b) => b.withheld !== "definitions" && b.mean_mastery == null));

  return (
    <div className="pin-lk">
      {adaTertahan ? <p className="pin-meta" data-blok-kalimat="">{s("laporan.belum_dapat_disimpulkan.blok")}</p> : null}
      {semuaTertahan ? (
        <section className="pin-lk-bagian" data-lk="tertahan" aria-labelledby="lk-tertahan">
          {kepala(hLead, s("laporan.komposisi.tertahan_judul"), "lk-tertahan")}
          <div className="pin-lk-inti">
            <p className="pin-lk-kalimat" data-lk-kalimat="">{isi(s("laporan.komposisi.tertahan"), { kelas: namaKelas })}</p>
            {!pemimpin && leadJauh && typeof perlu === "number" ? (
              <p className="pin-lk-kalimat-sub">{isi(s("laporan.komposisi.tertahan_sub"), {
                n: format.number(Number(pop?.assessed), locale),
                m: format.number(Number(pop?.placed), locale),
                perlu: format.number(perlu, locale),
              })}</p>
            ) : null}
            {pita && !(pemimpin && tertahan(pita)) ? <PopulasiKelas populasi={pita.population} locale={locale} entri={entriPeserta} /> : null}
          </div>
        </section>
      ) : null}

      {topik ? (
        <section className="pin-lk-bagian" aria-labelledby="lk-a" data-lk="topik" data-lk-entri={labelMetrik(topik, untuk, locale)}>
          {kepala(hTopik, labelMetrik(topik, untuk, locale), "lk-a")}
          {topik.status === "ok" && baris.length > 0 ? (
            <div className="pin-lk-inti">
              {kalimat ? <p className="pin-lk-kalimat" data-lk-kalimat="">{kalimat}</p> : null}
              {sub.length > 0 ? (
                <p className="pin-lk-kalimat-sub">
                  {sub.map((x, i) => <span key={i} data-lk-entri={x.entri}>{i > 0 ? " " : ""}{x.teks}</span>)}
                </p>
              ) : null}
              <div className="pin-lk-gambar">
                <div className="pin-lk-skala" aria-hidden="true">
                  <span />
                  <div className="pin-lk-skala-garis">
                    {centang.map((x) => (
                      <span key={x} style={{ left: `${x * 100}%` }} data-antara={x > 0 && x < 1 ? "" : undefined}>{persen(x)}</span>
                    ))}
                  </div>
                  <span />
                </div>
                <ul className="pin-lk-baris">
                  {baris.map((b, i) => {
                    // AR-D2 (Daisy, ARD2-KATA): more than one test stands behind the topic: its own sentence, never
                    // «{n} dari {m} yang diperlukan» (it is not short of learners) and never the dash
                    if (banyakTes(b)) {
                      return (
                        <li key={b.objective_id ?? b.code ?? i} data-tertahan="" data-banyak-tes="">
                          <span className="pin-lk-nama">{namaTopik(b)}{b.title ? <small className="pin-lk-pernyataan">{b.competency}</small> : null}</span>
                          <span className="pin-lk-nilai">{s("laporan.bab.beberapa_tes")}</span>
                        </li>
                      );
                    }
                    // a withholding word this page does not know: no figure and no minimum sentence
                    if (angkaBoleh(b) === null && b.withheld != null) {
                      return (
                        <li key={b.objective_id ?? b.code ?? i} data-tertahan="" data-ditahan="">
                          <span className="pin-lk-nama">{namaTopik(b)}{b.title ? <small className="pin-lk-pernyataan">{b.competency}</small> : null}</span>
                          <span className="pin-lk-nilai">{pemimpin ? frasa : "—"}</span>
                        </li>
                      );
                    }
                    // D6: a topic whose own learners are under the minimum has no mean: said, never drawn as 0
                    if (typeof b.mean_score !== "number") {
                      return (
                        <li key={b.objective_id ?? b.code ?? i} data-tertahan="">
                          <span className="pin-lk-nama">{namaTopik(b)}{b.title ? <small className="pin-lk-pernyataan">{b.competency}</small> : null}</span>
                          <span className="pin-lk-nilai">{pemimpin ? frasa : isi(s("laporan.bab.belum"), {
                            n: format.number(Number(b.learners ?? 0), locale),
                            m: format.number(Number(b.needed ?? 0), locale),
                          })}</span>
                        </li>
                      );
                    }
                    const v = Number(b.mean_score);
                    const kurang = target !== null && v < target;
                    return (
                      <li key={b.objective_id ?? b.code ?? i} data-bawah={kurang ? "" : undefined}>
                        <span className="pin-lk-nama">{namaTopik(b)}{b.title ? <small className="pin-lk-pernyataan">{b.competency}</small> : null}</span>
                        <span className="pin-lk-jalur" aria-hidden="true">
                          <span className="pin-lk-isi" style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%` }} />
                          {target !== null ? <span className="pin-lk-target" style={{ left: `${target * 100}%` }} /> : null}
                        </span>
                        <span className="pin-lk-nilai">
                          {Number.isFinite(v) ? persenJujur(v, locale, [target]) : "—"}
                          {/* «explain once» (owner, 7 Nov; Daisy's a2291edf): the words are read, not drawn; the legend says it once */}
                          {kurang ? <span className="pin-sr">{` ${s("mengajar.murid1.di_bawah_target")}`}</span> : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              {target !== null ? <p className="pin-lk-arti">{isi(s("laporan.komposisi.target_arti"), { p: persen(target) })}</p> : null}
              {target !== null && baris.some((b) => { const v = angkaBoleh(b); return v !== null && v < target; })
                ? <p className="pin-lk-arti" data-lk-ket-bawah="">{s("laporan.komposisi.bawah_ket")}</p> : null}
            </div>
          ) : topik.status === "ok" ? null : tiada(topik)}
        </section>
      ) : null}

      {pita ? (
        <section className="pin-lk-bagian" data-lk="pita" data-lk-entri={labelMetrik(pita, untuk, locale)}>
          {kepala(hPita, labelMetrik(pita, untuk, locale))}
          {pita.meaning_key && !semuaTertahan ? <p className="pin-lk-arti">{s(pita.meaning_key)}</p> : null}
          {semuaTertahan || (pemimpin && tertahan(pita)) ? null : <PopulasiKelas populasi={pita.population} locale={locale} entri={entriPeserta} />}
          {pita.status === "ok" && dinilai > 0 ? (
            <div className="pin-lk-pita">
              <p className="pin-lk-arti">{isi(s("kesiapan.pita.judul"), { n: format.number(dinilai, locale) })}</p>
              <div className="pin-lk-pita-batang" aria-hidden="true">
                {(["mantap", "berkembang", "penguatan"] as const).map((p) => hitung(p) > 0 ? (
                  <span key={p} data-pita={p} style={{ flex: hitung(p) }}>{format.number(hitung(p), locale)}</span>
                ) : null)}
              </div>
              <ul className="pin-lk-pita-ket">
                {sebaran.map(([k, c]) => (
                  <li key={k}><i data-pita={PITA[k]} aria-hidden="true" />{s(k)} <strong>{format.tunggal(isi(s("laporan.komposisi.pita_ket"), { n: format.number(Number(c), locale), p: persen(Number(c) / dinilai) }), locale)}</strong></li>
                ))}
              </ul>
              {tumpuk.length > 0 ? (
                <div className="pin-lk-gambar" data-lk-titik="">
                  <div className="pin-lk-strip" aria-hidden="true" style={{ height: `calc(var(--lk-titik) * ${tinggiTumpuk} + var(--space-2))` }}>
                    {[0.6, 0.8].map((z) => <span key={z} className="pin-lk-zona" style={{ left: `${z * 100}%` }} />)}
                    {target !== null ? <span className="pin-lk-target" style={{ left: `${target * 100}%` }} /> : null}
                    {tumpuk.map((d, i) => (
                      <i key={i} data-pita={d.pita} style={{ left: `${d.x * 100}%`, bottom: `calc(var(--lk-titik) * ${d.ke})` }} />
                    ))}
                  </div>
                  <div className="pin-lk-skala-garis pin-lk-strip-skala" aria-hidden="true">
                    {[0, 0.2, 0.4, 0.6, 0.8, 1].map((x) => <span key={x} style={{ left: `${x * 100}%` }} data-antara={x > 0 && x < 1 ? "" : undefined}>{persen(x)}</span>)}
                  </div>
                  <p className="pin-lk-arti">{isi(s("laporan.komposisi.titik_arti"), { n: format.number(tumpuk.length, locale) })}</p>
                </div>
              ) : null}
              <p className="pin-lk-arti">{s("kesiapan.catatan")}</p>
            </div>
          ) : pita.status === "ok" ? null : tiada(pita)}
          {babBab.length >= 2 ? (
            // O3: the bands read each learner's LATEST Uji Penguasaan, whichever chapter it was; said, and each chapter shown
            <div className="pin-lk-bab" data-lk-bab="">
              <p className="pin-lk-arti">{s("laporan.bab.dasar")}</p>
              <ul className="pin-lk-baris">
                {babBab.map((b) => {
                  const v = typeof b.mean_mastery === "number" ? b.mean_mastery : b.mean_mastery == null ? null : Number(b.mean_mastery);
                  const bawah = v !== null && target !== null && v < target;
                  return (
                    <li key={b.plp_release_id ?? b.chapter} data-bawah={bawah ? "" : undefined}>
                      <span className="pin-lk-nama">{b.chapter}</span>
                      <span className="pin-lk-nilai">
                        {b.withheld === "definitions"
                          ? s("laporan.bab.banyak_tes")
                          : v === null
                          ? pemimpin ? frasa : isi(s("laporan.bab.belum"), {
                            n: format.number(Number(b.learners ?? 0), locale),
                            m: format.number(Number(b.needed ?? 0), locale),
                          })
                          // A6 (owner, 9 Nov): «below target» belongs to the figure, so a screen reader hears it beside the
                          // percentage, never after the learners («6 murid di bawah target» reads as six learners below it)
                          : <>{persen(v)}{bawah ? <span className="pin-sr"> ({s("mengajar.murid1.di_bawah_target")})</span> : null} · {format.tunggal(isi(s("laporan.bab.murid"), { n: format.number(Number(b.learners ?? 0), locale) }), locale)}</>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {naik ? (
        <section className="pin-lk-bagian" data-lk="kenaikan" data-lk-entri={labelMetrik(naik, untuk, locale)}>
          {kepala(hNaik, labelMetrik(naik, untuk, locale))}
          {naik.meaning_key && !semuaTertahan ? <p className="pin-lk-arti">{s(naik.meaning_key)}</p> : null}
          {naik.status === "ok" && Number.isFinite(Number(naik.value)) ? (
            <div className="pin-lk-angka-baris">
              <div className="pin-lk-angka">
                <p className="pin-lk-angka-nilai">{nilaiMetrik("class.net_gain", Number(naik.value), locale)}</p>
                {typeof naik.sample === "number" ? (
                  <p>{typeof naik.pairs === "number"
                    ? isi(s("laporan.komposisi.kenaikan_dari_pasangan"), {
                      p: format.number(naik.pairs, locale),
                      n: format.number(naik.sample, locale),
                    })
                    : isi(s("laporan.komposisi.kenaikan_dari"), { n: format.number(naik.sample, locale) })}</p>
                ) : null}
              </div>
            </div>
          ) : naik.status === "ok" ? null : tiada(naik)}
          {/* KESETIAAN #7: the class's mean before and after, over Kenaikan's own pairs; never a figure that cannot be compared */}
          {naik.status === "ok" && awalAkhir === "TIDAK" ? (
            <p className="pin-lk-arti" data-lk-awal-akhir="tidak">{s("laporan.komposisi.awal_akhir_tidak")}</p>
          ) : null}
          {/* owner decision 7 (Sharon's finding 1): pairs exist, but their means would expose a small group beside the chapter rows */}
          {naik.status === "ok" && awalAkhir === "DILINDUNGI" ? (
            <p className="pin-lk-arti" data-lk-awal-akhir="dilindungi">{s("laporan.komposisi.awal_akhir_dilindungi")}</p>
          ) : null}
          {naik.status === "ok" && awalAkhir && awalAkhir !== "TIDAK" && awalAkhir !== "DILINDUNGI" ? (
            <div className="pin-lk-gambar" data-lk-awal-akhir="">
              <ul className="pin-lk-baris pin-lk-baris-pasangan">
                <li>
                  <span className="pin-lk-nama">{s("laporan.komposisi.awal_akhir_label")}</span>
                  <span className="pin-lk-jalur" aria-hidden="true">
                    <span className="pin-lk-sambung" style={{ left: `${Math.min(awalAkhir.awal, awalAkhir.akhir) * 100}%`, width: `${Math.abs(awalAkhir.akhir - awalAkhir.awal) * 100}%` }} />
                    {target !== null ? <span className="pin-lk-target" style={{ left: `${target * 100}%` }} /> : null}
                    <span className="pin-lk-titik" data-awal="" style={{ left: `${Math.max(0, Math.min(1, awalAkhir.awal)) * 100}%` }} />
                    <span className="pin-lk-titik" style={{ left: `${Math.max(0, Math.min(1, awalAkhir.akhir)) * 100}%` }} />
                  </span>
                  <span className="pin-lk-nilai">{persenSatu(awalAkhir.awal, locale)} → {persenSatu(awalAkhir.akhir, locale)}</span>
                </li>
              </ul>
              <p className="pin-lk-arti">{s("laporan.komposisi.awal_akhir_arti")}</p>
            </div>
          ) : null}
        </section>
      ) : null}

      {keliru ? (
        <section className="pin-lk-bagian" data-lk="keliru" data-lk-entri={labelMetrik(keliru, untuk, locale)}>
          {kepala(hKeliru, labelMetrik(keliru, untuk, locale))}
          {keliru.meaning_key && !semuaTertahan ? <p className="pin-lk-arti">{s(keliru.meaning_key)}</p> : null}
          {keliru.status === "ok" && Array.isArray(keliru.value) && keliru.value.length > 0 ? (
            <ul className="pin-lk-daftar">
              {(keliru.value as Keliru[]).slice(0, KELIRU_MAKS).map((k, i) => (
                <li key={k.code ?? i}>
                  <span>{k.label}</span>
                  <span className="pin-lk-nilai">{format.number(Number(k.occurrences ?? 0), locale)} {s("mengajar.bukti.kali")}</span>
                  {k.remediation ? <p className="pin-lk-saran">{isi(s("laporan.komposisi.saran"), { saran: k.remediation })}</p> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {keliru.status === "ok" && Array.isArray(keliru.value) && keliru.value.length > KELIRU_MAKS ? (
            <p className="pin-lk-arti" data-lk-keliru-lain="">
              {buktiHref
                ? <a className="pin-sendiri" href={buktiHref}>{isi(s("laporan.komposisi.keliru_lainnya"), { n: format.number(keliru.value.length - KELIRU_MAKS, locale) })}</a>
                : isi(s("laporan.komposisi.keliru_lainnya"), { n: format.number(keliru.value.length - KELIRU_MAKS, locale) })}
            </p>
          ) : keliru.status === "ok" ? (Array.isArray(keliru.value) && keliru.value.length === 0
            ? <p className="pin-lk-arti" data-lk-keliru-belum="">{s(keliru.withheld?.reason === "patterns" && typeof keliru.withheld.count === "number" && keliru.withheld.count > 0
                ? "laporan.komposisi.keliru_belum" : "laporan.komposisi.keliru_kosong")}</p> : null) : tiada(keliru)}
          {/* owner approval (9 Nov): a pattern seen in fewer learners than the class minimum is no class pattern; said, never counted */}
          {/* S2b (Bob's sweep): a leader is told no count of patterns and no «fewer than» minimum; the educator keeps her line */}
          {!pemimpin && keliru.status === "ok" && keliru.withheld?.reason === "patterns" && typeof keliru.withheld.count === "number" && typeof keliru.withheld.needed === "number" ? (
            <p className="pin-lk-arti" data-lk-keliru-tertahan="">{isi(s("laporan.komposisi.keliru_tertahan"), {
              n: format.number(keliru.withheld.count, locale),
              m: format.number(keliru.withheld.needed, locale),
            })}</p>
          ) : null}
        </section>
      ) : null}

      {adaPenguatan && penguatan ? (
        <section className="pin-lk-bagian" data-lk="penguatan" aria-labelledby="lk-penguatan">
          {kepala(hPenguatan, s("laporan.komposisi.penguatan_judul"), "lk-penguatan")}
          <p className="pin-lk-arti">{isi(s("laporan.komposisi.penguatan_arti"), { pita: s("kesiapan.butuh_pendampingan") })}</p>
          {penguatan.length === 0 ? (
            <p className="pin-lk-arti">{isi(s("laporan.komposisi.penguatan_nihil"), { pita: s("kesiapan.butuh_pendampingan") })}</p>
          ) : (
            <ul className="pin-lk-daftar" data-lk-penguatan="">
              {penguatan.map((o) => (
                <li key={o.id}>
                  <span>
                    {muridHref ? <a href={`${muridHref}/${o.id}`}>{o.nama}</a> : o.nama}
                    {/* Z N-15: unread is said, never drawn as nothing to study again */}
                    {o.ulang === null
                      ? <small>{s("mengajar.murid1.tujuan_gagal")}</small>
                      : o.ulang.length > 0
                      ? <small>{isi(s("laporan.komposisi.penguatan_ulang"), {
                        daftar: daftarKata(o.ulang.map((u) => judulPendek.get(u) ?? u), locale),
                      })}</small> : null}
                  </span>
                  <span className="pin-lk-nilai">
                    {typeof o.benar === "number" && typeof o.total === "number"
                      ? isi(s("laporan.komposisi.penguatan_soal"), { b: format.number(o.benar, locale), t: format.number(o.total, locale) }) : null}
                    {o.soalWajibTepat === false ? <small className="pin-lk-bawah">{s("laporan.komposisi.soal_wajib_belum")}</small> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {lain.length > 0 ? (
        <section className="pin-lk-bagian" data-lk="lain">
          {kepala(hLain, s("laporan.komposisi.lainnya"))}
          <div className="pin-lk-angka-baris">
            {lain.map((e, i) => (
              <div key={e.metric_id ?? e.ordinal ?? i} className="pin-lk-angka"
                data-lk-entri={e.status === "ok" || e.status === "below_minimum" || e.status === "deprecated" ? labelMetrik(e, untuk, locale) : ""}>
                {e.status === "ok" || e.status === "below_minimum" || e.status === "deprecated"
                  ? <h3>{labelMetrik(e, untuk, locale)}</h3> : null}
                {e.status === "ok" ? (
                  typeof e.value === "number" || (typeof e.value === "string" && e.value.trim() !== "" && Number.isFinite(Number(e.value)))
                    ? <p className="pin-lk-angka-nilai">{nilaiMetrik(e.metric_id, e.value, locale)}</p>
                    : <NilaiLaporan entry={e} locale={locale} tempat={tempat} persona={untuk} />
                ) : tiada(e)}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="pin-lk-bagian" data-lk="berikutnya">
        {kepala(hBerikut, s("laporan.komposisi.berikutnya"))}
        {/* O1 (owner, 9 Nov; Daisy): said once per report, never under each figure */}
        <p className="pin-lk-arti" data-lk-memutuskan="">{s("laporan.anda_memutuskan")}</p>
        <ul className="pin-lk-langkah">
          <li>
            {buktiHref
              ? <a className="pin-sendiri" href={buktiHref}>{isi(s("laporan.komposisi.berikutnya_bukti"), { kelas: namaKelas })}</a>
              : isi(s("laporan.komposisi.berikutnya_bukti"), { kelas: namaKelas })}
          </li>
          {semuaTertahan && typeof perlu === "number"
            ? <li>{isi(s("laporan.komposisi.berikutnya_tertahan"), { perlu: format.number(perlu, locale) })}</li> : null}
          {keliru?.status === "ok" && Array.isArray(keliru.value) && keliru.value.length > 0
            ? <li>{isi(s("laporan.komposisi.berikutnya_keliru"), { huruf: hKeliru })}</li> : null}
          {adaPenguatan && penguatan && penguatan.length > 0
            ? <li>{isi(s("laporan.komposisi.berikutnya_penguatan"), { huruf: hPenguatan })}</li> : null}
        </ul>
      </section>
    </div>
  );
}
