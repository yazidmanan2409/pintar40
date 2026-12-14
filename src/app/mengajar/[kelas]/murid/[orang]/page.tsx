import CatatanHitungUlang from "@/components/CatatanHitungUlang";
import Link from "next/link";
import Ikon from "@/components/Ikon";
import Kosong from "@/components/Kosong";
import { t, format, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import * as ajar from "@/lib/pengajar";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import { BarisLingkup, KartuKetiadaan } from "@/components/bukti";
import { TeksBaris } from "@/components/teks/Teks";
import { judulHalaman } from "@/lib/judul-halaman";
import { adaBuktiSoal } from "@/lib/mengajar";
import { isi } from "@/lib/isi";

export const generateMetadata = judulHalaman("/mengajar/[kelas]/murid/[orang]");

export const dynamic = "force-dynamic";

const KEADAAN: Record<ajar.KeadaanMurid, HleEvent> = {
  sudah: "mengajar.siapa.sudah",
  sedang: "mengajar.siapa.sedang",
  belum: "mengajar.siapa.belum",
};

/**
 * M4 (D-085): A TEACHER'S VIEW OF ONE LEARNER IN THEIR CLASS.
 *
 * An educational record, not a dossier: where the learner stands on each of
 * this class's assessments (the three states /siapa lists) and the mastery
 * recorded on their official results, as the catalogue gives an EDUCATOR
 * (`learner.result`, through metric_evaluate). No integrity signal, no answer
 * (M5 governs those), no other learner beside them and no order among them.
 *
 * ONLY A LEARNER OF THIS CLASS. The roster is the database's (faktaKelas, bounded
 * by the educator's own grants); anyone not on it, or a class not the reader's,
 * reaches the same refusal. The evaluator re-authorizes the reader over the
 * learner on its own.
 *
 * WHETHER THE MASTERY TARGET WAS MET IS NOT SAID: the target is the school's
 * pass mark, still open (D-086(b)); the recorded mastery is shown as recorded.
 *
 * W2.18 (J5.13): AND WHAT THE LEARNER HAS NOT YET REACHED, IN WORDS. The
 * objectives, by their statement, that the learner's latest Uji Penguasaan in
 * this class recorded below the mark sealed on it (tujuan_belum_tercapai, which
 * answers nobody but a teacher of this class). No new figure reaches the screen.
 */
export default async function MuridSatu({ params }: { params: Promise<{ kelas: string; orang: string }> }) {
  const { kelas: id, orang } = await params;
  const locale = await currentLocale();
  const s = (k: HleEvent) => t(k, "educator", { locale });

  const ctx = await ajar.kelas(id);
  const fakta = ctx ? await ajar.faktaKelas(id) : null;
  const murid = fakta?.murid.find((m) => m.id === orang) ?? null;
  if (!ctx || !murid) {
    return <HalamanPenolakan locale={locale} persona="educator" backHref={ctx ? `/mengajar/${id}` : "/mengajar"}
      backKey="mengajar.kembali" backLabel={ctx?.ini.nama} />;
  }
  // E-C2-1 (D-069(b), D-168): one learner's academic record is built from answers a professional-learning facilitator
  // may not read, so it exists by the same rule as the per-question evidence; a participant's progress and result are
  // the professional-learning record's, where this sends the reader
  if (!adaBuktiSoal(ctx.ini.jenis)) {
    return <HalamanPenolakan locale={locale} persona="educator" backHref={`/pengembangan/${id}`} backKey="mengajar.bukti.pd.buka" />;
  }

  // W2.18: beside the record, the objectives the learner has not yet reached, as the database answers for this class
  const [catatan, belum] = await Promise.all([
    ajar.catatanMurid(id, ctx.ini.institusi, orang),
    ajar.tujuanBelum(id, orang),
  ]);

  // K-03 (SAPU-VERIFIED): «no objective below target» is said only of a learner who has a scored Uji Penguasaan here
  const adaUji = catatan.hasil.status === "ok" && catatan.daftarHasil.some((h) => h.mode === "POST_TEST");
  // Z (Sharon's C2 nit; Daisy): the latest finished Uji Penguasaan missed a must-be-right question that has no objective, so
  // the objectives list is empty for a reason other than «none below target»
  const ujiTerakhir = catatan.daftarHasil.find((h) => h.sesi === catatan.terakhirUji);
  const gerbangTanpaTujuan = ujiTerakhir !== undefined && ajar.vonisHasil(ujiTerakhir) === "GERBANG";

  // AR-C §4 (Daisy's ARC-KATA §4): one result's figure, verdict and notes; «Minta membaca lagi» only where minta (the row in
  // force, or a row the in-force read does not group)
  // AR-C row 2 (Sharon's ruling (a), ARC-C209; L-134): a learner whose every sitting in force is overridden has no counted
  // result, so learner.result is below its minimum with nothing in it (have 0); those sittings are still the ones in force
  // and are read «Tidak dapat dihitung», not «no evidence yet». Only then: an unavailable or refused read keeps its card,
  // and nothing is called not counted without the in-force read saying so
  const hanyaTakTerhitung = catatan.hasil.status === "below_minimum" && catatan.hasil.have === 0
    && (catatan.kelompok?.uji.length ?? 0) > 0 && (catatan.kelompok?.uji ?? []).every((k) => k.berlaku.tidakDihitung === true);
  const sumber = ajar.sumberTujuan(catatan.kelompok?.uji ?? [], catatan.daftarHasil);
  const barisHasil = (h: ajar.HasilResmi, minta: boolean) => {
    // AR-C row 2, Daisy's fix 2 (ARC-KATA «Row 2 fix 2»; Sharon's ruling (a)): verdict word first, in the family of the
    // sitting's purpose, then the figure and its sealed target; the reason on its own line under it. Z K-01 (ruling 78):
    // one verdict; a missed must-be-right question is never «reached», a gate that cannot be read is said so
    const pb = h.ditarik ? null : ajar.putusanBaris(h);
    const nilai = h.penguasaan === null ? "—" : format.percent(h.penguasaan, locale);
    return (
      <dd className="pin-num">
        {pb && h.batas !== null ? (
          <span data-putusan={pb.putusan ?? "angka"}>
            {isi(
              pb.putusan === null ? s("mengajar.baris.angka")
                : isi(s("mengajar.baris.putusan"), { putusan: s(`siklus.putusan.${pb.putusan}` as HleEvent) }),
              { nilai, target: format.percent(h.batas, locale) },
            )}
          </span>
        ) : nilai}
        {/* owner decisions E1, D14: a recalculated sitting is explained directly under its figure, with its reason */}
        {h.dihitungUlang ? <CatatanHitungUlang baru={h.penguasaan} asli={h.asli} alasan={h.alasan} locale={locale} /> : null}
        {h.ditarik ? <small data-ditarik="">{s("mengajar.murid1.ditarik")}</small> : null}
        {/* D-085 M3: Daisy (435a2856, §1.3): a withdrawn result, given by mistake, invites no judgement. Daisy's fix 2: an
            unreadable gate's _arti says the reason and the next step, so its reason line is left out */}
        {pb?.alasan === "GERBANG" ? <small className="pin-ket" data-target="belum" data-vonis="gerbang">{s("mengajar.murid1.gerbang")}</small>
          : pb?.alasan === "TAK_DIKETAHUI" ? <small className="pin-ket" data-target="tak-diketahui" data-gerbang-tak-diketahui="">{s("mengajar.murid1.gerbang_tak_diketahui_arti")}</small>
          : null}
        {/* Z V2 (R-22): a retake under way, said neutrally; the figure is this finished result's. Daisy's Z3-A
            verdict C-2: after the verdict, a secondary status; the finished result keeps its verdict */}
        {h.ulangBerjalan ? <small className="pin-meta" data-ulang-berjalan="">{s("hasil.ulang_berjalan_ringkas")}</small> : null}
        {/* D-085 M3 (J5.12): under the target on this class's Uji Penguasaan, the teacher may give material back */}
        {/* ... nor «Beri ulang»: giving material back because of a mistaken assessment repeats the mistake */}
        {/* Z K-01: every result whose verdict is «belum mencapai target», the gate included; a gate not known keeps it */}
        {minta && h.mode === "POST_TEST" && ["DI_BAWAH", "GERBANG", "TAK_DIKETAHUI"].includes(ajar.vonisHasil(h) ?? "") && catatan.tugasSesi[h.sesi]
          // Daisy (1fad2861, B2): never on a chapter the class is no longer given; the database refuses it there
          && !catatan.tugasTertutup[catatan.tugasSesi[h.sesi]] ? (
          <Link className="pin-ulang-tautan" href={`/mengajar/${id}/ulang?penugasan=${catatan.tugasSesi[h.sesi]}&murid=${orang}`}>
            {s("mengajar.ulang.judul")}
          </Link>
        ) : null}
      </dd>
    );
  };

  return (
    <>
      <CangkangPengalaman locale={locale} kind="pengajar" current="kelas" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href={`/mengajar/${id}`}>← {ctx.ini.nama}</Link>
        <BarisLingkup
          scope={{ institution: ctx.konteks.institusi?.nama ?? null, path: [ctx.ini.nama], period: ctx.konteks.periode }}
          locale={locale}
        />
        <div className="pin-head">
          <p className="pin-eyebrow">{s("mengajar.murid1.eyebrow")}</p>
          <h1 className="pin-h1">{murid.nama}</h1>
          <p className="pin-intro">{s("mengajar.murid1.catatan")}</p>
        </div>

        <section className="pin-sec" aria-labelledby="pin-murid-tugas">
          <h2 id="pin-murid-tugas">{s("mengajar.murid1.tugas")}</h2>
          {catatan.tugas.length === 0 ? (
            <Kosong jenis="belum" kalimat={s("mengajar.murid1.tugas_kosong")} />
          ) : (
            <dl className="pin-facts pin-facts-catatan">
              {catatan.tugas.map((x) => (
                <div key={x.id}>
                  {/* Daisy (1fad2861, B2): by the instrument's name, as «Hasil resmi» below says it */}
                  <dt>{ajar.namaInstrumen(x.mode, x.judul, () => s(`mengajar.instrumen.${x.mode}` as HleEvent))}</dt>
                  {/* AR-B L-134 (Daisy's ARB-KATA): «Sudah mengumpulkan» stays true; beside it, the database's «cannot be
                      counted», never why */}
                  <dd>
                    {s(KEADAAN[x.keadaan])}
                    {catatan.tidakDihitung?.[x.id] ? <> · <span data-tidak-dihitung="">{s("mengajar.baris.tidak_dihitung")}</span></> : null}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section className="pin-sec" aria-labelledby="pin-murid-hasil">
          <h2 id="pin-murid-hasil">{s("mengajar.murid1.hasil")}</h2>
          <p className="pin-sub">{s("mengajar.murid1.hasil_arti")}</p>
          {catatan.hasil.status !== "ok" && !hanyaTakTerhitung ? (
            <KartuKetiadaan entry={catatan.hasil} locale={locale} persona="educator" />
          ) : catatan.daftarHasil.length === 0 && !hanyaTakTerhitung ? (
            <Kosong jenis="belum" kalimat={s("mengajar.murid1.hasil_kosong")} />
          ) : (
            <dl className="pin-facts pin-facts-catatan">
              {/* AR-C §4 (Daisy's ARC-KATA §4; L-43, L-55; Sharon's ruling (b)): each Uji Penguasaan by the database's
                  in-force mark: the row in force first, earlier attempts folded under it, each numbered; an overridden
                  sitting in force is read «Tidak dapat dihitung» and never replaced by an earlier one (L-134) */}
              {(catatan.kelompok?.uji ?? []).map((k) => (
                <div key={k.tugas} data-kelompok-uji="">
                  <dt>{ajar.namaInstrumen("POST_TEST", catatan.tugas.find((x) => x.id === k.tugas)?.judul ?? null, () => s("mengajar.instrumen.POST_TEST" as HleEvent))}</dt>
                  <dd data-hasil-berlaku="">
                    <span className="pin-pill pin-neutral">{s("mengajar.kesempatan.berlaku")}</span>
                    {typeof k.berlaku.percobaanKe === "number" ? <small className="pin-meta"> {isi(s("hasil.percobaan_ke"), { n: format.number(k.berlaku.percobaanKe, locale) })}</small> : null}
                  </dd>
                  {k.berlaku.tidakDihitung ? (
                    <dd data-tidak-dihitung="">{s("mengajar.baris.tidak_dihitung")}</dd>
                  ) : k.berlaku.tanpaBukti ? (
                    // Sharon's C-RW1: no learner.result row and no L-134 signal (a non-official channel): no official result,
                    // in Daisy's words, never «Tidak dapat dihitung»; no figure, no verdict word
                    <dd data-tanpa-bukti="">{s("mengajar.baris.tanpa_hasil_resmi")}</dd>
                  ) : barisHasil(k.berlaku, true)}
                  {k.sebelumnya.length > 0 ? (
                    <dd>
                      <details className="pin-disclosure" data-kesempatan-sebelumnya="">
                        <summary>{isi(s("mengajar.kesempatan.sebelumnya"), { n: format.number(k.sebelumnya.length, locale) })}<Ikon nama="chevron-down" kelas="pin-chevron" /></summary>
                        <dl className="pin-facts pin-facts-satu">
                          {k.sebelumnya.map((x) => (
                            <div key={x.sesi}>
                              <dt>{typeof x.percobaanKe === "number" ? isi(s("hasil.percobaan_ke"), { n: format.number(x.percobaanKe, locale) }) : "—"}</dt>
                              {x.tidakDihitung ? <dd data-tidak-dihitung="">{s("mengajar.baris.tidak_dihitung")}</dd>
                                : x.tanpaBukti ? <dd data-tanpa-bukti="">{s("mengajar.baris.tanpa_hasil_resmi")}</dd> : barisHasil(x, false)}
                            </div>
                          ))}
                        </dl>
                      </details>
                    </dd>
                  ) : null}
                </div>
              ))}
              {(catatan.kelompok?.lain ?? catatan.daftarHasil).map((h) => (
                <div key={h.sesi}>
                  {/* Daisy (bcecb425, B2): the cycle's instruments by their names, as the student's page and the reports say them,
                      with the course: «Uji Penguasaan · Matematika Kelas 5 · Bab 1», never the authoring title («Cek
                      penguasaan — …», «Pemetaan awal — …», which the database writes on the definition) */}
                  <dt>{ajar.namaInstrumen(h.mode, h.judul, () => s(`mengajar.instrumen.${h.mode}` as HleEvent))}</dt>
                  {barisHasil(h, true)}
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* W2.18 (J5.13): the objectives by their statement (the learner's result's own rows, DAISY-29), no figure
            and no item; «belum» is what to work on next, never a failure (X.5) */}
        <section className="pin-sec" aria-labelledby="pin-murid-tujuan">
          <h2 id="pin-murid-tujuan">{s("mengajar.murid1.tujuan")}</h2>
          {/* AR-C row 2 (Daisy's «R2-B settled»): the lead names the counted sittings when the latest does not count */}
          <p className="pin-sub">{s(sumber === "YANG_DIHITUNG" ? "mengajar.murid1.tujuan_arti_dihitung" : "mengajar.murid1.tujuan_arti")}</p>
          {/* K-03: a failed read is said as one, and no Uji Penguasaan yet is its own state, before «none below target» */}
          {belum === null ? (
            <p className="pin-ket" data-tujuan-gagal="">{s("mengajar.murid1.tujuan_gagal")}</p>
          ) : !adaUji ? (
            <Kosong jenis="belum" kalimat={s("mengajar.murid1.tujuan_belum_uji")} />
          ) : sumber === "TIDAK_ADA" ? (
            <Kosong jenis="belum" kalimat={s("mengajar.murid1.tujuan_tidak_dihitung")} />
          ) : belum.length === 0 && gerbangTanpaTujuan ? (
            <p className="pin-ket" data-gerbang-tanpa-tujuan="">{s("mengajar.murid1.gerbang_tanpa_tujuan")}</p>
          ) : belum.length === 0 ? (
            <Kosong jenis="belum" kalimat={s("mengajar.murid1.tujuan_kosong")} />
          ) : (
            <div className="pin-domain">
              {belum.map((x) => (
                <div className="pin-drow" key={x.id ?? x.pernyataan} data-tujuan-belum="">
                  <span><TeksBaris teks={x.pernyataan} /></span>
                </div>
              ))}
            </div>
          )}
          {/* AR-B L-134 (Daisy 6b667523): the learner's latest Mastery Check hand-in cannot be counted: the ordinary next
              step, never why */}
          {catatan.ujiTerakhirTidakDihitung ? (
            <p className="pin-meta" data-tidak-dihitung-lanjut="">{s("mengajar.murid1.tidak_dihitung.lanjut")}</p>
          ) : null}
        </section>

        <KakiPintar />
      </main>
    </>
  );
}
