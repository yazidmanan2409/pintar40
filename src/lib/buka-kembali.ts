/**
 * S-12 (SAPU-VERIFIED): WHAT «MINTA AKUN DIBUKA KEMBALI» ACCEPTS, checked by the route BEFORE it uses the network's pace.
 *
 * It restates minta_buka_kembali's own first check (20270113130000_an_account_is_suspended_closed_or_anonymised_on_the_record.sql):
 * the identity, trimmed of spaces, is 1 to 254 characters, and the message, trimmed of spaces, 10 to 500. That check
 * depends only on what was typed, never on an account, so answering it before the pace tells no one anything; and a
 * refused try no longer spends the pace, so the person is never told «a request was just sent» when none was.
 *
 * Postgres' btrim() with no characters trims spaces only, and char_length() counts characters: both are mirrored here,
 * so this never refuses what the database would accept. The database keeps its own check as the last line.
 */
const btrim = (s: string) => s.replace(/^ +| +$/g, "");
const panjang = (s: string) => [...s].length;

/**
 * M1-r1 (L-77, L-88c; Sharon's M1-STEP0-REVIEW): WHICH FIELD the typed input fails, from the two lengths alone (identity first when both fail), so the
 * door can answer with the field's own code and the page can draw the line by that field. The one rule, in one place: `isianBukaKembaliSah` is this
 * function finding nothing. It says nothing about an account, so the code it gives discloses nothing.
 */
export type BidangBukaKembali = "IDENTITAS" | "PESAN";
export function bidangIsianBukaKembali(identitas: string, pesan: string): BidangBukaKembali | null {
  const id = panjang(btrim(identitas)), p = panjang(btrim(pesan));
  if (id < 1 || id > 254) return "IDENTITAS";
  if (p < 10 || p > 500) return "PESAN";
  return null;
}

export function isianBukaKembaliSah(identitas: string, pesan: string): boolean {
  return bidangIsianBukaKembali(identitas, pesan) === null;
}
