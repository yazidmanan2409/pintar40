import Ikon from "@/components/Ikon";
import { t, type HleEvent, type Locale, type Stage } from "@/lib/hle";

/**
 * SyaratLulus — BLOCK 05, THE TWO PASS CONDITIONS AND WHICH ARE MET (S3b; design record blok/05-syarat-lulus.md; Daisy's S3B-KATA.md §1).
 *
 * One row per condition that is READ: its title (the same words met or not), then its state in words («Terpenuhi.» / «Belum terpenuhi.»), then, only when unmet, the one line of what is still
 * to do, open by default (plain text, never a closed disclosure). Above the rows, when both conditions are read and at least one is unmet, the aggregate sentence («Satu dari dua syarat belum
 * terpenuhi.» / «Dua syarat belum terpenuhi.»). The mark at the left is decoration, hidden from assistive technology: met is a filled circle with a check, unmet is an ink ring, never amber and
 * never a «!» (on a learner's result a warning sign reads as an alarm). The words carry the state; nothing is told by colour or mark alone.
 *
 * THE GATE IS A BOOLEAN (Sharon, ruling 74 / O-7): `gerbang` is yes or no (null: not read, and then nothing is claimed and no row is drawn); the component has nowhere to receive how many
 * important questions were missed or which. It holds no word of its own (the words are keys), tracks nothing, fetches nothing and writes nothing; its rows are not interactive.
 */
export default function SyaratLulus({ persen, gerbang, locale, stage }: { persen: boolean | null; gerbang: boolean | null; locale: Locale; stage?: Stage }) {
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });
  const baris: Array<{ nama: "persen" | "gerbang"; ok: boolean; judul: HleEvent; arti: HleEvent }> = [];
  if (persen !== null) baris.push({ nama: "persen", ok: persen, judul: "hasil.syarat.persen", arti: "hasil.syarat.persen_belum_arti" });
  if (gerbang !== null) baris.push({ nama: "gerbang", ok: gerbang, judul: "hasil.syarat.gerbang", arti: "hasil.syarat.gerbang_belum_arti" });
  if (baris.length === 0) return null;
  const belum = baris.filter((b) => !b.ok).length;
  const ringkas = baris.length === 2 && belum === 1 ? s("hasil.syarat.satu_belum") : baris.length === 2 && belum === 2 ? s("hasil.syarat.dua_belum") : null;
  return (
    <div className="pin-syarat" data-syarat-lulus="">
      {ringkas ? <p className="pin-syarat-ringkas" data-syarat-ringkas="">{ringkas}</p> : null}
      <ul className="pin-syarat-daftar">
        {baris.map((b) => (
          <li key={b.nama} className="pin-syarat-baris" data-syarat={b.nama}>
            <span className="pin-syarat-tanda" data-tanda={b.ok ? "terpenuhi" : "belum"} aria-hidden="true">{b.ok ? <Ikon nama="check" /> : null}</span>
            <span className="pin-syarat-isi">
              <span className="pin-syarat-judul">{s(b.judul)}</span>{" "}
              <span className="pin-syarat-keadaan">{s(b.ok ? "hasil.syarat.terpenuhi" : "hasil.syarat.belum")}</span>
              {b.ok ? null : <span className="pin-syarat-arti">{" "}{s(b.arti)}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
