"use client";

import Link from "next/link";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import type { Penugasan } from "@/lib/pengajar";
import { kunciKodePengerjaan, kodePengerjaanDari } from "@/lib/pengerjaan-kontrak";
import { idBidang, idGalat } from "@/lib/bentuk";
import { isi } from "@/lib/isi";
import { bagianJakarta, geserZona, kataZona } from "@/lib/tanggal";
import { ubahJadwalAksi } from "@/app/mengajar/pengerjaan-aksi";
import TombolKirim from "@/components/TombolKirim";
import BarisHasil from "@/components/BarisHasil";
import FokusPanel from "@/components/FokusPanel";
import GarisBidang from "@/components/bentuk/GarisBidang";
import { useBentuk } from "@/components/bentuk/useBentuk";
import TanggalDenganGema from "@/components/bentuk/TanggalDenganGema";

/**
 * A1 «Ubah jadwal» on the class page, opened from one material's row beside «Akhiri atau tarik» (Daisy,
 * TINJAUAN-A1-C1W Q4; the approved page: "new open and close times"). The lesson's own window, a date AND a time each,
 * on the school's own clock (the label names its zone, «Mulai (WITA)»; the echo says it back), with a reason;
 * the database changes the lesson's dates and its assessments' together and records before and after
 * (ubah_jadwal_penugasan). A student already working keeps their own deadline, and the panel says so before the act.
 *
 * AR-F (F1): THE ONE FORM THE SHARED FOUNDATION IS SHOWN ON (L-120). The browser's bubble no longer blocks the send (`noValidate`; `required`
 * and the lengths stay as the field's own words): the form is posted whatever is in it, the server action decides, and a refusal comes back
 * as state, not a redirect: its sentence by the field it is about (announced, the field marked), the values typed given back, focus moved
 * once. A refusal about no one field is the one line at the top. No check lives here.
 */
export default function UbahJadwal({ kelasId, kelasNama, tugas, zona, locale }: {
  /** A2a: the class's name, for the stopped-class refusal («Kelas {kelas} …») */
  kelasNama?: string;
  kelasId: string;
  tugas: Penugasan;
  zona: string | null;
  locale: Locale;
}) {
  const s = (k: HleEvent) => t(k, "educator", { locale });
  const kursus = tugas.kursus || s("mengajar.akhiri.tanpa_judul");
  // an instant as the school's clock writes it in a datetime-local field (yyyy-mm-ddThh:mm)
  const waktu = (v: string | Date | null) => {
    const p = bagianJakarta(v, geserZona(zona));
    const d2 = (n: number | null) => String(n ?? 0).padStart(2, "0");
    return p ? `${p.tahun}-${d2(p.bulan)}-${d2(p.hari)}T${d2(p.jam)}:${d2(p.menit)}` : "";
  };
  const kini = waktu(new Date());
  const kata = kataZona(zona);
  const kalimat = (kode: string) => {
    const k = kodePengerjaanDari(kode);
    return k ? isi(s(kunciKodePengerjaan(k)), { kelas: kelasNama ?? "" }) : s("pengerjaan.galat.sitting_failed");
  };
  const b = useBentuk(ubahJadwalAksi, "jadwal", kalimat);
  const putaran = b.nomor;
  return (
    <form id="jadwal" action={b.kirim} noValidate className="pin-sec pin-ulang pin-akhiri" data-jadwal={tugas.id} aria-labelledby="pin-jadwal-judul" tabIndex={-1}>
      <FokusPanel id="jadwal" kunci={tugas.id} />
      <input type="hidden" name="kelas" value={kelasId} />
      <input type="hidden" name="penugasan" value={tugas.id} />
      <h2 id="pin-jadwal-judul">{isi(s("jadwal.judul"), { kursus })}</h2>
      <p className="pin-sub">{s("jadwal.catatan")}</p>
      {b.umum ? <BarisHasil key={putaran} nada="gagal" id={idGalat("jadwal", null)} fokus>{b.umum}</BarisHasil> : null}
      <div className="pin-isian">
        <label htmlFor="jadwal-mulai">{isi(s("jadwal.mulai"), { zona: kata })}</label>
        <TanggalDenganGema key={`mulai${putaran}`} jenis="datetime-local" id={idBidang("jadwal", "mulai")} name="mulai" required defaultValue={b.nilai("mulai", waktu(tugas.mulai) || kini)} galat={b.galat("mulai")} locale={locale} untuk="educator" zona={zona} />
      </div>
      <div className="pin-isian">
        <label htmlFor="jadwal-sampai">{isi(s("jadwal.sampai"), { zona: kata })}</label>
        <TanggalDenganGema key={`sampai${putaran}`} jenis="datetime-local" id={idBidang("jadwal", "sampai")} name="sampai" min={kini} defaultValue={b.nilai("sampai", waktu(tugas.sampai))} galat={b.galat("sampai")} keterangan="jadwal-sampai-arti" kosong={s("mengajar.siap.sampai.kosong")} locale={locale} untuk="educator" zona={zona} />
        <p id="jadwal-sampai-arti" className="pin-hint">{s("jadwal.sampai.arti")}</p>
      </div>
      <div className="pin-isian">
        <label htmlFor="jadwal-alasan">{s("mengajar.akhiri.alasan")}</label>
        <textarea key={`alasan${putaran}`} id={idBidang("jadwal", "alasan")} name="alasan" className="pin-input" rows={3} minLength={10} maxLength={300} required defaultValue={b.nilai("alasan")} {...b.sifat("alasan", "jadwal-alasan-arti")} />
        <p id="jadwal-alasan-arti" className="pin-hint">{s("mengajar.akhiri.alasan.arti")}</p>
        {b.galat("alasan") ? <GarisBidang key={putaran} id={idGalat("jadwal", "alasan")}>{b.galat("alasan")}</GarisBidang> : null}
      </div>
      <div className="pin-actions">
        <TombolKirim className="pin-btn pin-primary" sibuk={s("tombol.menyimpan")}>{s("jadwal.tombol")}</TombolKirim>
        <Link className="pin-btn pin-quiet" href={`/mengajar/${encodeURIComponent(kelasId)}#materi`}>{s("mengajar.akhiri.tutup")}</Link>
      </div>
    </form>
  );
}
