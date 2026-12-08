/**
 * E3a · the Studio «Koreksi» button's offered state reads the database's own codes (page source; migration 20270131110000).
 *
 *   E3A-A01  the package page asks release_move_readiness for each assignment and target, draws the move's own words
 *            (kunciKode of RELEASE_MOVE_STARTED / RELEASE_MOVE_NO_CYCLE_DEFINITION, the words the refusal already uses, no new key),
 *            disables the button for a started class and the option for a target the move would refuse, and a failed read draws
 *            the button as before
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };

export const e3aAppTests: SelfTest[] = [
  {
    id: "E3A-A01",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/app/studio/paket/[course]/page.tsx");
      c.expect(src.includes('supabase.rpc("release_move_readiness"') && src.includes("p_assignment") && src.includes("p_to_release"), "the page does not ask release_move_readiness for an assignment and a target");
      c.expect(src.includes('kunciKode("RELEASE_MOVE_STARTED")') && src.includes('kunciKode("RELEASE_MOVE_NO_CYCLE_DEFINITION")'), "the page does not draw the move's own words for its two codes");
      c.expect(/disabled=\{sudahMulai\}/.test(src) && /disabled=\{sudahMulai \|\| semuaTertutup\}/.test(src) && /disabled=\{kodeDi\(r\)\.length > 0\}/.test(src), "the button, the select or a refused target is not disabled by the codes");
      c.expect(/error \|\| !Array\.isArray\(data\) \? \[\]/.test(src), "a failed read does not leave the button as it was");
      c.expect(!/release_move_readiness/.test(baca(ctx.repoRoot, "src/app/studio/actions.ts")), "the action must not use the read: the database decides when the button is pressed");
      return c.verdict("the Studio package page's source asks the database's own read, draws the refusal's existing words for the move's two codes, disables what the move would refuse, and leaves the action to decide at the press");
    },
  },
];
