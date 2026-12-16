"use client";

import { useActionState, useEffect, useState } from "react";
import { idBidang, idGalat, type HasilBentuk } from "@/lib/bentuk";

/**
 * AR-F (F1) · THE FORM'S SIDE OF A REFUSAL: the action's result as state, the values typed given back, the field marked, focus
 * moved ONCE. It adds no check of its own: nothing is decided here (the server action decides; Z-UX's condition 5).
 *
 *  - `nilai(nama, awal)`: what the person typed, or the field's first value; for `defaultValue`.
 *  - `galat(nama)`: the refusal's sentence when it is about this field and the field has not been changed since.
 *  - `sifat(nama, ...ids)`: aria-invalid, aria-describedby (the field's own hints, then its line) and the clearing on input.
 *  - focus: to the field the refusal is about, or to the whole-form line (tabindex -1) when it is not about one field.
 *
 * Without script nothing here runs: the form posts, the action answers, and the server renders the same state.
 */
export function useBentuk(aksi: (prev: HasilBentuk, fd: FormData) => Promise<HasilBentuk>, awalan: string, kalimat: (kode: string, bidang: string | null) => string) {
  const [hasil, kirim] = useActionState(aksi, null as HasilBentuk);
  const [diubah, setDiubah] = useState<{ nomor: number; nama: string[] }>({ nomor: 0, nama: [] });
  const nomor = hasil?.nomor ?? 0;
  const ubahan = diubah.nomor === nomor ? diubah.nama : [];
  useEffect(() => {
    if (!hasil) return;
    const sasaran = document.getElementById(hasil.bidang ? idBidang(awalan, hasil.bidang) : idGalat(awalan, null));
    if (sasaran instanceof HTMLElement) sasaran.focus();
    // once per result, whatever the refusal says: the number is the only thing that moves focus
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nomor]);
  const salah = (nama: string) => Boolean(hasil && hasil.bidang === nama && !ubahan.includes(nama));
  return {
    hasil, kirim, nomor,
    nilai: (nama: string, awal = "") => hasil?.nilai[nama] ?? awal,
    galat: (nama: string) => (hasil && salah(nama) ? kalimat(hasil.kode, hasil.bidang) : undefined),
    sifat: (nama: string, ...hint: string[]) => ({
      "aria-invalid": salah(nama) ? ("true" as const) : undefined,
      "aria-describedby": [...hint, salah(nama) ? idGalat(awalan, nama) : ""].filter(Boolean).join(" ") || undefined,
      onInput: () => setDiubah((d) => ({ nomor, nama: [...(d.nomor === nomor ? d.nama : []), nama] })),
    }),
    /** the whole-form sentence, when the refusal is about no one field */
    umum: hasil && !hasil.bidang ? kalimat(hasil.kode, null) : null,
  };
}
