/**
 * The service-account correction (Sharon, HARDENING-SERVICE-ROLE-SWEEP.md, Low; migration 20270130100000), red first.
 * Three learner reads answer as the person asking, and nothing calls them with the service account, so each is
 * executable by authenticated alone (ADR-0021; the family of 322-G1 and 319-S1):
 *
 *   HSR-01  my_cycle_state(uuid)
 *   HSR-02  session_outcome(uuid)            (until this, nothing in the selftest pinned its grants)
 *   HSR-03  daftar_pengerjaan(uuid, uuid)
 *
 * Each reads authenticated|service_role|anon|PUBLIC from the catalogue (PUBLIC through
 * aclexplode(coalesce(proacl, acldefault('f', proowner))), so a function never granted explicitly still counts its
 * default) and requires exactly true|false|false|false. Then the plant: execute re-granted to service_role in a
 * rolled-back transaction, and the same read must see service_role true there, so the check cannot pass by asserting
 * nothing. Red on main 49399e9d, where staging and the stack both give service_role execute on all three.
 */
import { Checks, type SelfTest } from "./lib";
import { psql } from "./bob26.test";

const DIHARAPKAN = "true|false|false|false";

/** authenticated|service_role|anon|PUBLIC for fn; with tanam, after a re-grant to service_role that is rolled back. */
function hak(fn: string, tanam: boolean): string {
  const baca = `select has_function_privilege('authenticated', '${fn}', 'execute')::text || '|'
    || has_function_privilege('service_role', '${fn}', 'execute')::text || '|'
    || has_function_privilege('anon', '${fn}', 'execute')::text || '|'
    || exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = '${fn}'::regprocedure and x.grantee = 0 and x.privilege_type = 'EXECUTE')::text`;
  try {
    return psql(`begin;
${tanam ? `grant execute on function ${fn} to service_role;` : ""}
${baca};
rollback;`).split("\n").filter((l) => l && !/^(BEGIN|GRANT|ROLLBACK)$/.test(l)).join("");
  } catch (e) {
    return `error: ${(e as Error).message}`;
  }
}

function hsr(id: string, fn: string): SelfTest {
  return {
    id,
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const kini = hak(fn, false);
      c.expect(kini === DIHARAPKAN, `${fn}'s grants (authenticated|service_role|anon|PUBLIC): ${kini} (expected ${DIHARAPKAN}: authenticated alone)`);
      const tanam = hak(fn, true);
      c.expect(tanam === "true|true|false|false",
        `the plant «execute re-granted to service_role» (rolled back) is not seen by the same read: ${tanam} (expected true|true|false|false)`);
      c.expect(hak(fn, false) === kini, `the plant was not rolled back: ${fn} now reads ${hak(fn, false)}, not ${kini}`);
      return c.verdict(`${fn} is executable by authenticated alone (${kini}); a re-grant to service_role, planted and rolled back, is seen (${tanam})`);
    },
  };
}

export const serviceRoleGrantTests: SelfTest[] = [
  hsr("HSR-01", "public.my_cycle_state(uuid)"),
  hsr("HSR-02", "public.session_outcome(uuid)"),
  hsr("HSR-03", "public.daftar_pengerjaan(uuid, uuid)"),
];
