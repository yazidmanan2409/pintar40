"use client";
/**
 * What takes the place of the assessment page when its session has ended, or when the sitting is not the signed-in
 * person's (SESSION-ENDED-UNIT-SPEC §2). No question and no name. «Not yours» says the title and the way back only:
 * the counts, and the permission line, are the sitting's own learner's.
 */
import { useEffect, useRef } from "react";
import { format, type HleEvent, type Locale } from "@/lib/hle";
import { isi } from "@/lib/isi";
import { ALAMAT_MASUK_LAGI } from "@/lib/sesi-berakhir";

export default function PanelSesiBerakhir({ sebab, kata, locale, tertahan, takDisimpan, sudahSelesai, izin }: {
  sebab: "berakhir" | "bukan_milik";
  kata: (k: HleEvent) => string;
  locale: Locale;
  /** questions with an answer held on this device */
  tertahan: number;
  /** choices on screen never saved */
  takDisimpan: number;
  /** the page already knows the sitting is over, so a held answer can no longer be sent */
  sudahSelesai: boolean;
  /** whether continuing needs permission and may still be asked for */
  izin: boolean;
}) {
  const judul = useRef<HTMLHeadingElement>(null);
  useEffect(() => { judul.current?.focus(); }, [sebab]);
  const milik = sebab === "berakhir";
  return (
    <section className="pin-pending" role="status" data-pemain="" data-sesi-berakhir={sebab}>
      <h2 ref={judul} tabIndex={-1}>{kata("pengerjaan.berakhir.judul")}</h2>
      {milik && tertahan > 0 ? (
        <p data-belum-tersimpan={tertahan}>
          {isi(kata(sudahSelesai ? "pengerjaan.berakhir.terlambat" : "pengerjaan.berakhir.belum"), { n: format.number(tertahan, locale) })}
        </p>
      ) : null}
      {milik && takDisimpan > 0 ? <p data-tak-disimpan={takDisimpan}>{isi(kata("pengerjaan.berakhir.tak_disimpan"), { m: format.number(takDisimpan, locale) })}</p> : null}
      {milik ? <p>{kata("pengerjaan.berakhir.masuk")}</p> : null}
      {milik && izin ? <p data-perlu-izin="">{kata("pengerjaan.berakhir.izin")}</p> : null}
      <div className="pin-actions">
        {/* a full load with no `lanjut` (D-132(e)); not yours: the page is replaced, so «Back» never returns to it */}
        <a className="pin-btn pin-primary" href={ALAMAT_MASUK_LAGI} onClick={milik ? undefined : (e) => {
          e.preventDefault();
          window.location.replace(ALAMAT_MASUK_LAGI);
        }}>
          {kata("pengerjaan.berakhir.tombol")}
        </a>
      </div>
    </section>
  );
}
