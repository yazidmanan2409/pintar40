/**
 * AR-79 · THE ASSESSMENT PAGE AND ITS SESSION (SESSION-ENDED-UNIT-SPEC). The two pure rules, executed.
 *
 *   SESI-K01  only a 401 means the session ended
 *   SESI-K02  a held answer is sent only while it is still the learner's latest
 *   SESI-K03  only an answer that counts is read as saved
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { masihTerbaru, ringkasJawaban, type Entry } from "../src/lib/kumpulkan";
import { barisSelesai, halamanBelajar, petiTertahan } from "../src/lib/peti";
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
      const r = ringkasJawaban(jawaban, [d("a", 1, 2, true), d("a", 2, 1, true), d("b", 1, 1, false), d("c", 1, 1, true), d("c", 2, 1, false)],
        [{ presented_item_id: "b", sebab: "TERLAMBAT" }, { presented_item_id: "c", sebab: "DITOLAK" }]);
      c.expect(JSON.stringify(r.diterima) === JSON.stringify({ a: { posisi: 2 }, c: { posisi: 1 } }), `counted: ${JSON.stringify(r.diterima)} (the newer write of a, the counted row of c, nothing for b)`);
      c.expect(r.tertinggi.a.seq === 2 && r.tertinggi.c.seq === 2 && r.tertinggi.b.seq === 1, "the highest seq held is not read from every row");
      // RESTATED: the database says why a row is not counted, and only one stored after time was up is late. OLD:
      //   c.expect([...r.tidakDihitung].sort().join() === "b,c", `not counted: ${r.tidakDihitung.join()}`);
      c.expect(r.tidakDihitung.join() === "b" && r.ditolak?.join() === "c", `late: ${r.tidakDihitung.join()}; turned away for a newer answer: ${r.ditolak?.join()}`);
      const tanpa = ringkasJawaban(jawaban, null);
      c.expect(Object.keys(tanpa.diterima).length === 0 && tanpa.tidakDihitung.length === 0 && tanpa.tertinggi.a.seq === 2, "a failed read of what is counted still claims something as saved");
      return c.verdict("executes ringkasJawaban in src/lib/kumpulkan.ts: the counted answer is the newest counted row (write, then seq), an uncounted row is listed under the reason given (late, or turned away for a newer answer) and never accepted, the highest seq comes from every row, and a failed read of the counted rows claims nothing");
    },
  },
  {
    id: "SESI-K04",
    requires: [],
    run: async () => {
      const c = new Checks();
      const baris = (status: string, di_sesi_ini: boolean, tertahan: string[], ditolak: string[] = []) =>
        barisSelesai({ status, di_sesi_ini }, tertahan, ditolak).map((b) => `${b.jenis}:${b.n}`).join(",");
      const kasus: [string, string, string][] = [
        ["open: nothing yet", baris("IN_PROGRESS", true, ["a"]), ""],
        ["paused: nothing yet", baris("PAUSED", true, ["a"]), ""],
        ["finished: can no longer be sent", baris("FINALIZED", true, ["a", "a", "b"]), "terlambat:2"],
        ["ended by the teacher", baris("TERMINATED", true, ["a"]), "terlambat:1"],
        ["handed in, this session cannot write", baris("SUBMITTED", false, ["a"]), "terlambat:1"],
        ["handed in, this session still the writer: not known", baris("SUBMITTED", true, ["a"]), "belum_dipastikan:1"],
        ["expired, this session still the writer", baris("EXPIRED", true, ["a", "b"]), "belum_dipastikan:2"],
        ["refused as over, beside one still unknown", baris("EXPIRED", true, ["a", "b"], ["b"]), "terlambat:1,belum_dipastikan:1"],
        ["refused and held, finished: one line for both", baris("FINALIZED", true, ["a"], ["b"]), "terlambat:2"],
        ["nothing held, nothing refused", baris("FINALIZED", true, []), ""],
      ];
      for (const [nama, dapat, mau] of kasus) c.expect(dapat === mau, `${nama}: «${dapat}», expected «${mau}»`);
      for (const j of ["/belajar", "/belajar/x/penguasaan", "/belajar/asesmen/y"]) c.expect(halamanBelajar(j), `${j} says nothing`);
      for (const j of ["/", "/masuk", "/mengajar", "/konfigurasi/laporan", "/pimpinan", "/belajarx", "/verifikasi/t"]) c.expect(!halamanBelajar(j), `${j} would say it`);
      const peta = petiTertahan(["pintar.outbox.s1.a.1", "pintar.outbox.s1.a.2", "pintar.outbox.s1.b.1", "pintar.outbox.s2.c.3", "pintar.terkirim.s1.a", "pintar.outbox.s3"]);
      c.expect([...peta].map(([s, b]) => `${s}:${[...b].sort().join("")}`).join(" ") === "s1:ab s2:c", `held questions per sitting: ${JSON.stringify([...peta].map(([s, b]) => [s, [...b]]))}`);
      return c.verdict("executes barisSelesai, halamanBelajar and petiTertahan in src/lib/peti.ts: nothing for an open sitting; «can no longer be sent» when it is over for this session or the entry was refused; «not known» while this session is still the writer; only the learner's own pages; held questions counted once per sitting");
    },
  },
  {
    id: "SESI-K05",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => readFileSync(join(repoRoot, f), "utf8");
      const BARU = ["src/lib/jawaban-server.ts", "src/lib/peti.ts", "src/lib/sesi-berakhir.ts", "src/components/sesi/SisaJawaban.tsx",
        "src/components/sesi/PanelSesiBerakhir.tsx", "src/app/api/sesi/keadaan/route.ts", "src/app/belajar/actions.ts",
        "src/app/belajar/_components/ItemPlayer.tsx", "src/app/belajar/_components/PermukaanAsesmen.tsx"];
      const layanan = /supabase\/service|supabaseService|service_role|SERVICE_ROLE/;
      for (const f of BARU) c.expect(!layanan.test(baca(f)), `${f} reaches for the service role`);
      c.expect(layanan.test('import { supabaseService } from "@/lib/supabase/service";'), "planted: the service client is not found");
      // the held answers on the device are read by the player and, for the line after a sitting, through peti.ts alone
      c.expect(!/localStorage/.test(baca("src/components/sesi/PanelSesiBerakhir.tsx")), "the panel reads the device's storage");
      // the line: a new one per route, cleared before asking again, and drawn only from an answer about this person's own sitting
      const sisa = baca("src/components/sesi/SisaJawaban.tsx");
      c.expect(/return halamanBelajar\(halaman\) \? <Sisa key=\{halaman\} \{\.\.\.props\} \/> : null;/.test(sisa), "the line outlives a change of route");
      c.expect(/setBaris\(\[\]\); void periksa\(\);/.test(sisa), "the line is left standing while it asks again");
      c.expect(/if \(!r\.ok\) continue;/.test(sisa) && !/setBaris\([^)]*tertahan/.test(sisa), "something kept on the device is drawn without the server's answer");
      return c.verdict("reads the new and changed files of this page: none reaches for the service role (planted one found); the line after a sitting is rebuilt on each route, cleared before it asks again, and drawn only from an accepted answer");
    },
  },
];
