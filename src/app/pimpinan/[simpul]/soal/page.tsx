import Link from "next/link";
import Kosong from "@/components/Kosong";
import { t, format, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import * as pim from "@/lib/pimpinan";
import { potongId } from "@/lib/pengajar";
import { supabaseServer } from "@/lib/supabase/server";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import BarisHasil from "@/components/BarisHasil";
import TombolKirim from "@/components/TombolKirim";
import { BarisLingkup } from "@/components/bukti";
import { TeksBaris } from "@/components/teks/Teks";
import { judulHalaman } from "@/lib/judul-halaman";
import {
  CATATAN_MAKS, KUNCI_GALAT_LAPORAN, kodeLaporanDariGalat, KUNCI_HASIL, KUNCI_SEBAB, KUNCI_STATUS, POTONGAN_SAYA, SEBAB, type StatusLaporan, type Tutup,
} from "@/lib/laporan-kunci-kontrak";
import { laporKunciAksi } from "./laporan-kunci-aksi";
import { isi } from "@/lib/isi";

export const generateMetadata = judulHalaman("/pimpinan/[simpul]/soal");

export const dynamic = "force-dynamic";

/**
 * E7b — THE QUESTIONS A DEPARTMENT'S STUDENTS HAVE ANSWERED, AND THE WAY TO REPORT A KEY THAT LOOKS WRONG.
 *
 * For a head of department: the teacher's question card WITHOUT the learner part. Each question with its options and the key in force, how many
 * handed-in answer sheets met it, and, for the question this reader may report, the state of their school's report and the form. No learner
 * name, answer, count per option or score is read: `kunci_soal_lingkup` returns none, and this page has no other source.
 *
 * NOTHING HERE AUTHORISES. The node in the URL is never trusted: `simpulDalamLingkup` asks the database about it (management scope), and
 * `kunci_soal_lingkup` then asks the one head-of-department expression; a dean, a head of another department, a teacher and a stranger all
 * arrive at the same refusal page. The cursor is a keyset (`sesudah`) the database validates; `mulai` is only the number of the first heading
 * shown and is never read as a position.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KURSOR = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Opsi = { label: string; body: string; is_key: boolean };
type Soal = { item_id: string; stem: string; stimulus: string | null; options: Opsi[]; key_corrected: boolean; presented: number };
type Saya = { item: string; milik: boolean; status: StatusLaporan | null; kode: Tutup | null };

export default async function SoalSimpul({
  params,
  searchParams,
}: {
  params: Promise<{ simpul: string }>;
  searchParams: Promise<{ sesudah?: string; mulai?: string; buka?: string; lapor?: string; q?: string }>;
}) {
  const { simpul } = await params;
  const { sesudah, mulai: mulaiQ, buka, lapor, q: soalDilapor } = await searchParams;
  const locale = await currentLocale();
  const s = (k: string) => t(k as HleEvent, "staff", { locale });
  const n = (x: number) => format.number(x, locale);
  const penolakan = (
    <HalamanPenolakan messageKey="pimpinan.ditolak" persona="staff" locale={locale} backHref="/pimpinan" />
  );

  const node = await pim.simpulDalamLingkup(simpul);
  if (!node) return penolakan;
  const kursor = sesudah && KURSOR.test(sesudah) ? sesudah : null;
  const mulai = Math.min(Math.max(Number.parseInt(mulaiQ ?? "1", 10) || 1, 1), 999_000);
  const db = await supabaseServer();
  const { data, error } = await db.rpc("kunci_soal_lingkup", { p_node: node.id, p_after: kursor });
  // the same page for every refusal (a dean, a head of another department, a bad cursor): no reason is told. Any OTHER failure (the database's own
  // statement time limit on a very large page, a lost connection) is told as a failure with the way back, never as a refusal and never as an empty page
  if (error && kodeLaporanDariGalat(error) === "REPORT_NOT_ALLOWED") return penolakan;
  const hal = error ? null : (data as { questions: Soal[]; next: string | null });
  if (!hal) {
    return (
      <>
        <CangkangPengalaman locale={locale} kind="pimpinan" current="pimpinan" />
        <main id="isi" tabIndex={-1} className="pin-col" data-soal-lingkup="">
          <Link className="pin-back" href={`/pimpinan/${encodeURIComponent(node.id)}`}>← {s("pimpinan.soal.kembali")}</Link>
          <BarisHasil nada="gagal">{s("galat.action_failed")}</BarisHasil>
          <KakiPintar />
        </main>
      </>
    );
  }
  const soal = hal.questions;

  // the school's own state for these questions (E7): a piece whose read failed is NOT «no report»; its questions are offered no form
  const potongan = await Promise.all(potongId(soal.map((q) => q.item_id), POTONGAN_SAYA).map(async (potong) => {
    const r = await db.rpc("kunci_laporan_saya", { p_items: potong });
    return { gagal: !!r.error, baris: r.error ? [] : ((r.data ?? []) as Saya[]) };
  }));
  const lapGagal = potongan.some((p) => p.gagal);
  const keadaan = new Map(potongan.flatMap((p) => p.baris).map((r) => [r.item, r]));
  const dasar = `/pimpinan/${encodeURIComponent(node.id)}/soal`;
  const jejak = `${kursor ? `&sesudah=${kursor}` : ""}${mulai > 1 ? `&mulai=${mulai}` : ""}`;

  return (
    <>
      <CangkangPengalaman locale={locale} kind="pimpinan" current="pimpinan" />
      <main id="isi" tabIndex={-1} className="pin-col" data-soal-lingkup="">
        <Link className="pin-back" href={`/pimpinan/${encodeURIComponent(node.id)}`}>← {s("pimpinan.soal.kembali")}</Link>
        <BarisLingkup scope={{ path: [node.nama] }} locale={locale} />
        <div className="pin-head">
          <p className="pin-eyebrow">{s("pimpinan.soal.judul")}</p>
          <h1 className="pin-h1">{node.nama}</h1>
          <p className="pin-intro">{s("pimpinan.soal.arti")}</p>
          {soal.length > 0 ? (
            <p className="pin-meta" data-menampilkan="">
              {isi(s("pimpinan.soal.menampilkan"), { dari: n(mulai), sampai: n(mulai + soal.length - 1) })}
            </p>
          ) : null}
        </div>

        {lapGagal ? <BarisHasil nada="gagal">{s("galat.action_failed")}</BarisHasil> : null}
        {soal.length === 0 ? (
          <Kosong jenis="belum" kalimat={s("pimpinan.soal.kosong")} />
        ) : (
          <ol className="pin-soal-kelas" start={mulai}>
            {soal.map((q, i) => {
              const k = keadaan.get(q.item_id);
              const dari = soalDilapor === q.item_id ? lapor : undefined;
              const kepala = i === 0 ? "soal-h-awal" : `soal-h-${q.item_id}`;   // the first heading is where «next» lands and where focus moves
              const bisaLapor = !!k && k.status !== "OPEN" && k.status !== "PROPOSED";
              return (
                <li key={q.item_id} className="pin-sec pin-soal-baris">
                  <section aria-labelledby={kepala} id={`soal-${q.item_id}`} data-lapor-kunci={q.item_id}>
                    <h2 id={kepala} className="pin-ml" tabIndex={-1}>{isi(s("pimpinan.soal.nomor"), { n: n(mulai + i) })}</h2>
                    {q.stimulus ? <p className="pin-meta"><TeksBaris teks={q.stimulus} /></p> : null}
                    <p className="pin-soal-tanya"><TeksBaris teks={q.stem} /></p>
                    <p className="pin-meta">{isi(s(q.presented === 1 ? "pimpinan.soal.dikerjakan.satu" : "pimpinan.soal.dikerjakan.banyak"), { n: n(q.presented) })}</p>
                    <ul className="pin-soal-opsi">
                      {q.options.map((o) => (
                        <li key={o.label} className={o.is_key ? "pin-opsi-kunci" : undefined}>
                          <span>{o.label}. <TeksBaris teks={o.body} /></span>
                          {o.is_key ? <strong> · {s("mengajar.soal.kunci")}</strong> : null}
                        </li>
                      ))}
                    </ul>
                    {q.key_corrected ? <p className="pin-meta" data-kunci-diperbaiki="">{s("pimpinan.soal.kunci_diperbaiki")}</p> : null}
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
                    {bisaLapor && buka !== q.item_id ? (
                      <Link className="pin-btn" href={`${dasar}?buka=${q.item_id}${jejak}#soal-${q.item_id}`} aria-describedby={kepala}>
                        {s("mengajar.kunci.lapor")}
                      </Link>
                    ) : null}
                    {bisaLapor && buka === q.item_id ? (
                      <form action={laporKunciAksi} className="pin-form" id={`lapor-${q.item_id}`}>
                        <p>{s(k!.milik ? "mengajar.kunci.lapor.arti" : "mengajar.kunci.lapor.arti.diterima")}</p>
                        <input type="hidden" name="simpul" value={node.id} />
                        <input type="hidden" name="item" value={q.item_id} />
                        {kursor ? <input type="hidden" name="sesudah" value={kursor} /> : null}
                        {mulai > 1 ? <input type="hidden" name="mulai" value={mulai} /> : null}
                        <fieldset aria-describedby={kepala}>
                          <legend>{s("mengajar.kunci.lapor.sebab")}</legend>
                          {SEBAB.map((x, j) => (
                            <label key={x} className="pin-check">
                              <input type="radio" name="sebab" value={x} required defaultChecked={j === 0} /> {s(KUNCI_SEBAB[x])}
                            </label>
                          ))}
                          <label htmlFor={`lapor-catatan-${q.item_id}`}>{s("mengajar.kunci.lapor.catatan_arti")}</label>
                          <textarea id={`lapor-catatan-${q.item_id}`} name="catatan" className="pin-input" rows={3} maxLength={CATATAN_MAKS} />
                        </fieldset>
                        <TombolKirim sibuk={s("tombol.memproses")} className="pin-btn">{s("mengajar.kunci.lapor.kirim")}</TombolKirim>
                      </form>
                    ) : null}
                  </section>
                </li>
              );
            })}
          </ol>
        )}
        {hal.next && UUID.test(hal.next) ? (
          <p>
            <Link className="pin-btn" href={`${dasar}?sesudah=${hal.next}&mulai=${mulai + soal.length}#soal-h-awal`}>
              {s("pimpinan.soal.berikutnya")}
            </Link>
          </p>
        ) : null}
        <KakiPintar />
      </main>
    </>
  );
}
