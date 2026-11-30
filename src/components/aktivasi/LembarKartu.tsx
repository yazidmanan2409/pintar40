"use client";

import { t, type HleEvent, type Locale } from "@/lib/hle";
import BarisHasil from "@/components/BarisHasil";
import Ikon from "@/components/Ikon";
import { KeMasuk } from "./HasilAktivasi";
import { alamatMasuk } from "./alamat";

export type KartuCetak = { nama: string; nomorInduk: string; card: string; pin: string; kelas?: string };

/**
 * M7 (D-085) — A CLASS'S CARDS AS A PRACTICAL PRINTABLE SET.
 *
 * One card per learner: the name, the school's number for them, the card
 * number, the PIN, and where to sign in. No photo (T4). The PINs exist here and
 * on the paper only: they came back once from `/api/akun/aktivasi` and PINTAR
 * keeps none, so the screen says to print or write them down now. AR-B L-142: a
 * single card from a person's row comes here too; the row itself shows no PIN. Printing
 * shows this sheet alone (experience.css), two cards across, none split.
 *
 * A learner whose card was not made is named with the sentence for that path,
 * on screen only; their own row on Aktivasi stays, so they can be done singly.
 */
export default function LembarKartu({ locale, kelas, kartu, gagal, semuaBerkartu = false }: {
  locale: Locale;
  /** The run's classes; empty for a sheet of single cards. */
  kelas: string;
  kartu: KartuCetak[];
  gagal: Array<{ nama: string; kunci: HleEvent }>;
  /** AR-B L-142: the run's classes no longer wait for anyone (the page's counts, refreshed after the run). */
  semuaBerkartu?: boolean;
}) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  const alamat = alamatMasuk();
  return (
    <section className="pin-akt-lembar" aria-labelledby="pin-akt-lembar-judul">
      <h2 id="pin-akt-lembar-judul">{s("aktivasi.kelas.lembar")}{kelas ? <> · {kelas}</> : null}</h2>
      {kartu.length > 0 ? (
        <>
          <div className="pin-noprint">
            {/* AR-B L-142 (Daisy's ARB-KATA; her verdict 93b5cc38): the once-only warning stands here, where the PINs are,
                as a caution in the page's attention style, never a success with ✓ */}
            <div className="pin-perhatian" role="status" data-lembar-sekali="">
              <Ikon nama="triangle-alert" kelas="pin-perhatian-ikon" />
              <p className="pin-what">{s("aktivasi.lembar.sekali")}</p>
            </div>
            {semuaBerkartu ? <p className="pin-meta" data-semua-berkartu="">{s("aktivasi.kelas.semua_berkartu")}</p> : null}
            <div className="pin-actions">
              <button type="button" className="pin-btn pin-primary" onClick={() => window.print()}>
                {s("aktivasi.kelas.cetak")}
              </button>
            </div>
          </div>
          <p className="pin-meta"><KeMasuk s={s} sebelum="aktivasi.kartu_arti" sesudah="aktivasi.kartu_arti.lalu" /></p>
          <ul className="pin-grid2 pin-akt-kartu-set">
            {kartu.map((k) => (
              <li key={k.card} className="pin-akt-kartu">
                <p><strong>{k.nama}</strong> · <span className="pin-num">{k.nomorInduk}</span>{k.kelas ? <> · {k.kelas}</> : null}</p>
                <dl className="pin-akt-kartu-isi">
                  <div><dt>{s("aktivasi.kelas.nomor")}</dt><dd className="pin-num">{k.card}</dd></div>
                  <div><dt>PIN</dt><dd className="pin-num">{k.pin}</dd></div>
                </dl>
                <p className="pin-meta">{alamat ?? s("aktivasi.halaman_masuk")}</p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {gagal.length > 0 ? (
        <div className="pin-noprint">
          <BarisHasil nada="gagal">{s("aktivasi.kelas.belum")}</BarisHasil>
          <ul className="pin-akt-gagal">
            {gagal.map((g, i) => (
              <li key={`${g.nama}-${i}`}><strong>{g.nama}</strong>: {s(g.kunci)}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
