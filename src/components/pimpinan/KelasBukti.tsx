import Link from "next/link";
import Ikon from "@/components/Ikon";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import { berstruktur, nilaiMetrik } from "@/lib/nilai-metrik";
import NilaiLaporan from "@/components/bukti/NilaiLaporan";
import AngkaTerkelola from "@/components/pimpinan/AngkaTerkelola";
import { BelumDapat, KartuKetiadaan, tertahanBelumCukup, type Envelope } from "@/components/bukti";

/**
 * One class of /pimpinan «Per kelas», as a leader reads it (DAISY-07; S2b, spec row 4; Bob's ruling on the roster line, S2B-J6).
 * The cell is made of the class's EVIDENCE alone: its tag, its figures, the withheld ones said as the one phrase. It takes no roster size and draws none: next to a
 * withheld result a class's size would let the reader infer the cause (3 against a minimum of 5 is «too few»), which is the cause the owner's rule bans on a leader's
 * surface. The roster stays where it is an administrative fact (Pendataan, the class administration pages).
 */
export default function KelasBukti({ kelas, bk, locale }: { kelas: { id: string; nama: string }; bk: readonly Envelope[]; locale: Locale }) {
  const s = (k: string) => t(k as HleEvent, "staff", { locale });
  // Daisy (9 Nov): «Ada angka» means a performance figure is shown
  const ada = bk.filter((e) => e.status === "ok" && e.metric_id !== "class.participants");
  return (
    <details key={kelas.id} className="pin-kelas-bukti">
      <summary>
        <span className="pin-kelas-nama">{kelas.nama}</span>
        <span className="pin-kelas-tanda">
          {/* S2b (Pete, row 4): zero sittings and below the minimum are the same cell for a leader: the phrase alone */}
          {s(bk.length === 0 ? "laporan.metrik.bukan_untuk_anda" : ada.length > 0 ? "pimpinan.kelas.ada" : "laporan.belum_dapat_disimpulkan")}
        </span>
        <Ikon nama="chevron-down" kelas="pin-chevron" />
      </summary>
      {bk.length > 0 ? (
        <div className="pin-kelas-isi">
          {ada.length > 0 ? (
            <div className="pin-grid2">
              {ada.map((e, i) => (
                <AngkaTerkelola key={e.metric_id ?? `angka-${i}`} entry={e} value={nilaiMetrik(e.metric_id, e.value, locale)}
                  rincian={berstruktur(e.value) ? <NilaiLaporan entry={e} locale={locale} persona="staff" /> : undefined} locale={locale} />
              ))}
            </div>
          ) : null}
          {/* S2b: a leader's class view carries no count, the Dekan's included: the phrase alone, said once for the block */}
          <BelumDapat entries={[...bk]} locale={locale} persona="staff" />
          {bk.filter((e) => e.status !== "ok" && !tertahanBelumCukup(e)).map((e, i) => (
            <KartuKetiadaan key={e.metric_id ?? `absen-${i}`} entry={e} locale={locale} persona="staff" />
          ))}
          <Link className="pin-btn pin-quiet" href={`/edukator/ringkasan?kelas=${encodeURIComponent(kelas.id)}&dari=pimpinan`}>
            {s("pimpinan.laporan.kelas")}
          </Link>
        </div>
      ) : null}
    </details>
  );
}
