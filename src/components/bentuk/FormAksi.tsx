"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { idBidang, idGalat } from "@/lib/bentuk";
import GarisBidang from "@/components/bentuk/GarisBidang";

/**
 * AR-79 · S1 · A FORM THAT SAYS ITS REFUSAL BY THE FIELD (built for Studio; lifted into the shared layer by S2a, no behaviour changed) (M1's pattern; Sharon's 05:11Z ruling, Bob's 05:12Z): NO TYPED TEXT IS EVER
 * IN A RESPONSE. The server action decides (a pre-check from the typed input alone, then the database through the same rpc, which keeps
 * its own authority check as the last line) and answers with a redirect that carries the CODE and, where the code names one field, that
 * field's NAME from the form's closed list: never a typed value. The page reads both (hasilBidang, _lib.ts), says the sentence of the
 * code (the copy table's, never the database's) and gives it here as `hasil`; this draws the line by that field (announced, the field
 * marked invalid and described by it, focus there once). What was typed comes back from the tab's own storage (SimpanIsian, the form's
 * own id; the owner rule of src/lib/isian.ts). A refusal about no one field, or a failure nobody named, is the section's one line
 * (HasilDi) as before.
 *
 * It holds no state of a refusal: the fields below are small client pieces only so that the mark leaves a field when the reader types.
 */
export type HasilForm = { bidang: string; kalimat: string } | null;
type Ctx = { hasil: HasilForm; awalan: string; diubah: string[]; ubah: (nama: string) => void };
const Konteks = createContext<Ctx | null>(null);
const useAksi = () => {
  const k = useContext(Konteks);
  if (!k) throw new Error("a form field is drawn outside its FormAksi");
  return k;
};
/** what a field needs of its form: its mark, its line, the id its line has */
function sifatBidang(k: Ctx, nama: string, ...hint: string[]) {
  const salah = !!k.hasil && k.hasil.bidang === nama && !k.diubah.includes(nama);
  return {
    salah,
    sifat: {
      "aria-invalid": salah ? ("true" as const) : undefined,
      "aria-describedby": [...hint, salah ? idGalat(k.awalan, nama) : ""].filter(Boolean).join(" ") || undefined,
      onInput: () => k.ubah(nama),
    },
  };
}

/** the field's view of its form: the first value is the page's own (what was typed is put back by SimpanIsian, never by a response) */
function useB() {
  const k = useAksi();
  return {
    awalan: k.awalan,
    b: {
      nomor: 0,
      nilai: (_nama: string, awal = "") => awal,
      galat: (nama: string) => (k.hasil && k.hasil.bidang === nama && !k.diubah.includes(nama) ? k.hasil.kalimat : undefined),
      sifat: (nama: string, ...hint: string[]) => sifatBidang(k, nama, ...hint).sifat,
    },
  };
}

export default function FormAksi({ aksi: aksiAsal, awalan, hasil = null, id, className, data, ariaLabel, ariaLabelledby, children }: {
  /** a server action, or (S3b, one user: the certificate replacement) a RELATIVE /api/ address posted to NATIVELY (method post, no client fetch): the route keeps its own same-origin check */
  aksi: ((fd: FormData) => Promise<void>) | { url: string };
  /** the prefix of this form's field and line ids (idBidang / idGalat) */
  awalan: string;
  hasil?: HasilForm;
  id?: string;
  className?: string;
  /** data-* attributes the page's tests and walks already read */
  data?: Record<string, string>;
  /** the form's accessible name, where the page names it (a row's own form) */
  ariaLabel?: string;
  ariaLabelledby?: string;
  children: ReactNode;
}) {
  // the server action as it is, or (the URL variant) the relative address of a NATIVE post
  const fungsi = typeof aksiAsal === "function";
  const aksi = typeof aksiAsal === "function" ? aksiAsal : aksiAsal.url;
  const [diubah, setDiubah] = useState<string[]>([]);
  const dataAttr = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  // focus goes to the field the refusal is about, once, when the page has drawn it
  useEffect(() => {
    if (!hasil) return;
    const sasaran = document.getElementById(idBidang(awalan, hasil.bidang));
    if (sasaran instanceof HTMLElement) sasaran.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Konteks.Provider value={{ hasil, awalan, diubah, ubah: (n) => setDiubah((d) => (d.includes(n) ? d : [...d, n])) }}>
      <form id={id} action={aksi} method={fungsi ? undefined : "post"} noValidate className={className} aria-label={ariaLabel} aria-labelledby={ariaLabelledby} {...dataAttr}>{children}</form>
    </Konteks.Provider>
  );
}

/** a field's own line, drawn afresh for every refusal */
function Garis({ nama }: { nama: string }) {
  const { b, awalan } = useB();
  const g = b.galat(nama);
  return g ? <GarisBidang id={idGalat(awalan, nama)}>{g}</GarisBidang> : null;
}

/** a text field (one line or several) with its label, hint and refusal line; the value typed is given back */
export function TeksAksi({ nama, label, kelasLabel, kelas, textarea, rows, maxLength, minLength, required, hint, awal, type, inputMode, min, step, opsional, autoFocus, describedBy, autoComplete, placeholder, readOnly }: {
  nama: string; label: ReactNode; kelasLabel?: string; kelas?: string; textarea?: boolean; rows?: number; maxLength?: number; minLength?: number;
  required?: boolean; hint?: { id: string; teks: ReactNode }; awal?: string; type?: "text" | "number";
  inputMode?: "numeric" | "decimal"; min?: number; step?: number; opsional?: string;
  /** a form opened in place takes the focus on its first field (a refusal's focus goes to the field it is about) */
  autoFocus?: boolean; describedBy?: string; autoComplete?: string; placeholder?: string;
  /** S3b: the reason is read-only while its confirmation is asked (the old FormCabut did the same) */
  readOnly?: boolean
}) {
  const { b, awalan } = useB();
  const sifat = b.sifat(nama, ...(hint ? [hint.id] : []), ...(describedBy ? [describedBy] : []));
  const umum = { id: idBidang(awalan, nama), name: nama, className: kelas, maxLength, minLength, required, defaultValue: b.nilai(nama, awal ?? ""), inputMode, min, step, autoFocus, autoComplete, placeholder, readOnly, ...sifat };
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

/** the options in the order given, consecutive ones of the same group together */
function kelompok<T extends { grup?: string }>(pilihan: T[]): Array<[string | undefined, T[]]> {
  const hasil: Array<[string | undefined, T[]]> = [];
  for (const p of pilihan) {
    const akhir = hasil[hasil.length - 1];
    if (akhir && akhir[0] === p.grup) akhir[1].push(p); else hasil.push([p.grup, [p]]);
  }
  return hasil;
}

/** a choice from a list the server drew, with the first (empty) option disabled; the choice made is given back */
export function PilihAksi({ nama, label, kelasLabel, kelas, pilihan, required, disabled, describedBy, awal, kosongBoleh }: {
  /** `grup` puts consecutive options under one group label (a person known to the reader, a person awaiting a role) */
  nama: string; label: ReactNode; kelasLabel?: string; kelas?: string; pilihan: Array<{ nilai: string; teks: string; mati?: boolean; grup?: string }>;
  required?: boolean; disabled?: boolean; describedBy?: string; awal?: string;
  /** the empty option is a choice (no place: the platform's own role) and not only the prompt */
  kosongBoleh?: boolean
}) {
  const { b, awalan } = useB();
  const sifat = b.sifat(nama, ...(describedBy ? [describedBy] : []));
  return (
    <>
      <label className={kelasLabel}>
        <span>{label}</span>
        <select id={idBidang(awalan, nama)} name={nama} className={kelas} required={required} disabled={disabled} defaultValue={b.nilai(nama, awal ?? "")} key={`${nama}${b.nomor}`} {...sifat}>
          <option value="" disabled={!kosongBoleh}>—</option>
          {kelompok(pilihan).map(([g, isi]) => {
            const op = isi.map((p) => <option key={p.nilai} value={p.nilai} disabled={p.mati}>{p.teks}</option>);
            return g ? <optgroup key={g} label={g}>{op}</optgroup> : op;
          })}
        </select>
      </label>
      <Garis nama={nama} />
    </>
  );
}

/** a closed choice drawn as a group of radio buttons under one legend; the choice made is given back and a refusal is drawn under the group */
export function RadioAksi({ nama, legenda, pilihan, kelasPilihan, kelas, required, awal, hint, data }: {
  nama: string; legenda: ReactNode; pilihan: Array<{ nilai: string; teks: ReactNode }>; kelasPilihan?: string; kelas?: string; required?: boolean; awal?: string;
  /** a small help under the legend, described by the group */
  hint?: { id: string; teks: ReactNode };
  /** data-* attributes the page's tests already read */
  data?: Record<string, string>;
}) {
  const { b, awalan } = useB();
  const sifat = b.sifat(nama, ...(hint ? [hint.id] : []));
  const dataAttr = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  const dipilih = b.nilai(nama, awal ?? "");
  return (
    <>
      <fieldset key={`${nama}${b.nomor}`} id={idBidang(awalan, nama)} tabIndex={-1} role="radiogroup" className={kelas} {...dataAttr} {...sifat}>
        <legend>{legenda}</legend>
        {hint ? <p id={hint.id} className="pin-hint">{hint.teks}</p> : null}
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
export function CentangAksi({ nama, label, bantuan, kelasPilihan, awal, nilaiKirim }: {
  nama: string; label: ReactNode; bantuan?: ReactNode; kelasPilihan?: string; awal?: boolean;
  /** the value the box submits when ticked, when its action reads one (the browser's default is «on») */
  nilaiKirim?: string
}) {
  const { b, awalan } = useB();
  const sifat = b.sifat(nama);
  const nilai = b.nilai(nama, awal ? "on" : "");
  return (
    <>
      <label className={kelasPilihan}>
        <input key={`${nama}${b.nomor}`} type="checkbox" id={idBidang(awalan, nama)} name={nama} value={nilaiKirim} defaultChecked={nilai === "on"} {...sifat} />
        <span>{label}</span>
        {bantuan ? <small>{bantuan}</small> : null}
      </label>
      <Garis nama={nama} />
    </>
  );
}
