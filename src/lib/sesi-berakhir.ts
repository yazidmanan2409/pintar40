/**
 * WHETHER THE ASSESSMENT PAGE'S SESSION HAS ENDED (SESSION-ENDED-UNIT-SPEC §1). Asked only after a server call from the
 * player failed. Only a 401 means ended: a request that did not arrive, or any other answer, does not, and the page
 * keeps behaving as it does offline or on a server fault.
 */
export const ALAMAT_SESI = "/api/belajar/sesi";

export function sesiSudahBerakhir(status: number | null): boolean {
  return status === 401;
}

/** The status the server answered with, or null when nothing arrived. */
export async function statusSesi(ambil: typeof fetch = fetch): Promise<number | null> {
  try {
    return (await ambil(ALAMAT_SESI, { method: "GET", cache: "no-store" })).status;
  } catch {
    return null;
  }
}
