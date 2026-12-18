import type { Envelope } from "@/components/bukti";

/**
 * S2b (the owner's rule on a leader's class view; Sharon's S2B-J5): a leader NEVER draws the class's own participants figure («Murid», class.participants),
 * ok or withheld, because next to a withheld result it tells nobody-sat, one learner and too few apart. The school's own Murid total (institution.participants)
 * is a different figure and stays. This is the one place the rule lives: the leader's evidence read (src/lib/pimpinan.ts) and the class report
 * (KomposisiKelas) both use it.
 */
export const pesertaKelas = (e: Pick<Envelope, "metric_id" | "label_key">): boolean => e.metric_id === "class.participants" || e.label_key === "metrik.peserta.label" && e.metric_id !== "institution.participants";

/** the evidence a LEADER may draw: readable, and without the class participants figure */
export const untukPemimpin = (es: readonly Envelope[], terbaca: (e: Envelope) => boolean): Envelope[] => es.filter(terbaca).filter((e) => !pesertaKelas(e));
