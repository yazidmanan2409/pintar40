import Link from "next/link";
import Kosong from "@/components/Kosong";
import { t, format, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import * as ajar from "@/lib/pengajar";
import { supabaseServer } from "@/lib/supabase/server";
import { buktiSoal, susunBuktiSoal } from "@/lib/soal-kelas";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import { adaBuktiSoal } from "@/lib/mengajar";
import { BarisLingkup } from "@/components/bukti";
import { TeksBaris } from "@/components/teks/Teks";
import { judulHalaman } from "@/lib/judul-halaman";
import CatatanPeninjau from "@/components/studio/CatatanPeninjau";
import { bacaCatatan, catatanGuru, tanggalUtuh } from "@/lib/catatan-kontrak";
import { tanggal } from "@/lib/tanggal";
import { zonaSekolah } from "@/lib/zona-sekolah";
import { CATATAN_MAKS, KUNCI_GALAT_LAPORAN, KUNCI_HASIL, KUNCI_SEBAB, KUNCI_STATUS, POTONGAN_SAYA, SEBAB, type StatusLaporan, type Tutup } from "@/lib/laporan-kunci-kontrak";
import { laporKunciAksi } from "../../laporan-kunci-aksi";
import BarisHasil from "@/components/BarisHasil";
import TombolKirim from "@/components/TombolKirim";
import { isi } from "@/lib/isi";

export const generateMetadata = judulHalaman("/mengajar/[kelas]/soal");

export const dynamic = "force-dynamic";

/**
 * D-088(k), M5 — WHICH QUESTIONS THIS CLASS FOUND HARD, AND WHO MAY NEED HELP.
 *
 * Teaching evidence, not surveillance (Yazid's refinement). The page answers
 * one question a teacher asks after an assessment: which questions did my
 * class struggle with, and which learners may need help with that concept?
 * So the questions come hardest first, each with its key, how many answered it
 * rightly, how many chose each option, and the names of those who did not —
 * alphabetically, with the option they chose, and nothing else attached.
 *
 * Only what was handed in. `teacher_question_evidence` reads submitted
 * sittings of this class's assignment for the class's teacher, and refuses
 * anyone else; a learner still working is not here. No time, device, attempt,
 * integrity signal or Question Health is read, so none can be shown.
 *
 * C1w F-1 (O41-21): every mark and the «Kunci» are the key in force; a question
 * whose key a governed correction changed says so, with its original key.
 */
export default async function SoalKelas({
  params,
  searchParams,
}: {
  params: Promise<{ kelas: string }>;
  searchParams: Promise<{ penugasan?: string; lapor?: string; q?: string }>;
}) {
  const { kelas: id } = await params;
  const { penugasan: tugasId, lapor, q: soalDilapor } = await searchParams;
  const locale = await currentLocale();
  const s = (k: HleEvent) => t(k, "educator", { locale });
  const n = (x: number) => format.number(x, locale);

  const ctx = await ajar.kelas(id);
  if (!ctx || !tugasId) {
    return <HalamanPenolakan locale={locale} persona="educator" backHref="/mengajar" backKey="mengajar.kembali" />;
  }
  // E-C2-3: the same rule that decides whether «Lihat per soal» is offered (adaBuktiSoal; D-069(b))
  if (!adaBuktiSoal(ctx.ini.jenis)) {
    return <HalamanPenolakan locale={locale} persona="educator" backHref={`/mengajar/${id}/bukti`} backKey="mengajar.soal.kembali" />;
  }
  const semua = await ajar.berjalan([id], ["OPEN", "CLOSED"]);
  const ini = semua.find((b) => b.id === tugasId);
  const bukti = ini ? await buktiSoal(await supabaseServer(), tugasId, id) : null;
  if (!ini || !bukti) {
    return <HalamanPenolakan locale={locale} persona="educator" backHref={`/mengajar/${id}`} backLabel={ctx.ini.nama} />;
  }
  const soal = susunBuktiSoal(bukti);
  // C2w «Catatan peninjau» beside the evidence: the current notes, under teacher_question_evidence's own gate
  // (catatan_peninjau_kelas); a read refused or failed shows none, as with no note
  const db = await supabaseServer();
  const [{ data: cd, error: ce }, zona] = await Promise.all([
    db.rpc("catatan_peninjau_kelas", { p_assignment: tugasId, p_class: id }),
    zonaSekolah(db, ctx.ini.institusi),
  ]);
  // Daisy §8.3: one note per question and option, the newest version's
  const catatan = ce ? [] : catatanGuru(bacaCatatan(cd));
  // E7: for each question this reader may report, whether the material is the school's own and the state of the school's latest report on it
  // (OPEN, PROPOSED, DISMISSED); the database answers only for questions this reader may report, at most POTONGAN_SAYA at a time
  type Saya = { item: string; milik: boolean; status: StatusLaporan | null; kode: Tutup | null };
  // a piece whose read failed is NOT «no report» (the E4d blank-row lesson): its questions are left out of the map, the form is not offered for
  // them, and the page says so once
  const potongan = await Promise.all(ajar.potongId(soal.map(({ soal: q }) => q.item_id), POTONGAN_SAYA)
    .map(async (potong) => {
      const { data, error } = await db.rpc("kunci_laporan_saya", { p_items: potong });
      return { gagal: !!error, baris: error ? [] : ((data ?? []) as Saya[]) };
    }));
  const lapGagal = potongan.some((p) => p.gagal);
  const lapSaya = potongan.flatMap((p) => p.baris);
  const keadaanLapor = new Map(lapSaya.map((r) => [r.item, r]));
  const hari = (iso: string | null | undefined) => (iso ? tanggalUtuh(tanggal(iso, "baca", locale, zona)) : "—");

  return (
    <>
      <CangkangPengalaman locale={locale} kind="pengajar" current="kelas" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href={`/mengajar/${id}/bukti`}>← {s("mengajar.soal.kembali")}</Link>
        <BarisLingkup
          scope={{ institution: ctx.konteks.institusi?.nama ?? null, path: [ctx.ini.nama], period: ctx.konteks.periode }}
          locale={locale}
        />
        <div className="pin-head">
          <p className="pin-eyebrow">{ini.judul}</p>
          <h1 className="pin-h1">{s("mengajar.soal.judul")}</h1>
          <p className="pin-intro">{s("mengajar.soal.arti")}</p>
          <p className="pin-meta">{s("mengajar.soal.terkumpul")} · {n(bukti.sittings)}</p>
        </div>

        {lapGagal ? <BarisHasil nada="gagal">{s("galat.action_failed")}</BarisHasil> : null}
        {soal.length === 0 ? (
          <Kosong jenis="belum" kalimat={s("mengajar.soal.kosong")} />
        ) : (
          <ol className="pin-soal-kelas">
            {soal.map(({ soal: q, pilihan, perluBantuan }) => (
              <li key={q.item_id} className="pin-sec pin-soal-baris">
                {q.stimulus ? <p className="pin-meta"><TeksBaris teks={q.stimulus} /></p> : null}
                <p className="pin-soal-tanya"><TeksBaris teks={q.stem} /></p>
                <p className="pin-soal-tepat">
                  {n(q.right)} {s("mengajar.soal.dari")} {n(q.presented)} {s("mengajar.soal.tepat")}
                </p>
                <ul className="pin-soal-opsi">
                  {q.options.map((o) => (
                    <li key={o.label} className={o.is_key ? "pin-opsi-kunci" : undefined}>
                      <span>{o.label}. <TeksBaris teks={o.body} /></span>
                      {o.is_key ? <strong> · {s("mengajar.soal.kunci")}</strong> : null}
                      <span className="pin-num"> · {n(pilihan[o.label] ?? 0)} {s("mengajar.bukti.murid")}</span>
                    </li>
                  ))}
                </ul>
                {q.key_corrected ? (
                  <p className="pin-meta" data-kunci-diperbaiki="">
                    {isi(s("mengajar.soal.kunci_diperbaiki"), { asli: q.options.filter((o) => o.was_key).map((o) => o.label).join(", ") })}
                  </p>
                ) : null}
                {/* E7 (C-8, L-71): report a wrong key to the school administrator. Proposes no key, shows no content beyond what is above. */}
                {(() => {
                  const k = keadaanLapor.get(q.item_id);
                  const dari = soalDilapor === q.item_id ? lapor : undefined;
                  return (
                    <div id={`soal-${q.item_id}`} className="pin-meta" data-lapor-kunci={q.item_id}>
                      {dari === "ok" ? <BarisHasil nada="ok">{s("mengajar.kunci.lapor.terkirim")}</BarisHasil> : null}
                      {dari === "tidak_berwenang" ? <BarisHasil nada="gagal">{s(KUNCI_GALAT_LAPORAN.REPORT_NOT_ALLOWED!)}</BarisHasil> : null}
                      {dari === "batas" ? <BarisHasil nada="gagal">{s(KUNCI_GALAT_LAPORAN.REPORT_DAILY_CAP!)}</BarisHasil> : null}
                      {dari === "gagal" ? <BarisHasil nada="gagal">{s("galat.action_failed")}</BarisHasil> : null}
                      {k?.status ? (
                        <p data-lapor-status={k.status}>
                          <strong>{s(KUNCI_STATUS[k.status])}</strong>{" · "}
                          {k.status === "OPEN"
                            ? s(k.milik ? "mengajar.kunci.lapor.menunggu" : "mengajar.kunci.lapor.status.menunggu_pemilik")
                            : k.status === "PROPOSED"
                              ? s("mengajar.kunci.lapor.status.diusulkan")
                              : s(KUNCI_HASIL[k.kode ?? "OTHER"])}
                        </p>
                      ) : null}
                      {k && k.status !== "OPEN" && k.status !== "PROPOSED" ? (
                        <form action={laporKunciAksi} className="pin-form">
                          <p className="pin-ml">{s("mengajar.kunci.lapor")}</p>
                          <p>{s(k.milik ? "mengajar.kunci.lapor.arti" : "mengajar.kunci.lapor.arti.diterima")}</p>
                          <input type="hidden" name="kelas" value={id} />
                          <input type="hidden" name="penugasan" value={tugasId} />
                          <input type="hidden" name="item" value={q.item_id} />
                          <fieldset>
                            <legend>{s("mengajar.kunci.lapor.sebab")}</legend>
                            {SEBAB.map((x, i) => (
                              <label key={x} className="pin-check">
                                <input type="radio" name="sebab" value={x} required defaultChecked={i === 0} /> {s(KUNCI_SEBAB[x])}
                              </label>
                            ))}
                          </fieldset>
                          <label htmlFor={`lapor-catatan-${q.item_id}`}>{s("mengajar.kunci.lapor.catatan_arti")}</label>
                          <textarea id={`lapor-catatan-${q.item_id}`} name="catatan" className="pin-input" rows={3} maxLength={CATATAN_MAKS} />
                          <TombolKirim sibuk={s("tombol.memproses")} className="pin-btn">{s("mengajar.kunci.lapor.kirim")}</TombolKirim>
                        </form>
                      ) : null}
                    </div>
                  );
                })()}
                {/* F1-R1b (Sharon §3a.1; Daisy §6a, refined §1c): an answer in this view landed on a wrong option not linked to a misunderstanding */}
                {q.ada_tak_terkait ? <p className="pin-meta" data-tak-terkait="">{s("soal.tak_terkait")}</p> : null}
                {/* C2w (Daisy §5): under the question's evidence, after the distribution it explains */}
                <CatatanPeninjau s={s} mode="guru" item={q.item_id} label={q.options.map((o) => o.label)}
                  catatan={catatan.filter((c) => c.soal === q.item_id)} day={hari} />
                {perluBantuan.length === 0 ? (
                  <p className="pin-meta">{s("mengajar.soal.semua_tepat")}</p>
                ) : (
                  <div className="pin-soal-bantuan">
                    <p className="pin-ml">{s("mengajar.soal.bantuan")}</p>
                    <ul>
                      {perluBantuan.map((m) => (
                        <li key={m.nama}>{m.nama} · {m.pilihan ?? s("mengajar.soal.tidak_dijawab")}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}

        <KakiPintar />
      </main>
    </>
  );
}
