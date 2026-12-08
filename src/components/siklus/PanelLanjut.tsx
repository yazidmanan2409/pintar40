import Link from "next/link";
import { t, format, type HleEvent, type Locale, type Persona } from "@/lib/hle";
import { artiKey, kataPanel, type KeadaanTanpaPutusan, type Posisi, type Putusan } from "@/lib/siklus";
import JejakSiklus from "./JejakSiklus";

/**
 * THE ONE THING, on the learning home: where the learner is in the cycle that
 * leads, and the action that continues it.
 *
 * DAISY-26 (UX-21). One button per destination, each named for where it goes
 * (`labelTujuan`). The second button opens the assignment's own page, with all
 * five steps, the reading map and the lessons, and it is shown only when the
 * first button goes somewhere else. The eyebrow names the panel, not a button.
 */
export default function PanelLanjut({
  subjek,
  judul,
  posisi,
  aksi: aksiLangkah,
  ringkasan,
  locale,
  persona,
  catatan = null,
  tanpaPutusan = null,
  target = null,
}: {
  subjek: string;
  judul: string;
  posisi: Posisi;
  /** The step's own destination and what its button says. */
  aksi: { href: string; labelKey: HleEvent; label?: string } | null;
  /** A1: what the chapter's sitting adds (held, not counted, ended at its deadline, one more attempt); never a reason */
  catatan?: string | null;
  /** The assignment's own page. */
  ringkasan: string;
  locale: Locale;
  persona: Persona;
  /** AR-C row 5b, Daisy R5-D: the chapter's Uji Penguasaan in force is not counted or not official: its heading and line, «Lihat semua langkah» alone */
  tanpaPutusan?: KeadaanTanpaPutusan | null;
  /** AR-E (E1): the chapter's verdict, said beside «Selesai» exactly as the chapter card says it */
  target?: Putusan | null;
}) {
  const s = (k: HleEvent) => t(k, persona, { locale });
  const kata = kataPanel(posisi, tanpaPutusan);
  // AR-C row 5b, Daisy R5-D: a chapter not counted offers no step of its own, only «Lihat semua langkah»
  const aksi = tanpaPutusan ? null : aksiLangkah;
  return (
    <section className="pin-lanjut">
      <p className="pin-eyebrow">{s("siklus.panel.eyebrow")}</p>
      <p className="pin-where">
        {subjek} · {judul}
      </p>
      <h2>
        {s(kata.judul as HleEvent)}
        {!tanpaPutusan && posisi.langkah === "HASIL" && target ? ` · ${s(`siklus.putusan.${target}` as HleEvent)}` : ""}
        {!tanpaPutusan && posisi.langkah === "PELAJARAN" && posisi.pelajaranTotal > 0
          ? ` — ${format.number(posisi.pelajaranSelesai, locale)} ${s("siklus.dari")} ${format.number(posisi.pelajaranTotal, locale)} ${s("siklus.selesai_n")}`
          : ""}
      </h2>
      {artiKey(posisi) ? <p className="pin-sub" data-arti-langkah="">{s(artiKey(posisi) as HleEvent)}</p> : null}
      {tanpaPutusan && kata.arti ? <p className="pin-sub" data-keadaan={tanpaPutusan}>{s(kata.arti as HleEvent)}</p> : null}
      <JejakSiklus posisi={posisi} locale={locale} />
      {catatan && !tanpaPutusan ? <p data-catatan-bab="">{catatan}</p> : null}
      <div className="pin-actions">
        {aksi ? (
          <Link className="pin-btn pin-primary" href={aksi.href}>
            {aksi.label ?? s(aksi.labelKey)}
          </Link>
        ) : null}
        {aksi?.href !== ringkasan ? (
          <Link className="pin-btn" href={ringkasan}>
            {s("siklus.lihat_langkah")}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
