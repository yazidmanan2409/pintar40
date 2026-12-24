import { format, t, type HleEvent, type Locale } from "@/lib/hle";
import { nilaiMetrik } from "@/lib/nilai-metrik";
import { kalimatJumlah, labelMetrik, sambungFrasa, type Envelope } from "@/components/bukti";
import { kunciMuncul } from "@/components/bukti/muncul";
import NilaiLaporan from "@/components/bukti/NilaiLaporan";
import Bagian from "@/components/blok/Bagian";
import { daftarKata } from "@/components/laporan/tata";
import RingkasKesiapan, { adaKesiapan } from "@/components/pimpinan/RingkasKesiapan";
import KesiapanMapel from "@/components/pimpinan/KesiapanMapel";
import { persenJujur } from "@/components/laporan/KomposisiKelas";
import { isi } from "@/lib/isi";

/**
 * CONTOH LAPORAN 4-dekan (Daisy, «DESIGN DIRECTION APPROVED», 7 Nov): THE SCHOOL SUMMARY AS ONE COMPOSITION.
 *
 *   A «Capaian kompetensi»: one dot per domain on a 0–100% scale, high to low, PINTAR's band zones named once in a
 *     legend above the scale (R4-01); a domain below 60% is amber and names its band (G-03); R4-02's decimal. The lead
 *     names the domains below 60%.
 *   B the headline figures, each with its base («numbers never stand alone»): «Sertifikat terbit» is MC-1, the
 *     certificates issued and not revoked out of all issued (R4-03).
 *   C «Perbandingan angkatan» on the same zoned scale, captioned as a comparison of states, not a ranking.
 *   D «Kesiapan bukti»: the figures by evidence state, as Pimpinan draws them (KESETIAAN #18).
 *   … every other figure of the school's template; «Apa berikutnya».
 *
 * KESETIAAN (7 Nov): no advice line under a figure (#2); the lead says the Kenaikan and the domains in «Perlu
 * penguatan», then how many domains are in «Berkembang» or «Mantap» (#17); lists said as sentences (#1); one heading
 * grammar, the letter read aloud (#4, #4b).
 *
 * School aggregates only: no class, teacher or student is named. Every value is the evaluator's envelope from
 * `generate_report`, re-authorized for this reader; a figure not shown keeps its place with how far it is and what
 * makes it appear (P14); a refused figure carries no label.
 */
type Domain = { objective_id?: string | null; code?: string; competency?: string; title?: string | null; mean_score?: number | null; learners?: number; needed?: number | null; withheld?: "learners" | "class" | "moved" | "definitions" | null };
type Angkatan = { cohort_node_id?: string | null; recorded?: boolean; learners?: number; needed?: number | null; mean_mastery?: number | null; withheld?: "learners" | "class" | "moved" | null };
/** V2: a competency by its short title where it names the objective unambiguously (MC-9), else its statement. */
const namaDomain = (d: Domain) => (d.title && d.title.trim() !== "" ? d.title : d.competency ?? "—");

const HURUF = "ABCDEFGHIJ";
/** PINTAR's fixed band boundaries (kesiapan.catatan: 80% and up, 60–79%, below 60%), drawn as zone lines. */
const ZONA = [0.6, 0.8] as const;
const ANGKA = ["institution.participants", "institution.net_gain", "institution.safety_gate_pass_rate", "institution.verified_credentials"];
const LABEL: Record<string, string> = {
  "metrik.kompetensi.label": "institution.competency_outcomes", "metrik.perbandingan_kohort.label": "institution.cohort_comparison",
  "metrik.peserta_institusi.label": "institution.participants", "metrik.kenaikan_institusi.label": "institution.net_gain",
  "metrik.gerbang_keselamatan.label": "institution.safety_gate_pass_rate", "metrik.kredensial.label": "institution.verified_credentials",
};

/** The catalogue id an entry carries, or the one its label names (a refusal carries neither). */
const idMetrik = (e: Envelope): string | undefined => e.metric_id ?? (e.label_key ? LABEL[e.label_key] : undefined);

export function pilahSekolah(entries: readonly Envelope[]) {
  const per = new Map<string, Envelope>();
  const lain: Envelope[] = [];
  for (const e of entries) {
    const id = idMetrik(e);
    if (id && Object.values(LABEL).includes(id) && !per.has(id)) per.set(id, e);
    else lain.push(e);
  }
  return { per, lain };
}

export default function KomposisiSekolah({ entries, locale, tempat = {}, kesiapanMapel = null }: {
  entries: readonly Envelope[];
  locale: Locale;
  /** KESETIAAN #18: evidence readiness per subject and class (kesiapan_kelas_per_mapel); null falls back to per figure. */
  kesiapanMapel?: ReadonlyArray<{ mapel: string; kelasId: string; kelas: string; ada: number; perlu: number }> | null;
  /** The visible name of each cohort a row names, by id. */
  tempat?: Readonly<Record<string, string>>;
}) {
  const untuk = "staff" as const;
  const s = (k: string, p: "staff" = untuk, l: Locale = locale) => t(k as HleEvent, p, { locale: l });
  const { per, lain } = pilahSekolah(entries);
  const komp = per.get("institution.competency_outcomes");
  const kohort = per.get("institution.cohort_comparison");
  const angka = ANGKA.map((m) => per.get(m)).filter((e): e is Envelope => Boolean(e));
  let n = 0;
  const huruf = () => HURUF[n++] ?? "";

  // AR-D3: a school figure withheld because a chapter stands on more than one test draws that one line and nothing else about it
  // S2b (Bob's enforcement sweep, the owner's rule): every other withheld school figure is the phrase alone, with no count of learners and no cause; the school's own
  // Murid total (institution.participants) is the one figure that keeps its «how far» line
  const tertahanOrang = (e: Envelope) => e.status === "below_minimum" && e.metric_id !== "institution.participants" && e.withheld?.reason !== "definitions" && e.withheld?.reason !== "not_applicable";
  const tiada = (e: Envelope) => e.withheld?.reason === "definitions" ? (
    <p className="pin-lk-arti" data-banyak-tes="">{s("laporan.sekolah.banyak_tes")}</p>
  ) : tertahanOrang(e) ? (
    <p className="pin-lk-arti" data-lk-tiada="" data-belum-dapat="">{s("laporan.belum_dapat_disimpulkan")}</p>
  ) : (
    <>
      <p className="pin-lk-arti">{s(e.statement_key ?? "laporan.metrik.tidak_dikenal")}</p>
      {kalimatJumlah(e, locale, untuk) ? <p className="pin-lk-arti">{kalimatJumlah(e, locale, untuk)}</p> : null}
      {kunciMuncul(e) ? <p className="pin-lk-arti">{s(kunciMuncul(e)!, untuk, locale)}</p> : null}
    </>
  );
  // the band zones, named once, above the scale (R4-01)
  const zona = (
    <p className="pin-lk-arti">{isi(s("laporan.sekolah.zona"), {
      penguatan: s("kesiapan.butuh_pendampingan"),
      berkembang: s("kesiapan.perlu_review"),
      mantap: s("kesiapan.siap_sertifikasi"),
    })}</p>
  );
  const pitaDari = (v: number) => (v < ZONA[0] ? "kesiapan.butuh_pendampingan" : v < ZONA[1] ? "kesiapan.perlu_review" : "kesiapan.siap_sertifikasi");
  const titik = (rows: Array<{ kunci: string; nama: string; v: number; sub?: string }>) => (
    <ul className="pin-lk-baris">
      {rows.map((r) => {
        const bawah = r.v < ZONA[0];
        return (
          <li key={r.kunci} data-bawah={bawah ? "" : undefined}>
            <span className="pin-lk-nama">{r.nama}{r.sub ? <span className="pin-lk-pernyataan">{r.sub}</span> : null}</span>
            <span className="pin-lk-jalur" aria-hidden="true">
              {ZONA.map((z) => <span key={z} className="pin-lk-zona" style={{ left: `${z * 100}%` }} />)}
              <span className="pin-lk-titik" style={{ left: `${Math.max(0, Math.min(1, r.v)) * 100}%` }} />
            </span>
            <span className="pin-lk-nilai">
              {persenJujur(r.v, locale)}
              {/* «explain once» (owner, 7 Nov): the band's name is read, not drawn under every amber dot */}
              {bawah ? <span className="pin-sr">{` ${s(pitaDari(r.v))}`}</span> : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
  const titikKet = (rows: Array<{ v: number }>) => rows.some((r) => r.v < ZONA[0])
    ? <p className="pin-lk-arti" data-lk-ket-bawah="">{isi(s("laporan.sekolah.bawah_ket"), { pita: s(pitaDari(0)) })}</p> : null;

  const domain: Domain[] = komp?.status === "ok" && Array.isArray(komp.value) ? (komp.value as Domain[]) : [];
  // A5 (owner, 9 Nov): each withheld objective is counted under the reason its own row gives
  // Sharon (e8a5efb9): a third reason, a learner who moved class and re-sat; anything else unnamed counts as too few
  // AR-D2 (Sharon's catch, 04:16Z): 'definitions' (more than one test) is counted EXPLICITLY under its own reason, never in
  // the «too few» bucket; the calculator decides it last ('learners', then 'class'/'moved', then 'definitions')
  const tertahanKarena = (alasan: "learners" | "class" | "moved" | "definitions") => domain.filter((d) => typeof d.mean_score !== "number"
    && (alasan === "learners" ? d.withheld !== "class" && d.withheld !== "moved" && d.withheld !== "definitions" : d.withheld === alasan)).length;
  // when none is shown, the reasons are «of them», never «other» objectives
  const tidakAdaTampil = !domain.some((d) => typeof d.mean_score === "number");
  // S2b (spec row 3; Pete, Daisy, Sharon): a leader reads ONE neutral sentence for every objective withheld for a person or group
  // reason (too few learners, a class too small, a learner who moved), whatever the cause, so no cause is named and none can be
  // told from another; the «more than one test» line is a fact about the measurement, not a person, and keeps its own line
  const nUji = tertahanKarena("definitions");
  const adaTertahanOrang = tertahanKarena("learners") + tertahanKarena("class") + tertahanKarena("moved") > 0;
  const alasanTertahan = [
    ...(adaTertahanOrang ? [s("laporan.belum_dapat_disimpulkan.blok")] : []),
    ...(nUji > 0 ? [isi(s(`laporan.sekolah.ranah_tertahan${tidakAdaTampil ? "_semua" : ""}.uji.${nUji === 1 ? "satu" : "banyak"}`), { n: format.number(nUji, locale) })] : []),
  ];
  const urut = [...domain].filter((d) => typeof d.mean_score === "number").sort((a, b) => Number(b.mean_score) - Number(a.mean_score));
  const rendah = urut.filter((d) => Number(d.mean_score) < ZONA[0]);
  const hKomp = komp ? huruf() : "";
  const hAngka = angka.length > 0 ? huruf() : "";
  const hKohort = kohort ? huruf() : "";
  const perMapel = kesiapanMapel && kesiapanMapel.length > 0 ? kesiapanMapel : null;
  const hKesiapan = perMapel || adaKesiapan(entries) ? huruf() : "";
  const mapel = perMapel ? [...new Set(perMapel.map((r) => r.mapel))].map((m) => {
    const kelas = perMapel.filter((r) => r.mapel === m);
    return { mapel: m, cukup: kelas.filter((r) => r.ada >= r.perlu).length, semua: kelas.length, belum: kelas.filter((r) => r.ada < r.perlu).map((r) => ({ kelas: r.kelas })) };
  }) : [];
  const hLain = lain.length > 0 ? huruf() : "";
  const naik = per.get("institution.net_gain");
  const baik = urut.filter((d) => Number(d.mean_score) >= ZONA[0]).length;
  const kalimat = [
    naik?.status === "ok" && Number.isFinite(Number(naik.value))
      ? isi(s("laporan.sekolah.naik"), { nilai: nilaiMetrik("institution.net_gain", Number(naik.value), locale) }) : null,
    rendah.length > 0
      ? (rendah.length > 2
        // V2: above two, the count and the lowest, the list below has them all
        ? isi(s("laporan.sekolah.perhatian_banyak"), {
          n: format.number(rendah.length, locale),
          pita: s("kesiapan.butuh_pendampingan"),
          nama: namaDomain(rendah[rendah.length - 1]),
          p: format.percent(Number(rendah[rendah.length - 1].mean_score), locale),
        })
        : isi(s("laporan.sekolah.perhatian"), {
          daftar: daftarKata(rendah.map((d) => namaDomain(d)), locale),
          pita: s("kesiapan.butuh_pendampingan"),
        }))
      // K-04 (SAPU-VERIFIED): «all» never while a domain is withheld: only those with a figure were judged (the sentence is
      // drawn only when one has a figure)
      : s(domain.some((d) => typeof d.mean_score !== "number") ? "laporan.sekolah.semua_cukup_sebagian" : "laporan.sekolah.semua_cukup"),
  ].filter(Boolean).join(" ");
  const hBerikut = huruf();

  const dasar = (e: Envelope): string | null => {
    const n2 = typeof e.sample === "number" ? e.sample : null;
    if (n2 === null) return null;
    switch (e.metric_id) {
      // owner (9 Nov): Kenaikan is a mean over pairs; where the pairs are known the line says how many, of how many learners
      case "institution.net_gain": return typeof e.pairs === "number"
        ? isi(s("laporan.komposisi.kenaikan_dari_pasangan"), { p: format.number(e.pairs, locale), n: format.number(n2, locale) })
        : isi(s("laporan.komposisi.kenaikan_dari"), { n: format.number(n2, locale) });
      // D12: the value is a share of the APPLICABLE sittings; tests with no required question are said apart, never a pass
      case "institution.safety_gate_pass_rate": return [
        // with its sittings the base says both; without them it says the learners only, never learners counted as sittings
        typeof e.sittings === "number"
          ? isi(s("laporan.sekolah.dasar_gerbang"), { s: format.number(e.sittings, locale), n: format.number(n2, locale) })
          : isi(s("laporan.sekolah.dasar_gerbang_murid"), { n: format.number(n2, locale) }),
        typeof e.not_applicable === "number" && e.not_applicable > 0
          ? isi(s("laporan.sekolah.dasar_gerbang_tidak_berlaku"), { k: format.number(e.not_applicable, locale) }) : null,
      ].filter(Boolean).join(" ");
      case "institution.verified_credentials": {
        const v = Number(e.value);
        return Number.isFinite(v) ? isi(s("laporan.sekolah.dasar_sertifikat"), {
          v: format.number(v, locale),
          n: format.number(n2, locale),
          d: format.number(Math.max(0, n2 - v), locale),
        }) : null;
      }
      default: return null;
    }
  };

  return (
    <div className="pin-lk">
      {komp ? (
        <Bagian id="lk-sekolah-a" tingkat={2} huruf={hKomp} kataHuruf={s("laporan.bagian")} judul={labelMetrik(komp, untuk, locale)} className="pin-lk-bagian" dataAttr={{ "data-lk": "kompetensi", "data-lk-entri": labelMetrik(komp, untuk, locale) }}>
          {komp.status === "ok" && urut.length > 0 ? (
            <div className="pin-lk-inti">
              <p className="pin-lk-kalimat" data-lk-kalimat="">{kalimat}</p>
              <p className="pin-lk-kalimat-sub">{isi(s("laporan.sekolah.ranah_baik"), {
                n: format.number(baik, locale),
                m: format.number(urut.length, locale),
                berkembang: s("kesiapan.perlu_review"),
                mantap: s("kesiapan.siap_sertifikasi"),
              })}</p>
              {zona}
              <div className="pin-lk-gambar">
                {/* V2 (Daisy's N3): a short title keeps its objective's statement on its own line */}
                {titik(urut.map((d, i) => ({ kunci: d.objective_id ?? d.code ?? String(i), nama: namaDomain(d), v: Number(d.mean_score),
                  sub: d.title && d.title.trim() !== "" && d.competency && d.competency.trim() !== d.title.trim() ? d.competency : undefined })))}
                {titikKet(urut.map((d) => ({ v: Number(d.mean_score) })))}
                {/* D6: a competency whose own learners are under the minimum shows no mean; how many are withheld is said */}
                {/* D6, A5: how many are withheld is said, each with its own reason, never «this or that» */}
                {alasanTertahan.map((a) => <p key={a} className="pin-lk-arti" data-lk-tertahan="">{a}</p>)}
              </div>
            </div>
          ) : komp.status === "ok" ? (
            // owner decision 7: every row withheld is said, never an empty section that reads as «nothing measured»
            alasanTertahan.length > 0 ? (
              <>
                <p className="pin-lk-arti" data-lk-tertahan="">{s("laporan.sekolah.ranah_tertahan_semua")}</p>
                {alasanTertahan.map((a) => <p key={a} className="pin-lk-arti" data-lk-tertahan="">{a}</p>)}
              </>
            ) : null
          ) : tiada(komp)}
        </Bagian>
      ) : null}

      {angka.length > 0 ? (
        <Bagian id="lk-sekolah-angka" tingkat={2} huruf={hAngka} kataHuruf={s("laporan.bagian")} judul={s("laporan.sekolah.angka")} className="pin-lk-bagian" dataAttr={{ "data-lk": "angka" }}>
          <div className="pin-lk-angka-baris">
            {angka.map((e, i) => (
              <div key={e.metric_id ?? i} className="pin-lk-angka"
                data-lk-entri={e.status === "ok" || e.status === "below_minimum" || e.status === "deprecated" ? labelMetrik(e, untuk, locale) : ""}>
                {e.status === "ok" || e.status === "below_minimum" || e.status === "deprecated" ? <h3>{labelMetrik(e, untuk, locale)}</h3> : null}
                {e.status === "ok" ? (
                  <>
                    <p className="pin-lk-angka-nilai">{nilaiMetrik(e.metric_id, e.value, locale)}</p>
                    {dasar(e) ? <p>{dasar(e)}</p> : null}
                  </>
                ) : tiada(e)}
              </div>
            ))}
          </div>
        </Bagian>
      ) : null}

      {kohort ? (
        <Bagian id="lk-sekolah-kohort" tingkat={2} huruf={hKohort} kataHuruf={s("laporan.bagian")} judul={labelMetrik(kohort, untuk, locale)} className="pin-lk-bagian" dataAttr={{ "data-lk": "kohort", "data-lk-entri": labelMetrik(kohort, untuk, locale) }}>
          {kohort.status === "ok" && Array.isArray(kohort.value) && kohort.value.length > 0 ? (
            <>
              <p className="pin-lk-arti">{s("laporan.sekolah.kohort_arti")}</p>
              {titik((kohort.value as Angkatan[]).filter((r) => typeof r.mean_mastery === "number").map((r, i) => ({
                kunci: r.cohort_node_id ?? String(i),
                nama: r.cohort_node_id ? (tempat[r.cohort_node_id] || "—") : s("laporan.sekolah.angkatan_tak_tercatat"),
                v: Number(r.mean_mastery),
                sub: typeof r.learners === "number" ? `${format.number(r.learners, locale)} ${format.satuan(r.learners, s("mengajar.bukti.murid"), locale)}` : undefined,
              })))}
              {titikKet((kohort.value as Angkatan[]).filter((r) => typeof r.mean_mastery === "number").map((r) => ({ v: Number(r.mean_mastery) })))}
              {/* D5, D6: a row under its minimum gives no mean and no count; sittings that recorded no Angkatan are said so */}
              {(kohort.value as Angkatan[]).some((r) => typeof r.mean_mastery !== "number") ? (
                <p className="pin-lk-arti" data-lk-tertahan="" data-blok-kalimat="">{s("laporan.belum_dapat_disimpulkan.blok")}</p>
              ) : null}
              {(kohort.value as Angkatan[]).filter((r) => typeof r.mean_mastery !== "number").map((r, i) => (
                <p key={r.cohort_node_id ?? `x${i}`} className="pin-lk-arti" data-lk-tertahan="">
                  {/* S2b (Pete, R-priv-1): the phrase alone, the same for every cause, so too few, a class too small and a learner who moved cannot be told apart */}
                  {sambungFrasa(r.cohort_node_id ? (tempat[r.cohort_node_id] || "—") : s("laporan.sekolah.angkatan_tak_tercatat"), s("laporan.belum_dapat_disimpulkan"))}
                </p>
              ))}
            </>
          ) : kohort.status === "ok" ? null : tiada(kohort)}
        </Bagian>
      ) : null}

      {/* KESETIAAN #18: per subject, how many of its classes are enough to interpret (the denominator: every active class
          with the subject assigned), and the classes not yet, by how far; else the readiness by figure, as Pimpinan draws it */}
      {hKesiapan && perMapel ? (
        <KesiapanMapel mapel={mapel} locale={locale} huruf={hKesiapan} />
      ) : hKesiapan ? <div className="pin-lk-bagian" data-lk="kesiapan"><RingkasKesiapan entries={entries} locale={locale} huruf={hKesiapan} /></div> : null}

      {lain.length > 0 ? (
        <Bagian id="lk-sekolah-lain" tingkat={2} huruf={hLain} kataHuruf={s("laporan.bagian")} judul={s("laporan.komposisi.lainnya")} className="pin-lk-bagian" dataAttr={{ "data-lk": "lain" }}>
          <div className="pin-lk-angka-baris">
            {lain.map((e, i) => (
              <div key={e.metric_id ?? e.ordinal ?? i} className="pin-lk-angka"
                data-lk-entri={e.status === "ok" || e.status === "below_minimum" || e.status === "deprecated" ? labelMetrik(e, untuk, locale) : ""}>
                {e.status === "ok" || e.status === "below_minimum" || e.status === "deprecated" ? <h3>{labelMetrik(e, untuk, locale)}</h3> : null}
                {e.status === "ok" ? (
                  <>
                    <NilaiLaporan entry={e} locale={locale} tempat={tempat} persona="staff" />
                  </>
                ) : tiada(e)}
              </div>
            ))}
          </div>
        </Bagian>
      ) : null}

      <Bagian id="lk-sekolah-berikutnya" tingkat={2} huruf={hBerikut} kataHuruf={s("laporan.bagian")} judul={s("laporan.komposisi.berikutnya")} className="pin-lk-bagian" dataAttr={{ "data-lk": "berikutnya" }}>
        {/* O1 (owner, 9 Nov; Daisy): said once per report */}
        <p className="pin-lk-arti" data-lk-memutuskan="">{s("laporan.anda_memutuskan")}</p>
        <ul className="pin-lk-langkah">
          {/* Daisy's B2 (e8a5efb9): the pointer names THIS page's own section by its letter, never a section of another
              page the reader may not open; with no readiness section drawn there is nothing to point to */}
          {hKesiapan ? <li data-lk-ke-kesiapan="">{isi(s("laporan.sekolah.berikutnya_kesiapan"), { huruf: hKesiapan })}</li> : null}
        </ul>
      </Bagian>
    </div>
  );
}
