import { t, type HleEvent, type Locale } from "@/lib/hle";
import { tampilPintarId } from "@/lib/aktivasi-kontrak";
import { urutKonteksKartu } from "@/lib/kartu-pintar";
import KartuPintar from "@/components/kartu/KartuPintar";
import type { DataKartu } from "./kontrak";

/**
 * A STAFF MEMBER'S PINTAR IDENTITY, AS THEY SEE IT (DAISY-20): the welcome at
 * the end of activation and Akun saya draw the same panel from the same data
 * (BOB-26 §4, `GET /api/akun/kartu`).
 *
 * - The name is the current canonical name (D-077(6)).
 * - The PINTAR ID is shown 4 + 4 and is not a secret (IDENTITY-4.0 §4); it is
 *   one text node, so a copy gives «A14C D7ST» as displayed.
 * - The QR encodes `tautanId`, a pointer to the public ID page and never a
 *   credential (IDENTITY-4.0 §1). It is drawn inline, as the certificate's is,
 *   so nothing about the person leaves the page as an image request.
 * - The context lines are read at render time from current role assignments
 *   (D-059): a statement of where the person works, never an authority. The
 *   platform role has no school.
 *
 * STAFF ONLY (C17). Nothing calls this for a learner: the wizard shows it only
 * when the route said `staf`, and Akun saya refuses a reader with no staff role
 * before it asks for any data.
 *
 * W3.20 (DAISY-24): the panel IS the PINTAR Digital Card now, front and back
 * (src/components/kartu/KartuPintar.tsx, the frozen design), with the one line
 * of what the ID means beneath it.
 *
 * DC-10: the card's own letters are smaller than 12 px on a phone (an accepted exception), so every fact on it is also
 * ordinary text beneath it, in the card's order and the page's language. The card is then hidden from assistive
 * technology, so each fact is heard once; on paper the card alone is printed.
 */
export default function IdentitasSaya({ locale, kartu }: { locale: Locale; kartu: DataKartu }) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  return (
    <section className="pin-idn" aria-label={s("akun.id")}>
      <div aria-hidden="true"><KartuPintar locale={locale} kartu={kartu} /></div>
      <ul className="pin-idn-fakta pin-noprint">
        <li><strong>{kartu.nama}</strong></li>
        <li>{tampilPintarId(kartu.pintarId)}</li>
        {urutKonteksKartu(kartu.konteks).map((k, i) => <li key={i}>{[s(`role.${k.peran}` as HleEvent), k.institusi].filter(Boolean).join(" · ")}</li>)}
        <li>{s("akun.kartu.petunjuk")}</li>
        <li>pintarselalu.com</li>
      </ul>
      <p className="pin-meta">{s("akun.id_arti")}</p>
    </section>
  );
}
