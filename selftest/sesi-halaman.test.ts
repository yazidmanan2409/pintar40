/**
 * AR-79 · THE ASSESSMENT PAGE AND ITS SESSION (SESSION-ENDED-UNIT-SPEC). The two pure rules, executed.
 *
 *   SESI-K01  only a 401 means the session ended
 *   SESI-K02  a held answer is sent only while it is still the learner's latest
 *   SESI-K03  only an answer that counts is read as saved
 */
import { masihTerbaru, ringkasJawaban, type Entry } from "../src/lib/kumpulkan";
import { sesiSudahBerakhir, statusSesi } from "../src/lib/sesi-berakhir";
import { Checks, type SelfTest } from "./lib";

const e = (clientSeq: number, posisi: number, dasar?: number): Entry => ({ presentedItemId: "x", clientSeq, value: { posisi }, ...(dasar === undefined ? {} : { dasar }) });

export const sesiHalamanTests: SelfTest[] = [
  {
    id: "SESI-K01",
    requires: [],
    run: async () => {
      const c = new Checks();
      c.expect(sesiSudahBerakhir(401) === true, "a 401 does not read as ended");
      for (const s of [200, 204, 302, 403, 404, 423, 500, 503, null]) c.expect(!sesiSudahBerakhir(s), `${s} reads as ended`);
      const lempar = (async () => { throw new TypeError("network"); }) as unknown as typeof fetch;
      c.expect((await statusSesi(lempar)) === null && !sesiSudahBerakhir(await statusSesi(lempar)), "a request that did not arrive reads as ended");
      return c.verdict("executes src/lib/sesi-berakhir.ts: 401 alone reads as ended; 200, 204, 302, 403, 404, 423, 500, 503 and a thrown request do not");
    },
  },
  {
    id: "SESI-K02",
    requires: [],
    run: async () => {
      const c = new Checks();
      const kasus: [string, Entry, { seq: number; value?: { posisi: number } } | undefined, number, boolean][] = [
        ["nothing held by PINTAR", e(1, 2), undefined, 0, true],
        ["PINTAR holds what this browser saw when the answer was taken", e(3, 2, 2), { seq: 2, value: { posisi: 1 } }, 0, true],
        ["PINTAR holds what this browser had acknowledged since", e(3, 2, 1), { seq: 2, value: { posisi: 1 } }, 2, true],
        ["PINTAR holds a later answer than this browser ever saw", e(1, 2), { seq: 1, value: { posisi: 3 } }, 0, false],
        ["PINTAR holds a later answer than the one it was taken over", e(2, 2, 1), { seq: 2, value: { posisi: 3 } }, 1, false],
        ["this browser has since had a later answer acknowledged", e(2, 2, 1), { seq: 3, value: { posisi: 3 } }, 3, false],
        ["its own answer, the acknowledgement lost", e(1, 2), { seq: 1, value: { posisi: 2 } }, 0, true],
        ["the same seq with another answer", e(1, 2), { seq: 1, value: { posisi: 4 } }, 0, false],
        ["this browser already had an answer acknowledged under this seq", e(2, 2, 1), undefined, 2, false],
        ["the same, and PINTAR holds another answer under it", e(2, 2, 1), { seq: 2, value: { posisi: 3 } }, 2, false],
      ];
      for (const [nama, entry, server, terkirim, mau] of kasus) c.expect(masihTerbaru(entry, server, terkirim) === mau, `${nama}: ${mau ? "not sent" : "sent"}`);
      return c.verdict("executes masihTerbaru in src/lib/kumpulkan.ts over each clause: sent while PINTAR holds nothing later than the answer's own basis or this browser's last acknowledgement, or holds that very answer under its seq; otherwise not");
    },
  },
  {
    id: "SESI-K03",
    requires: [],
    run: async () => {
      const c = new Checks();
      const j = (item: string, client_seq: number, posisi: number) => ({ presented_item_id: item, client_seq, posisi });
      const d = (item: string, client_seq: number, generasi: number, is_final: boolean) => ({ presented_item_id: item, client_seq, generasi, is_final });
      const jawaban = [j("a", 1, 2), j("a", 2, 3), j("b", 1, 4), j("c", 1, 1), j("c", 2, 2)];
      const r = ringkasJawaban(jawaban, [d("a", 1, 2, true), d("a", 2, 1, true), d("b", 1, 1, false), d("c", 1, 1, true), d("c", 2, 1, false)]);
      c.expect(JSON.stringify(r.diterima) === JSON.stringify({ a: { posisi: 2 }, c: { posisi: 1 } }), `counted: ${JSON.stringify(r.diterima)} (the newer write of a, the counted row of c, nothing for b)`);
      c.expect(r.tertinggi.a.seq === 2 && r.tertinggi.c.seq === 2 && r.tertinggi.b.seq === 1, "the highest seq held is not read from every row");
      c.expect([...r.tidakDihitung].sort().join() === "b,c", `not counted: ${r.tidakDihitung.join()}`);
      const tanpa = ringkasJawaban(jawaban, null);
      c.expect(Object.keys(tanpa.diterima).length === 0 && tanpa.tidakDihitung.length === 0 && tanpa.tertinggi.a.seq === 2, "a failed read of what is counted still claims something as saved");
      return c.verdict("executes ringkasJawaban in src/lib/kumpulkan.ts: the counted answer is the newest counted row (write, then seq), an uncounted row is listed and never accepted, the highest seq comes from every row, and a failed read of the counted rows claims nothing");
    },
  },
];
