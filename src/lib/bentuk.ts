/**
 * AR-F (F1) · A REFUSED FORM SAYS WHY BY THE FIELD AND KEEPS WHAT WAS TYPED (C-10, L-125; Z-UX's conditions on noValidate).
 *
 * The rule is the server action's, never the browser's: the form is posted whatever is in it, the action (and the database
 * behind it) decides, and a refusal comes back as THIS state instead of a redirect, so the typed values are not lost and the
 * line can sit by the field. Pure: no database, no React.
 *
 * `nomor` counts the form's results: a line keyed by it is drawn afresh for every refusal, so the same refusal twice in a row
 * is still announced. `bidang` names the field the refusal is about (its `name`), or null for the whole form.
 */
export type HasilBentuk = { kode: string; bidang: string | null; nilai: Record<string, string>; nomor: number } | null;

/** A field that holds a secret is never sent back to a form, whatever it is called here. */
const RAHASIA = /pass|sandi|(^|[_-])pin($|[_-])|secret|rahasia|token|otp|recovery|pulih|kartu|kode_?sekali|one_?time/i;

/** The refusal for a form: the typed values of the NAMED fields only (never a secret), and the next number. */
export function tolakBentuk(prev: HasilBentuk, fd: FormData, nama: readonly string[], kode: string, bidang: string | null): NonNullable<HasilBentuk> {
  const nilai: Record<string, string> = {};
  for (const n of nama) {
    if (RAHASIA.test(n)) throw new Error(`a refused form never returns «${n}»: a secret is not sent back`);
    const v = fd.get(n);
    nilai[n] = typeof v === "string" ? v : "";
  }
  return { kode, bidang, nilai, nomor: (prev?.nomor ?? 0) + 1 };
}

/** The ids a form and its fields share, so the line, the field and the focus agree. */
export const idBidang = (awalan: string, nama: string) => `${awalan}-${nama}`;
export const idGalat = (awalan: string, nama: string | null) => (nama ? `${awalan}-${nama}-galat` : `${awalan}-galat`);
