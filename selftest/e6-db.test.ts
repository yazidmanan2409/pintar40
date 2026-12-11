/**
 * E6 (L-152): the last administrator's lock is SEEN. B0-C01 races two administrators over two real connections and
 * proves that the second waits and is refused, but until now nothing proved that B0-C01 would turn red if the lock
 * were taken out (B0-K01 and A3 read the source only). This test takes the lock out of peran_terakhir_kode, one
 * path at a time, runs B0-C01 itself against it, and requires the race to be lost: the second revocation accepted
 * and the seeded administrators gone. Each plant is run five times (a race that is red only now and then proves
 * nothing) and the function is put back to its own definition whatever happened.
 *
 *   E6-C01  db, two real connections, committed plant restored in `finally`:
 *             0. unplanted: B0-C01 is green five runs of five (otherwise a red under a plant means nothing)
 *             1. the school's locks (the administrator advisory lock AND the school row's lock) removed: the school's
 *                revoke_role race is lost, five runs of five. (Observed, not asserted: «Akhiri tugas» and «Ubah peran»
 *                still wait for the first transaction and are refused with these two locks out; something else
 *                serialises them, see the paths record.)
 *             2. the platform row's lock removed: the platform race is lost, five runs of five
 *             3. after each plant the function reads exactly as it did before, and B0-C01 is green again.
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest, type Verdict } from "./lib";
import { b0Tests } from "./b0.test";

const FN = "public.peran_terakhir_kode(uuid,boolean)";
const ULANGAN = 5;

function db(): string {
  return process.env.SUPABASE_DB_URL!;
}
function psql(sql: string): { ok: boolean; out: string; err: string } {
  const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-qAt", "-c", sql, db()], { encoding: "utf8" });
  const err = (r.stderr || "").trim().split("\n").pop() ?? "";
  return { ok: r.status === 0, out: (r.stdout || "").trim(), err };
}

const LOMBA = b0Tests.find((x) => x.id === "B0-C01");

export const e6Tests: SelfTest[] = [
  {
    id: "E6-C01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      if (!LOMBA) { c.expect(false, "B0-C01 is not in b0.test.ts"); return c.verdict(""); }
      // The plant is a COMMITTED create or replace, so it runs only against the local stack (the same guard the other
      // committed plants rely on: a throwaway database on this machine), never a remote one.
      if (!/@(127\.0\.0\.1|localhost)[:/]/.test(db())) { c.expect(false, "the plant is committed, so it runs only against the local stack (127.0.0.1 or localhost)"); return c.verdict(""); }
      const lomba = (): Promise<Verdict> => LOMBA.run({ repoRoot } as never);
      const asli = psql(`select pg_get_functiondef('${FN}'::regprocedure)`).out;
      c.expect(asli.length > 0, "peran_terakhir_kode could not be read");
      if (!asli) return c.verdict("");
      // a planted function left behind by an earlier crash is never taken as «the original»
      c.expect(/kunci_admin_sekolah/.test(asli) && /institutions i where i\.id = r\.institution_id for update/.test(asli) && /platform_environment for update/.test(asli),
        "at the start peran_terakhir_kode is already missing a lock (a plant left behind?)");
      if (!asli.includes("for update")) return c.verdict("");

      const tanamPlant = (nama: string, tanpa: RegExp[]): string | null => {
        let jadi = asli;
        for (const re of tanpa) {
          const lalu = jadi;
          jadi = jadi.replace(re, "");
          if (jadi === lalu) { c.expect(false, `${nama}: the plant could not be made, a lock line was not found in peran_terakhir_kode`); return null; }
        }
        return jadi;
      };
      const pasang = (def: string) => {
        const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-c", def, db()], { encoding: "utf8" });
        return r.status === 0;
      };
      const SEKOLAH_ADV = /\n\s*if p_kunci then perform public\.kunci_admin_sekolah\(array\[r\.institution_id\]\); end if;/;
      const SEKOLAH_BARIS = /\n\s*if p_kunci then perform 1 from public\.institutions i where i\.id = r\.institution_id for update; end if;/;
      const PLATFORM_BARIS = /\n\s*if p_kunci then perform 1 from public\.platform_environment for update; end if;/;

      const plants: { nama: string; tanpa: RegExp[]; harusKalah: string[]; harusBerdiri: string[] }[] = [
        { nama: "school locks out", tanpa: [SEKOLAH_ADV, SEKOLAH_BARIS], harusKalah: ["revoke_role:"], harusBerdiri: ["the platform:"] },
        { nama: "platform lock out", tanpa: [PLATFORM_BARIS], harusKalah: ["the platform:"], harusBerdiri: ["revoke_role:"] },
      ];

      try {
        // 0. unplanted: green every time
        for (let i = 1; i <= ULANGAN; i++) {
          const dasar = await lomba();
          c.expect(dasar.ok, `unplanted, run ${i}: B0-C01 is not green: ${dasar.detail.slice(0, 240)}`);
          if (!dasar.ok) return c.verdict("");
        }

        for (const p of plants) {
          const jadi = tanamPlant(p.nama, p.tanpa);
          if (!jadi) continue;
          try {
            if (!c.expect(pasang(jadi), `${p.nama}: the plant could not be applied`)) continue;
            for (let i = 1; i <= ULANGAN; i++) {
              const v = await lomba();
              c.expect(!v.ok, `${p.nama}, run ${i}: B0-C01 stayed green with the lock taken out (the race is not seen)`);
              if (!v.ok) {
                for (const n of p.harusKalah) c.expect(v.detail.includes(n), `${p.nama}, run ${i}: the lost race «${n}» was not named in the red`);
                for (const n of p.harusBerdiri) c.expect(!v.detail.includes(n), `${p.nama}, run ${i}: the race «${n}» went red though its lock was not touched`);
              }
            }
          } finally {
            const pulih = pasang(asli);
            c.expect(pulih && psql(`select pg_get_functiondef('${FN}'::regprocedure)`).out === asli, `${p.nama}: peran_terakhir_kode was not restored to its own definition`);
          }
          for (let i = 1; i <= ULANGAN; i++) {
            const lagi = await lomba();
            c.expect(lagi.ok, `${p.nama}: after the plant was put back, run ${i}: B0-C01 is not green: ${lagi.detail.slice(0, 240)}`);
          }
        }
      } finally {
        if (psql(`select pg_get_functiondef('${FN}'::regprocedure)`).out !== asli) {
          c.expect(false, "at the end peran_terakhir_kode differed from its definition at the start (it is put back now)");
          pasang(asli);
        }
      }
      return c.verdict(`B0-C01 is green unplanted ${ULANGAN} runs of ${ULANGAN}; with the school's two locks taken out of peran_terakhir_kode it is red ${ULANGAN} runs of ${ULANGAN}, naming the revoke_role race and not the platform; with the platform row's lock taken out it is red ${ULANGAN} of ${ULANGAN}, naming the platform and not the revoke_role race; each time the function is restored exactly and B0-C01 is green again ${ULANGAN} of ${ULANGAN}; the definition at the end equals the one at the start`);
    },
  },
];
