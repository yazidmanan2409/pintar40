"use client";

import { createContext, useContext, type ReactNode } from "react";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import { kunciKode } from "@/lib/galat-kontrak";
import { kunciKodeKoreksi, type KodeKoreksi } from "@/lib/soal-kontrak";
import { kunciKodeCatatan, type KodeCatatan } from "@/lib/catatan-kontrak";
import { idBidang, idGalat, type HasilBentuk } from "@/lib/bentuk";
import BarisHasil from "@/components/BarisHasil";
import GarisBidang from "@/components/bentuk/GarisBidang";
import { useBentuk } from "@/components/bentuk/useBentuk";

/**
 * AR-79 · S1 · A STUDIO FORM ON THE AR-F FOUNDATION (F1; Sharon's S1 ruling 1). One client form that owns the refusal's state and gives it to
 * the fields by context, so a server page keeps drawing its labels, options and hidden ids and only the fields that can be refused are
 * client pieces. It decides nothing: the server action decides (a pre-check from the typed input alone, then the database through the
 * same rpc, which keeps its own authority check as the last line); a refusal comes back as THIS form's state: the values typed given back
 * (only the names the action's allow-list names), the sentence by its field where the refusal is about one field, the whole-form line
 * otherwise, focus moved once. A refusal nobody named (it carries a reference to quote) is not state: the action redirects with it, as before.
 *
 * The sentence is the code's own (`kunciKode`), or, for a refusal that is about one field, `khusus["KODE:bidang"]`: a fixed key of the copy
 * table. No database message text reaches the page.
 */
type B = ReturnType<typeof useBentuk>;
const Konteks = createContext<{ b: B; awalan: string } | null>(null);
const useStudio = () => {
  const k = useContext(Konteks);
  if (!k) throw new Error("a Studio field is drawn outside its FormStudio");
  return k;
};

/** which family of codes the form's refusals come from: the sentence of a code is its family's (a fixed key of the copy table) */
export type KamusKode = "umum" | "koreksi" | "catatan";

export default function FormStudio({ aksi, awalan, locale, khusus, kamus = "umum", id, className, data, children }: {
  aksi: (prev: HasilBentuk, fd: FormData) => Promise<HasilBentuk>;
  /** the prefix of this form's field and line ids (idBidang / idGalat) */
  awalan: string;
  locale: Locale;
  /** `KODE:bidang` → the copy-table key of the sentence for a refusal about that field */
  khusus?: Record<string, HleEvent>;
  kamus?: KamusKode;
  id?: string;
  className?: string;
  /** data-* attributes the page's tests and walks already read */
  data?: Record<string, string>;
  children: ReactNode;
}) {
  const kunci = (kode: string): HleEvent => (kamus === "koreksi" && kode.startsWith("CORRECTION_") ? kunciKodeKoreksi(kode as KodeKoreksi)
    : kamus === "catatan" && kode.startsWith("NOTE_") ? kunciKodeCatatan(kode as KodeCatatan) : kunciKode(kode));
  const kalimat = (kode: string, bidang: string | null) => t(khusus?.[`${kode}:${bidang ?? ""}`] ?? kunci(kode), "staff", { locale });
  const b = useBentuk(aksi, awalan, kalimat);
  const dataAttr = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  return (
    <Konteks.Provider value={{ b, awalan }}>
      <form id={id} action={b.kirim} noValidate className={className} {...dataAttr}>
        {b.umum ? <BarisHasil key={b.nomor} nada="gagal" id={idGalat(awalan, null)} fokus>{b.umum}</BarisHasil> : null}
        {children}
      </form>
    </Konteks.Provider>
  );
}

/** a field's own line, drawn afresh for every refusal */
function Garis({ nama }: { nama: string }) {
  const { b, awalan } = useStudio();
  const g = b.galat(nama);
  return g ? <GarisBidang key={b.nomor} id={idGalat(awalan, nama)}>{g}</GarisBidang> : null;
}

/** a text field (one line or several) with its label, hint and refusal line; the value typed is given back */
export function TeksStudio({ nama, label, kelasLabel, kelas, textarea, rows, maxLength, minLength, required, hint, awal, type, inputMode, min, step, opsional }: {
  nama: string; label: ReactNode; kelasLabel?: string; kelas?: string; textarea?: boolean; rows?: number; maxLength?: number; minLength?: number;
  required?: boolean; hint?: { id: string; teks: ReactNode }; awal?: string; type?: "text" | "number";
  inputMode?: "numeric" | "decimal"; min?: number; step?: number; opsional?: string
}) {
  const { b, awalan } = useStudio();
  const sifat = b.sifat(nama, ...(hint ? [hint.id] : []));
  const umum = { id: idBidang(awalan, nama), name: nama, className: kelas, maxLength, minLength, required, defaultValue: b.nilai(nama, awal ?? ""), inputMode, min, step, ...sifat };
  return (
    <>
      <label className={kelasLabel}>
        <span>{label}{opsional ? <span className="pin-opsional"> {opsional}</span> : null}</span>
        {textarea ? <textarea key={`${nama}${b.nomor}`} rows={rows ?? 3} {...umum} /> : <input key={`${nama}${b.nomor}`} type={type ?? "text"} {...umum} />}
      </label>
      {hint ? <p id={hint.id} className="pin-hint">{hint.teks}</p> : null}
      <Garis nama={nama} />
    </>
  );
}

/** a choice from a list the server drew, with the first (empty) option disabled; the choice made is given back */
export function PilihStudio({ nama, label, kelasLabel, kelas, pilihan, required, disabled, describedBy, awal }: {
  nama: string; label: ReactNode; kelasLabel?: string; kelas?: string; pilihan: Array<{ nilai: string; teks: string; mati?: boolean }>;
  required?: boolean; disabled?: boolean; describedBy?: string; awal?: string
}) {
  const { b, awalan } = useStudio();
  const sifat = b.sifat(nama, ...(describedBy ? [describedBy] : []));
  return (
    <>
      <label className={kelasLabel}>
        <span>{label}</span>
        <select id={idBidang(awalan, nama)} name={nama} className={kelas} required={required} disabled={disabled} defaultValue={b.nilai(nama, awal ?? "")} key={`${nama}${b.nomor}`} {...sifat}>
          <option value="" disabled>—</option>
          {pilihan.map((p) => <option key={p.nilai} value={p.nilai} disabled={p.mati}>{p.teks}</option>)}
        </select>
      </label>
      <Garis nama={nama} />
    </>
  );
}

/** a closed choice drawn as a group of radio buttons under one legend; the choice made is given back and a refusal is drawn under the group */
export function RadioStudio({ nama, legenda, pilihan, kelasPilihan, kelas, required, awal }: {
  nama: string; legenda: ReactNode; pilihan: Array<{ nilai: string; teks: ReactNode }>; kelasPilihan?: string; kelas?: string; required?: boolean; awal?: string
}) {
  const { b } = useStudio();
  const sifat = b.sifat(nama);
  const dipilih = b.nilai(nama, awal ?? "");
  return (
    <>
      <fieldset key={`${nama}${b.nomor}`} className={kelas} {...sifat}>
        <legend>{legenda}</legend>
        {pilihan.map((p) => (
          <label key={p.nilai} className={kelasPilihan}>
            <input type="radio" name={nama} value={p.nilai} required={required} defaultChecked={dipilih === p.nilai} /> <span>{p.teks}</span>
          </label>
        ))}
      </fieldset>
      <Garis nama={nama} />
    </>
  );
}

/** a tick box with its words and its small help; a refused form gives back whether it was ticked ("on") or not (""), the first state is `awal` */
export function CentangStudio({ nama, label, bantuan, kelasPilihan, awal }: {
  nama: string; label: ReactNode; bantuan?: ReactNode; kelasPilihan?: string; awal?: boolean
}) {
  const { b } = useStudio();
  const sifat = b.sifat(nama);
  const nilai = b.nilai(nama, awal ? "on" : "");
  return (
    <label className={kelasPilihan}>
      <input key={`${nama}${b.nomor}`} type="checkbox" name={nama} defaultChecked={nilai === "on"} {...sifat} />
      <span>{label}</span>
      {bantuan ? <small>{bantuan}</small> : null}
    </label>
  );
}
