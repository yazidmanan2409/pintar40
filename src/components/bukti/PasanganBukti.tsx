import { t, type HleEvent, type Locale } from "@/lib/hle";
import { nilaiMetrik } from "@/lib/nilai-metrik";
import { actionText } from "@/app/_intel";
import AngkaBerdiri from "./AngkaBerdiri";
import KartuKetiadaan from "./KartuKetiadaan";
import type { Envelope } from "./types";

/**
 * /mengajar/[kelas]/bukti: «Pemahaman» and «Kenaikan», side by side (W9: the same reading as /pimpinan's). Moved out of the
 * page so a test renders it (AR-D3). A figure absent for any reason goes to the evidence card; one withheld because a chapter
 * stands on more than one test draws its label only, and the line is drawn ONCE under the pair, not under each tile.
 */
export default function PasanganBukti({ paham, naik, minimum, locale = "id" }: {
  paham?: Envelope | null;
  naik?: Envelope | null;
  /** The catalogue's minimum per metric, for the `ok` envelope that does not carry one. */
  minimum: Readonly<Record<string, number | undefined>>;
  locale?: Locale;
}) {
  const s = (k: string) => t(k as HleEvent, "educator", { locale });
  function angka(e: Envelope | null | undefined, metric: string, nilai: (v: number) => string) {
    if (!e) return null;
    if (e.status !== "ok") return <KartuKetiadaan key={metric} entry={e} locale={locale} tanpaKalimat />;
    const v = typeof e.value === "number" ? e.value : Number(e.value);
    if (!Number.isFinite(v)) return <KartuKetiadaan key={metric} entry={{ ...e, status: "unavailable" }} locale={locale} />;
    return (
      <AngkaBerdiri
        key={metric}
        entry={{ ...e, needed: e.needed ?? minimum[metric] } as Envelope}
        value={nilai(v)}
        action={actionText(e as never, locale)}
        locale={locale}
      />
    );
  }
  return (
    <>
      <div className="pin-grid2">
        {angka(paham, "class.comprehension", (v) => nilaiMetrik("class.comprehension", v, locale))}
        {angka(naik, "class.net_gain", (v) => nilaiMetrik("class.net_gain", v, locale))}
      </div>
      {[paham, naik].some((e) => e?.withheld?.reason === "definitions") ? <p className="pin-ms" data-banyak-tes="">{s("laporan.kelas.banyak_tes")}</p> : null}
    </>
  );
}
