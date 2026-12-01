/**
 * AR-C row 3 (C-2, AUDIT-79-AR79-PLAN.md «AR-C»; Sharon's ruling on the order, 08:44Z, 1 Dec): THE STEP DERIVATION
 * READS WHAT IS OPEN, WHAT IS IN FORCE AND WHAT IS APPROVED.
 *
 *   ARC-C301  posisi(state, lessons, { sekaliLagi, ditawarkan }) for the Uji Penguasaan, first match wins:
 *             1. the latest sitting open (CREATED, IN_PROGRESS or PAUSED, the database's own open set, a held sitting
 *                included) → PENGUASAAN, berjalan; never «≠ FINALIZED» (Sharon's defect (a));
 *             2. handed in, not yet finalised (SUBMITTED) → PENGUASAAN, dikumpulkan: no start is offered;
 *             3. an approved further attempt waiting (percobaan_saya) → PENGUASAAN, sekali_lagi, not finished, so it
 *                leads the home (defect (b));
 *             4. a sitting in force (or the latest finalised) → HASIL, finished;
 *             5. a sitting begun, none in force: ready only while the assignment is on offer (may_start_assessment's
 *                decision, read through the open assessments), else the ended state with no start;
 *             then the Pemetaan Awal and the lessons as before. sesiTerbuka is the one «open» rule.
 */
import { Checks, type SelfTest } from "./lib";
import * as siklus from "../src/lib/siklus";

type Opsi = { sekaliLagi?: boolean; ditawarkan?: boolean };

export const arcC3Tests: SelfTest[] = [
  {
    id: "ARC-C301",
    run: async () => {
      const c = new Checks();
      const S = (o: Record<string, string | null> = {}) => ({
        pre_assignment: "pre", pre_session: "q", pre_status: "FINALIZED", post_assignment: "post", post_session: null, post_status: null,
        pre_in_force: "q", post_in_force: null, post_percobaan_ke: null, ...o,
      }) as unknown as Parameters<typeof siklus.posisi>[0];
      const L = (read: number, total: number) =>
        Array.from({ length: total }, (_, i) => ({
          lesson_id: `l${i}`, modul: "m", urutan: i, judul: "t", ringkasan: null,
          furthest_position: i < read ? 4 : 0, total_positions: 4,
        })) as unknown as Parameters<typeof siklus.posisi>[1];
      const pos = siklus.posisi as unknown as (s: unknown, l: unknown, o?: Opsi) => siklus.Posisi & { penguasaan?: string };
      const kasus: Array<[string, Record<string, string | null>, Opsi, string]> = [
        ["(c) a retake open after a finished attempt", { post_session: "p2", post_status: "IN_PROGRESS", post_in_force: "p1" }, {}, "PENGUASAAN/berjalan/false"],
        ["a first attempt paused", { post_session: "p1", post_status: "PAUSED" }, {}, "PENGUASAAN/berjalan/false"],
        ["a sitting created, not yet begun", { post_session: "p1", post_status: "CREATED" }, {}, "PENGUASAAN/berjalan/false"],
        ["SUBMITTED: handed in, result being prepared", { post_session: "p1", post_status: "SUBMITTED" }, { ditawarkan: true }, "PENGUASAAN/dikumpulkan/false"],
        ["(b) an approved retake waiting", { post_session: "p1", post_status: "FINALIZED", post_in_force: "p1" }, { sekaliLagi: true }, "PENGUASAAN/sekali_lagi/false"],
        ["finished, nothing approved", { post_session: "p1", post_status: "FINALIZED", post_in_force: "p1" }, {}, "HASIL/-/true"],
        ["a retake ended not counted after a finished attempt", { post_session: "p2", post_status: "TERMINATED", post_in_force: "p1" }, {}, "HASIL/-/true"],
        ["…and another attempt approved", { post_session: "p2", post_status: "TERMINATED", post_in_force: "p1" }, { sekaliLagi: true }, "PENGUASAAN/sekali_lagi/false"],
        ["(a) a first attempt ended not counted, still on offer", { post_session: "p1", post_status: "TERMINATED" }, { ditawarkan: true }, "PENGUASAAN/siap/false"],
        ["(a) a first attempt expired, no longer on offer", { post_session: "p1", post_status: "EXPIRED" }, { ditawarkan: false }, "PENGUASAAN/berakhir/false"],
        ["every lesson read, not begun", {}, {}, "PENGUASAAN/siap/false"],
      ];
      for (const [nama, o, opsi, mau] of kasus) {
        const p = pos(S(o), L(5, 5), opsi);
        const dapat = `${p.langkah}/${p.penguasaan ?? "-"}/${p.selesai}`;
        c.expect(dapat === mau, `${nama}: ${dapat} (expected ${mau})`);
      }
      const terbuka = (siklus as unknown as { sesiTerbuka?: (s: string | null) => boolean }).sesiTerbuka;
      if (c.expect(typeof terbuka === "function", "sesiTerbuka (the one «open» rule) is missing") && terbuka) {
        const set = ["CREATED", "IN_PROGRESS", "PAUSED", "SUBMITTED", "FINALIZED", "TERMINATED", "EXPIRED", null].filter((x) => terbuka(x));
        c.expect(set.join(",") === "CREATED,IN_PROGRESS,PAUSED", `sesiTerbuka admits ${set.join(",")} (expected CREATED,IN_PROGRESS,PAUSED)`);
      }
      // (b) on the home: an approved retake leads, so siklus.habis never shows beside it
      const tugas = (t: string) => ({ learning_assignment_id: t, title: t }) as unknown as siklus.Kandidat["tugas"];
      const selesai = { tugas: tugas("A"), posisi: pos(S({ post_session: "p1", post_status: "FINALIZED", post_in_force: "p1" }), L(5, 5)), berjalan: false };
      const lagi = { tugas: tugas("B"), posisi: pos(S({ post_session: "p1", post_status: "FINALIZED", post_in_force: "p1" }), L(5, 5), { sekaliLagi: true }), berjalan: false };
      c.expect(siklus.peringkat([selesai, lagi]).utama?.tugas.title === "B", "an approved retake does not lead the home over a finished chapter");
      return c.verdict("posisi reads open (CREATED, IN_PROGRESS, PAUSED), handed in, approved, in force and on offer in Sharon's order; an approved retake leads the home");
    },
  },
];
