import type { CSSProperties } from "react";
import { format, t, type HleEvent, type Locale, type Stage } from "@/lib/hle";
import { isi } from "@/lib/isi";

/**
 * TallyTepat — BLOCK 02, THE TALLY ON THE LEARNER'S OWN RESULT (S3b; design record blok/02-kotak-dan-titik.md; Daisy's S3B-KATA.md §2).
 *
 * The sentence first («{n} dari {m} soal dijawab tepat.»), then at most ONE decorative bar (aria-hidden, no role: the sentence is the one accessible name; no row of boxes, no meter, no
 * progress role), then the attempt line («Kesempatan ke-{n}. Ini jumlah keseluruhan, bukan hasil tiap soal.»). COUNTS ONLY: the component receives two numbers and an ordinal; it has nowhere
 * to receive which question (a certifying sitting shows counts only, ruling 74 / O-7). It adds no figure the learner did not already hold and reads nothing: it draws what the page passes. The bar carries the two counts as custom properties and the stylesheet does the division, so no percentage is written into the page (ruling 74: counts only; C1W-J01 reads the page for any «%»).
 */
export default function TallyTepat({ benar, total, percobaanKe, locale, stage, className }: { benar: number; total: number; percobaanKe: number | null; locale: Locale; stage?: Stage; className?: string }) {
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });
  return (
    <div className={className ? `pin-tally ${className}` : "pin-tally"} data-hitungan="">
      <p className="pin-tally-kalimat pin-num">{isi(s("hasil.tepat_dari"), { n: format.number(benar, locale), m: format.number(total, locale) })}</p>
      <div className="pin-tally-batang" data-tally-batang="" aria-hidden="true"><span style={{ "--benar": benar, "--total": total } as CSSProperties} /></div>
      {typeof percobaanKe === "number" ? <p className="pin-meta pin-tally-catatan" data-percobaan-ke="">{isi(s("hasil.tepat_dari.catatan"), { n: format.number(percobaanKe, locale) })}</p> : null}
    </div>
  );
}
