/**
 * What the assessment page keeps on the device beside the held answers (the outbox, `pintar.outbox.…`), for the player
 * and for the line shown once a sitting is over. Every read and write is safe without storage: the value then lives in
 * memory for this page.
 */
export const AWALAN_PETI = "pintar.outbox.";

/** The learner's own pages: the only ones that ever say what is still held. */
export const halamanBelajar = (jalur: string) => jalur === "/belajar" || jalur.startsWith("/belajar/");

/** The highest seq of a question this browser has had acknowledged. */
export const kunciTerkirim = (sesi: string, butir: string) => `pintar.terkirim.${sesi}.${butir}`;
/** Questions whose held answer was not sent because a later one is saved, until «Mengerti». */
export const kunciDiganti = (sesi: string) => `pintar.diganti.${sesi}`;
/** Questions with a choice that was sent, or may have been, and is not used because a newer answer is saved, until «Mengerti». */
export const kunciTidakDipakai = (sesi: string) => `pintar.tidakdipakai.${sesi}`;
/** Questions whose held answer PINTAR refused because the sitting is over. */
export const kunciDitolak = (sesi: string) => `pintar.ditolak.${sesi}`;
/** «Mengerti» on the line shown once a sitting is over. */
export const kunciDimengerti = (sesi: string) => `pintar.dimengerti.${sesi}`;

const ingatan = new Map<string, string>();

export function bacaNilai(kunci: string): string | null {
  const ada = ingatan.get(kunci);
  if (ada !== undefined) return ada;
  try { return window.localStorage.getItem(kunci); } catch { return null; }
}

export function tulisNilai(kunci: string, nilai: string | null) {
  try {
    if (nilai === null) window.localStorage.removeItem(kunci);
    else window.localStorage.setItem(kunci, nilai);
    ingatan.delete(kunci);
  } catch {
    if (nilai === null) ingatan.delete(kunci);
    else ingatan.set(kunci, nilai);
  }
}

export function bacaDaftar(kunci: string): string[] {
  try {
    const v: unknown = JSON.parse(bacaNilai(kunci) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Adds to the list and returns it. */
export function tambahDaftar(kunci: string, butir: string): string[] {
  const daftar = [...new Set([...bacaDaftar(kunci), butir])];
  tulisNilai(kunci, JSON.stringify(daftar));
  return daftar;
}

export const bacaTerkirim = (sesi: string, butir: string) => Number(bacaNilai(kunciTerkirim(sesi, butir))) || 0;

export function catatTerkirim(sesi: string, butir: string, seq: number) {
  if (seq > bacaTerkirim(sesi, butir)) tulisNilai(kunciTerkirim(sesi, butir), String(seq));
}

/** Per sitting, the questions with a held answer on this device (keys `pintar.outbox.<sitting>.<question>.<seq>`). */
export function petiTertahan(kunci: string[]): Map<string, Set<string>> {
  const hasil = new Map<string, Set<string>>();
  for (const k of kunci) {
    if (!k.startsWith(AWALAN_PETI)) continue;
    const [sesi, butir, seq] = k.slice(AWALAN_PETI.length).split(".");
    if (!sesi || !butir || !seq) continue;
    const ada = hasil.get(sesi) ?? new Set<string>();
    hasil.set(sesi, ada.add(butir));
  }
  return hasil;
}

/**
 * WHAT IS SAID ONCE A SITTING IS OVER (spec §5a, §9), for the questions still held and those refused. «belum»: over, and
 * it cannot be known whether they still go in. «terlambat»: they can no longer be sent. Nothing for an open sitting.
 */
export function barisSelesai(
  keadaan: { status: string; di_sesi_ini?: boolean }, tertahan: Iterable<string>, ditolak: Iterable<string>,
): { jenis: "terlambat" | "belum_dipastikan"; n: number }[] {
  const tolak = new Set(ditolak);
  const akhir = keadaan.status === "FINALIZED" || keadaan.status === "TERMINATED";
  const terkumpul = keadaan.status === "SUBMITTED" || keadaan.status === "EXPIRED";
  const tahan = [...new Set(tertahan)].filter((b) => !tolak.has(b));
  if (akhir || (terkumpul && keadaan.di_sesi_ini === false)) {
    const n = tolak.size + tahan.length;
    return n > 0 ? [{ jenis: "terlambat", n }] : [];
  }
  const out: { jenis: "terlambat" | "belum_dipastikan"; n: number }[] = [];
  if (tolak.size > 0) out.push({ jenis: "terlambat", n: tolak.size });
  if (terkumpul && tahan.length > 0) out.push({ jenis: "belum_dipastikan", n: tahan.length });
  return out;
}
