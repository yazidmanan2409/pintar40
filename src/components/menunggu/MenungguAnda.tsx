import Link from "next/link";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import { kalimat, untuk, type BarisMenunggu, type Jenis } from "@/lib/menunggu";

/**
 * AR-D (C-4): «MENUNGGU ANDA», the one block, drawn the same on every surface that owns a decision.
 *
 *  - It draws what the reading `baris` holds, for the kinds this surface acts on (`jenis`; all of them when none is named),
 *    one row per kind, in the order the database gave (the longest wait first). Each row is one sentence with its count in
 *    it, and carries data-menunggu-jenis and data-n (the n the words say). Never a name, a reason, an id, the oldest wait or
 *    the school: the reading holds none of them.
 *  - Nothing waiting is said ONCE, here, in Daisy's one line (menunggu.kosong) — and only for a reading that arrived and held
 *    nothing of these kinds. A reading that failed (`baris` null) draws nothing at all, so «nothing waits» is never said
 *    over an error. A surface that has its own other things waiting (the Studio's buckets) passes `kosong={false}` and says
 *    its own line itself, from the same reading (garisKosong).
 *  - `tautan` is where a kind is acted on (rute(), from the places the reader holds), only where one of them serves the page;
 *    a row without one is text, with no link look.
 */
export default function MenungguAnda({
  baris, locale, persona = "educator", jenis, kosong = true, tautan, judulSebagai = "h2",
}: {
  baris: BarisMenunggu[] | null;
  locale: Locale;
  persona?: "educator" | "staff";
  jenis?: readonly Jenis[];
  kosong?: boolean;
  tautan?: Partial<Record<Jenis, string>>;
  /** the heading element, one level under the surface's own section heading where it sits inside one */
  judulSebagai?: "h2" | "h3";
}) {
  if (baris === null) return null;
  const s = (k: HleEvent) => t(k, persona, { locale });
  const rows = untuk(baris, jenis);
  const Judul = judulSebagai;
  if (rows.length === 0) {
    return kosong ? <p className="pin-empty" data-menunggu-kosong="">{s("menunggu.kosong")}</p> : null;
  }
  return (
    <section className="pin-sec pin-noprint" aria-labelledby="menunggu-anda-judul" data-menunggu-anda="">
      <Judul id="menunggu-anda-judul">{s("menunggu.judul")}</Judul>
      <ul className="pin-daftar-rapat">
        {rows.map((b) => {
          const kata = kalimat(b, s, locale);
          const ke = tautan?.[b.jenis];
          return (
            <li key={b.jenis} data-menunggu-jenis={b.jenis} data-n={b.n}>
              {/* the whole row is the one link, its own sentence the text, a chevron drawn at its end by the stylesheet; a row
                  with no route is the sentence alone, with none of that (Daisy, 02:46Z) */}
              {ke ? <Link className="pin-menunggu-tautan" href={ke}><span className="pin-menunggu-kata">{kata}</span></Link> : kata}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
