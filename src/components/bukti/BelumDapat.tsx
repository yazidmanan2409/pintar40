import { t, type HleEvent, type Locale } from "@/lib/hle";
import type { Envelope } from "./types";
import { variantOf } from "./KartuKetiadaan";
import { labelMetrik } from "./label";

/**
 * S2b (spec docs/post-4.1/S2B-SPEC.md row 3; Pete, Daisy, Sharon): «CANNOT BE CONCLUDED YET», SAID ONCE PER BLOCK.
 *
 * A leader's block of figures that are withheld for too few learners (or because a smaller part could be worked out from them)
 * draws ONE neutral sentence after the block's heading, then each such figure as its name and the one phrase, alone: no count of
 * learners, no «how many more», no reason. A figure that is not shown must not be inferable from how many sat it, so nothing
 * here carries a number, a class, a learner, an objective or an event. The sentence is true of every such block and so is the
 * same for every cause.
 *
 * Only what the leader's absence cards said identically for «not enough yet» is taken here. A refusal («not for you»), a replaced
 * measure, a figure still being calculated, and a figure withheld because it stands on more than one test keep their own cards
 * (KartuKetiadaan), which say different facts. Nothing is drawn when nothing is withheld.
 */
export function tertahanBelumCukup(e: Envelope): boolean {
  return variantOf(e) === "belum_cukup" && e.withheld?.reason !== "definitions" && e.withheld?.reason !== "not_applicable";
}

export default function BelumDapat({ entries, locale = "id", persona = "staff" }: {
  entries: Envelope[];
  locale?: Locale;
  persona?: "educator" | "staff";
}) {
  const baris = entries.filter(tertahanBelumCukup);
  if (baris.length === 0) return null;
  const s = (k: string) => t(k as HleEvent, persona, { locale });
  return (
    <div className="pin-belum-dapat" data-blok-belum="">
      <p className="pin-meta" data-blok-kalimat="">{s("laporan.belum_dapat_disimpulkan.blok")}</p>
      <ul className="pin-lap-baris">
        {baris.map((e, i) => (
          <li key={e.metric_id ?? i} data-baris-tujuan="" data-belum-dapat="">
            <span>{sambungFrasa(labelMetrik(e, persona, locale), s("laporan.belum_dapat_disimpulkan"))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** S2b (W1, Daisy's join rule): a withheld row is its name and the phrase. The name is trimmed; if it already ends in . ! ? or … the phrase follows after one space, otherwise after «. ». */
export function sambungFrasa(nama: string, frasa: string): string {
  const n = nama.trimEnd();
  return /[.!?…]$/.test(n) ? `${n} ${frasa}` : `${n}. ${frasa}`;
}
