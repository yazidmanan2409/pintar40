import BarisTautan from "@/components/blok/BarisTautan";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import type { ReactNode } from "react";
import { kalimat, untuk, type BarisMenunggu, type Jenis, type JenisAdmin } from "@/lib/menunggu";

/**
 * AR-D (C-4): «MENUNGGU ANDA», the one block, drawn the same on every surface that owns a decision.
 *
 *  - It draws what the reading `baris` holds, for the kinds this surface acts on (`jenis`; all of them when none is named),
 *    one row per kind, in the order the database gave (the longest wait first). Each row is one sentence with its count in
 *    it, and carries data-menunggu-jenis and data-n (the n the words say). Never a name, a reason, an id, the oldest wait or
 *    the school: the reading holds none of them.
 *  - ONE SHAPE on every surface (Daisy M1, 03:18Z): the label is the one small uppercase eyebrow whatever heading level the page needs,
 *    the rows have one spacing and the block one gap after it. Where the surface's own count line already says «menunggu Anda»
 *    (/pimpinan) the label is left out (`tanpaJudul`) and the section is named for a screen reader instead.
 *  - Nothing waiting is said ONCE, here, in Daisy's one line (menunggu.kosong) — and only for a reading that arrived and held
 *    nothing of these kinds. A reading that failed (`baris` null) draws nothing at all, so «nothing waits» is never said
 *    over an error. A surface that has its own other things waiting (the Studio's buckets) passes `kosong={false}` and says
 *    its own line itself, from the same reading (garisKosong).
 *  - `tautan` is where a kind is acted on (rute(), from the places the reader holds), only where one of them serves the page;
 *    a row without one is text, with no link look.
 */
export default function MenungguAnda({
  baris, locale, persona = "educator", jenis, kosong = true, tautan, bawah, judulSebagai = "h2", tanpaJudul = false,
}: {
  baris: BarisMenunggu[] | null;
  locale: Locale;
  persona?: "educator" | "staff";
  jenis?: readonly (Jenis | JenisAdmin)[];
  kosong?: boolean;
  tautan?: Partial<Record<Jenis | JenisAdmin, string>>;
  /** D2: what a row says under its sentence, the page's own words unchanged (a reason line, the account reasons): never a name or an id */
  bawah?: Partial<Record<Jenis | JenisAdmin, ReactNode>>;
  /** the heading element, one level under the surface's own section heading where it sits inside one */
  judulSebagai?: "h2" | "h3";
  /** the label is not drawn where the surface's own line above already says «menunggu Anda» (/pimpinan's count); the section keeps its name */
  tanpaJudul?: boolean;
}) {
  if (baris === null) return null;
  const s = (k: HleEvent) => t(k, persona, { locale });
  const rows = untuk(baris, jenis);
  const Judul = judulSebagai;
  if (rows.length === 0) {
    return kosong ? <p className="pin-empty" data-menunggu-kosong="">{s("menunggu.kosong")}</p> : null;
  }
  return (
    <section className="pin-sec pin-noprint" data-menunggu-anda=""
      {...(tanpaJudul ? { "aria-label": s("menunggu.judul"), "data-tanpa-judul": "" } : { "aria-labelledby": "menunggu-anda-judul" })}>
      {tanpaJudul ? null : <Judul id="menunggu-anda-judul" className="pin-menunggu-judul">{s("menunggu.judul")}</Judul>}
      <ul className="pin-daftar-rapat">
        {rows.map((b) => {
          const kata = kalimat(b, s, locale);
          const ke = tautan?.[b.jenis];
          return (
            <li key={b.jenis} data-menunggu-jenis={b.jenis} data-n={b.n}>
              {/* D2: the row is D1's row-link, the one primitive (whole row one link, 44 px, the chevron at the right edge and hidden from
                  assistive technology, a ring inside the row); a row with no route is plain text, with none of that (BarisTautan) */}
              <BarisTautan href={ke ?? null}>{kata}</BarisTautan>
              {bawah?.[b.jenis] ?? null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
