"use client";

import { useEffect, useRef, useState } from "react";
import { t, type Locale } from "@/lib/hle";
import TombolKirim from "@/components/TombolKirim";
import FormAksi, { TeksAksi, type HasilForm } from "@/components/bentuk/FormAksi";
import { cabutSertifikatAksi } from "@/app/konfigurasi/sertifikat/actions";
import { isi } from "@/lib/isi";

/**
 * W2.5 (Batch 5; CR-05): «CABUT SERTIFIKAT», as Daisy rules a consequential act that needs a reason (components/
 * Confirmation; 11-validation §3 GQ5): a form in the page, never the Dialog. Set it up (the reason), see what will
 * happen, then do it: «Lanjutkan» changes nothing, it puts the confirmation in the place of the action area. The
 * destructive form: the panel's edge and the act's button are status-blocked, the button names the act with the
 * certificate's number, focus starts on «Batal», and the panel says what stays safe. The database decides
 * (revoke_certificate); the answer is said under the form after the page returns.
 *
 * S3b (spec row 9; Sharon's ruling S3B-FORMS-DESIGN-RULING): ON THE SHARED FORM WRAPPER. The form is FormAksi (noValidate: the server action decides, the browser's bubble no longer blocks the send) and the reason
 * is TeksAksi, so a refusal about the reason is said BY THE FIELD (announced, the field marked invalid) from `hasil`, and what was typed comes back from the tab's own storage (SimpanIsian, mounted by the page). The
 * same action, the same two fields (the hidden certificate id and the reason, at most 500), the same two-step confirmation: the first press posts nothing, the second does.
 */
export default function FormCabut({ locale, id, nomor, hasil = null }: { locale: Locale; id: string; nomor: string; hasil?: HasilForm }) {
  const s = (k: Parameters<typeof t>[0]) => t(k, "staff", { locale });
  const [yakin, setYakin] = useState(false);
  const lanjut = useRef<HTMLButtonElement>(null);
  const batal = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (yakin) batal.current?.focus(); }, [yakin]);

  return (
    <FormAksi aksi={cabutSertifikatAksi} awalan="cabut" id={`cabut-${id}`} className="pin-koreksi" data={{ cabut: id }} hasil={hasil}>
      {/* AR-A (L-108; Daisy §5): the panel is «Sertifikat {nomor}»; «Cabut sertifikat» heads this, its first section */}
      <h3 className="pin-panel-bagian">{s("sertifikat.cabut.judul")}</h3>
      <input type="hidden" name="sertifikat" value={id} />
      <div className="pin-bidang">
        <TeksAksi nama="alasan" textarea required maxLength={500} kelasLabel="pin-bidang-label" kelas="pin-input pin-alasan-isian" readOnly={yakin}
          label={s("sertifikat.cabut.alasan")} hint={{ id: "cabut-alasan-petunjuk", teks: s("sertifikat.cabut.alasan.arti") }} />
      </div>
      {yakin ? (
        <div className="pin-konfirmasi pin-konfirmasi-bahaya" role="group" aria-labelledby="cabut-tanya" data-konfirmasi-cabut="">
          <p id="cabut-tanya" className="pin-konfirmasi-judul">{s("sertifikat.cabut.tanya")}</p>
          <p>{s("sertifikat.cabut.akibat")}</p>
          <p>{s("sertifikat.cabut.aman")}</p>
          <div className="pin-actions">
            <TombolKirim className="pin-btn pin-bahaya-pasti" sibuk={s("tombol.memproses")}>
              {isi(s("sertifikat.cabut.tombol"), { nomor })}
            </TombolKirim>
            <button ref={batal} type="button" className="pin-btn pin-quiet"
              onClick={() => { setYakin(false); requestAnimationFrame(() => lanjut.current?.focus()); }}>
              {s("sertifikat.cabut.batal")}
            </button>
          </div>
        </div>
      ) : (
        <span className="pin-actions">
          <button ref={lanjut} type="button" className="pin-btn pin-bahaya" onClick={() => { if (lanjut.current?.form?.reportValidity()) setYakin(true); }}>
            {s("sertifikat.cabut.lanjut")}
          </button>
        </span>
      )}
    </FormAksi>
  );
}
