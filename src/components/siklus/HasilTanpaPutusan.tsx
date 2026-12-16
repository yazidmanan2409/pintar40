import Ikon from "@/components/Ikon";
import { format, t, type Locale, type Stage } from "@/lib/hle";
import type { KeadaanTanpaPutusan } from "@/lib/siklus";
import { isi } from "@/lib/isi";

/**
 * AR-C row 5b (C-R5-1; Sharon D5B-1, D5B-2; Daisy's words): A UJI PENGUASAAN THE RECORD DOES NOT COUNT SAYS SO, AND
 * NOTHING ELSE. Set aside by an integrity review (TIDAK_DIHITUNG, L-134: never why) or not an official sitting
 * (TANPA_HASIL_RESMI): the heading, its meaning, and «Kesempatan ke-{n}» alone (Daisy: no count, no retake line). The
 * database sends nothing more for these states, so there is nothing else to draw: no verdict, mark, figure or list.
 */
export default function HasilTanpaPutusan({ keadaan, percobaanKe, locale, stage }: { keadaan: KeadaanTanpaPutusan; percobaanKe: number | null | undefined; locale: Locale; stage?: Stage }) {
  const judul = keadaan === "TIDAK_DIHITUNG" ? "hasil.tidak_dihitung" : "hasil.tanpa_hasil_resmi";
  const arti = keadaan === "TIDAK_DIHITUNG" ? "hasil.tidak_dihitung_arti" : "hasil.tanpa_hasil_resmi_arti";
  return (
    <>
      <div className="pin-banner pin-target" role="status" data-keadaan={keadaan}>
        <Ikon nama="info" />
        <p><strong>{t(judul, "learner", { locale, stage })}</strong> {t(arti, "learner", { locale, stage })}</p>
      </div>
      {typeof percobaanKe === "number" ? (
        <p className="pin-meta" data-percobaan-ke="">{isi(t("hasil.percobaan_ke", "learner", { locale, stage }), { n: format.number(percobaanKe, locale) })}</p>
      ) : null}
    </>
  );
}
