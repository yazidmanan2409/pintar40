/**
 * W3 (R1) — WHAT THE LEARNER SEES CHOSEN IS WHAT IS HANDED IN.
 *
 * In the Uji Penguasaan an answer is taken with «Simpan jawaban ini»; choosing
 * alone draws the option as chosen and sends nothing (§4: no auto-commit). A
 * choice left unsaved was silently dropped at «Kumpulkan»: the screen showed it
 * chosen while the server held nothing for that question, or an older answer
 * (journey cross-check W3). «Kumpulkan», once the learner confirms it, now takes
 * every such choice through the same outbox as «Simpan jawaban ini» before it
 * finishes. A reload opens the first question without a saved answer instead of
 * question 1.
 */
export type Answer = { posisi: number } | { posisi: number[] };

/**
 * What a choice was made over, fixed when it is made and carried unchanged through every retry and renumbering: its own
 * stamp, the id of the counted answer the page showed, and the stamps of the earlier choices made for the question.
 */
export type Pilihan = { stempel?: string; dilihat?: string | null; sendiri?: string[] };

/** One answer the learner took and the server has not yet acknowledged. `dasar`: the highest seq PINTAR held for its question when it was taken (absent: none). */
export type Entry = { presentedItemId: string; clientSeq: number; value: Answer; dasar?: number } & Pilihan;

export function sameAnswer(a: Answer | undefined, b: Answer): boolean {
  if (!a) return false;
  const norm = (x: Answer) => (Array.isArray((x as { posisi: number[] }).posisi)
    ? [...(x as { posisi: number[] }).posisi].sort((p, q) => p - q).join(",")
    : String((x as { posisi: number }).posisi));
  return norm(a) === norm(b);
}

/**
 * The choices on screen that are not the learner's latest taken answer: the
 * newest one still held in the outbox, else the one the server accepted. These
 * are what «Kumpulkan» takes before it finishes, in paper order.
 */
export function belumDisimpan(
  urutan: string[],
  pilihan: Record<string, Answer>,
  diterima: Record<string, Answer>,
  tertahan: Entry[],
): { presentedItemId: string; value: Answer }[] {
  const terbaru = new Map<string, Entry>();
  for (const e of tertahan) {
    const ada = terbaru.get(e.presentedItemId);
    if (!ada || e.clientSeq > ada.clientSeq) terbaru.set(e.presentedItemId, e);
  }
  const out: { presentedItemId: string; value: Answer }[] = [];
  for (const id of urutan) {
    const v = pilihan[id];
    if (!v) continue;
    const diambil = terbaru.get(id)?.value ?? diterima[id];
    if (!sameAnswer(diambil, v)) out.push({ presentedItemId: id, value: v });
  }
  return out;
}

/** Where an opened (or reopened) test starts: the first question without a saved answer; the last when every one has one. */
export function soalAwal(urutan: string[], diterima: Record<string, Answer>): number {
  const i = urutan.findIndex((id) => !diterima[id]);
  return i >= 0 ? i : Math.max(0, urutan.length - 1);
}

/**
 * A HELD ANSWER IS SENT ONLY WHILE IT IS STILL THE LEARNER'S LATEST. `server` is what PINTAR holds for the question, read
 * at the moment of sending (undefined: nothing); `terkirim` the highest seq this browser has had acknowledged for it.
 * The one exception to the rule is an answer PINTAR already holds under its own seq: only its acknowledgement was lost.
 */
export function masihTerbaru(e: Entry, server: { seq: number; value?: Answer } | undefined, terkirim: number): boolean {
  const tertinggi = server?.seq ?? 0;
  if (tertinggi === e.clientSeq && server?.value && sameAnswer(server.value, e.value)) return true;
  return tertinggi <= Math.max(e.dasar ?? 0, terkirim) && terkirim < e.clientSeq;
}

/** A row of `session_answers`: the counted answer of a question, its option as the learner saw it, and its id. */
export type BarisJawaban = { presented_item_id: string; client_seq: number; posisi: unknown; response_id?: string };
/** The same answer as `responses` marks it, read by the learner themselves: which write it was and whether it is counted. */
export type BarisDihitung = { presented_item_id: string; client_seq: number; generasi: number; is_final: boolean };
export type RingkasanJawaban = {
  /** per question, the highest seq PINTAR holds and the answer under it: what numbering and the newer-answer rule read */
  tertinggi: Record<string, { seq: number; value?: Answer }>;
  /** per question, the answer that is counted: the newest counted row (write, then seq). Only this is shown as saved. */
  diterima: Record<string, Answer>;
  /** per question, the id of that counted answer: what the next choice is made over */
  id?: Record<string, string>;
  /** questions with an answer PINTAR stored and does not count (it arrived after time was up) */
  tidakDihitung: string[];
};

/** `dihitung` null: what is counted could not be read, so nothing is claimed as saved. */
export function ringkasJawaban(jawaban: BarisJawaban[], dihitung: BarisDihitung[] | null): RingkasanJawaban {
  const nilai = (posisi: unknown): Answer | undefined => (posisi == null ? undefined : ({ posisi } as Answer));
  const tertinggi: RingkasanJawaban["tertinggi"] = {};
  for (const b of jawaban) {
    const ada = tertinggi[b.presented_item_id];
    if (!ada || b.client_seq > ada.seq) tertinggi[b.presented_item_id] = { seq: b.client_seq, value: nilai(b.posisi) };
  }
  const menang: Record<string, BarisDihitung> = {};
  const tidak = new Set<string>();
  for (const b of dihitung ?? []) {
    // numbering reads every row held, the uncounted included
    const t = tertinggi[b.presented_item_id];
    if (!t || b.client_seq > t.seq) tertinggi[b.presented_item_id] = { seq: b.client_seq };
    if (!b.is_final) { tidak.add(b.presented_item_id); continue; }
    const ada = menang[b.presented_item_id];
    if (!ada || b.generasi > ada.generasi || (b.generasi === ada.generasi && b.client_seq > ada.client_seq)) menang[b.presented_item_id] = b;
  }
  const diterima: Record<string, Answer> = {};
  const id: Record<string, string> = {};
  for (const [item, b] of Object.entries(menang)) {
    const j = jawaban.find((x) => x.presented_item_id === item && x.client_seq === b.client_seq);
    const v = nilai(j?.posisi);
    if (v) { diterima[item] = v; if (j?.response_id) id[item] = j.response_id; }
  }
  return { tertinggi, diterima, id, tidakDihitung: [...tidak] };
}

/**
 * WHAT A READ OF PINTAR MAY PUT ON THE PAGE, and only forward. A question acknowledged while the read was under way
 * (`sejak` and `kini`: the acknowledgements counted per question when it started and now), or of which this page knows
 * PINTAR holds a higher number than the read found, is left as it is. Only a counted answer is ever offered as saved.
 */
export function diterimaDariBacaan(
  r: RingkasanJawaban, seqHalaman: Record<string, number>, sejak: Record<string, number>, kini: Record<string, number>,
): { diterima: Record<string, Answer>; seqs: Record<string, number> } {
  const diterima: Record<string, Answer> = {};
  const seqs: Record<string, number> = {};
  for (const [item, t] of Object.entries(r.tertinggi)) {
    if ((kini[item] ?? 0) !== (sejak[item] ?? 0) || t.seq < (seqHalaman[item] ?? 0)) continue;
    seqs[item] = t.seq;
    if (r.diterima[item]) diterima[item] = r.diterima[item];
  }
  return { diterima, seqs };
}

/** The ids of the counted answers, for the questions a read was taken for (`seqs` of `diterimaDariBacaan`). */
export function idTerbaca(r: RingkasanJawaban, seqs: Record<string, number>): Record<string, string> {
  const id: Record<string, string> = {};
  for (const item of Object.keys(seqs)) if (r.diterima[item] && r.id?.[item]) id[item] = r.id[item];
  return id;
}
