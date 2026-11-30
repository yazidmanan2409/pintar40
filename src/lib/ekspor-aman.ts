/**
 * AR-B L-151 (Sharon's J8-L151-L149-ACCESS.md cabe37ed, point 4): THE ONE NEUTRALISER FOR A CELL OF ANY CSV OR
 * SPREADSHEET PINTAR WRITES. No person-data export exists today; L151-S02 makes any future one call this.
 *
 * A spreadsheet reads a cell beginning with = + - @ as a formula, and TAB or CR can start one too. A name or a note
 * written by a person («=HYPERLINK(...)») must open as the text it is, so such a cell gets a leading apostrophe.
 * Then RFC 4180: a cell holding a comma, a double quote, CR or LF is quoted, its quotes doubled.
 */
export function selAman(nilai: unknown): string {
  let s = nilai === null || nilai === undefined ? "" : String(nilai);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
