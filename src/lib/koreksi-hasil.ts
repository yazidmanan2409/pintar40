/**
 * E4a (Bob 09:22Z, Sharon's Addendum 2 conditions 1 and 2): THE ONE RULE for a «Koreksi» outcome whose row has no form on the page.
 *
 * A press answers at its row (HasilDi, `baris`). When the press was refused because its target can no longer be chosen, or when it moved the
 * class, the class may have NO option left, so the page draws no form for it and the row's answer would have nowhere to stand. The page then
 * draws the section's heading and that one line, for the row the address names. The row id comes from the address, so it is drawn ONLY when it
 * is one of the rows the page already lists (the reader's own school's active assignments, gated by the page's own capability check): a row
 * the page does not list, another school's row and a forged id draw nothing, heading included. The sentence is the page's own (kunciKode),
 * never text from the address. Both pages that hold a «Koreksi» section (Pustaka and the owner's package page) ask this one function.
 */
export function barisHasilTanpaFormulir(
  q: { hasil?: string; bagian?: string; baris?: string },
  didaftar: readonly string[],
  digambar: readonly string[],
): string[] {
  if (!q.hasil || q.bagian !== "koreksi" || !q.baris) return [];
  return didaftar.includes(q.baris) && !digambar.includes(q.baris) ? [q.baris] : [];
}
