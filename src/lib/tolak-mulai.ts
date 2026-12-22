/**
 * A REFUSED «Mulai» (Sharon, MULAI-REFUSAL-UNIT-SPEC; Daisy, ARMULAI-KATA.md). The press comes back to its own screen
 * with a fixed flag that holds no reason and no id; the screen asks the database for the reason, and names it only where
 * the learner's own reads show the assignment is theirs. Everything else reads one neutral line.
 */
export const BENDERA_TOLAK = "ditolak";

/** Where the refused press returns: the way back it was given, with `?mulai=ditolak`. */
export function arahDitolak(kembali: string): string {
  const u = new URL(kembali, "http://x");
  u.searchParams.set("mulai", BENDERA_TOLAK);
  return u.pathname + u.search + u.hash;
}

export type KunciTolakMulai = "mulai.tolak.jadwal" | "mulai.tolak.kesempatan_habis" | "mulai.tolak.tidak_terdaftar" | "mulai.tolak.materi_ditarik";

/** `may_start_assessment`'s reason → its heading. A reason not listed here gives no name (PERSON_SUSPENDED and NO_PERSON are never named). */
const KUNCI: Record<string, KunciTolakMulai> = {
  OUTSIDE_WINDOW: "mulai.tolak.jadwal",
  ASSIGNMENT_CLOSED: "mulai.tolak.jadwal",
  ASSIGNMENT_SCHEDULED: "mulai.tolak.jadwal",
  ATTEMPT_LIMIT_REACHED: "mulai.tolak.kesempatan_habis",
  NO_ACTIVE_ENROLMENT: "mulai.tolak.tidak_terdaftar",
  NO_ACTIVE_MEMBERSHIP: "mulai.tolak.tidak_terdaftar",
  RELEASE_WITHDRAWN: "mulai.tolak.materi_ditarik",
};
export const kunciTolakMulai = (alasan: string): KunciTolakMulai | null => (Object.hasOwn(KUNCI, alasan) ? KUNCI[alasan] : null);
