/**
 * CI-T2 · THE STACK'S HOST PORTS (owner approval 16 Dec; Chief Architect's order; Sharon reviews). Three narrow parts, each a test of
 * the source that carries it. NEITHER the diagnostic NOR the protection is a proven root-cause correction of CI-W54322.
 *
 *   CIT2-D01  DIAGNOSTIC: when a stack start fails, .github/actions/local-stack/action.yml says what holds ports 54320-54329
 *             (listening AND connected sockets with the owning process where visible, the reserved-ports value read back,
 *             the containers), at the first failure and again after the retry fails; it names only those ports and prints no
 *             environment, no secret, no process list; every line is best effort and cannot fail the step.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const ACTION = ".github/actions/local-stack/action.yml";

/** the diagnostic's problems in an action's text; empty when it is as ruled */
export function periksaDiagnosis(action: string): string[] {
  const salah: string[] = [];
  const mulai = action.indexOf("porta() {");
  const akhir = mulai >= 0 ? action.indexOf("\n        }\n", mulai) : -1;
  const badan = mulai >= 0 && akhir > mulai ? action.slice(mulai, akhir) : "";
  if (!badan) return ["the action has no porta() diagnostic"];
  if (!/ss -tanpe /.test(badan)) salah.push("the diagnostic does not list listening AND connected sockets with their process (ss -tanpe)");
  if (!/sport ge :54320 and sport le :54329/.test(badan) || !/dport ge :54320 and dport le :54329/.test(badan)) salah.push("the diagnostic does not name exactly ports 54320-54329 as source and destination");
  if (!/sysctl -n net\.ipv4\.ip_local_reserved_ports/.test(badan)) salah.push("the reserved-ports value is not read back in the diagnostic");
  if (!/docker ps -a --format/.test(badan)) salah.push("the diagnostic does not list the containers");
  for (const linha of badan.split("\n").filter((l) => /^\s+\(/.test(l))) {
    if (!/\|\| true\)?\s*$/.test(linha)) salah.push(`a diagnostic line can fail the step: ${linha.trim().slice(0, 80)}`);
  }
  if (/\b(printenv|env\b|set -x|ps aux|ps -ef|cat \/proc|secrets\.|\$\{\{|SERVICE_ROLE|ANON_KEY|PASSWORD|TOKEN)/.test(badan.replace(/ip_local/g, ""))) {
    salah.push("the diagnostic can print an environment, a secret or the process list");
  }
  const sesudah = action.slice(akhir);
  const dipanggil = (sesudah.match(/\bporta\b/g) ?? []).length;
  if (dipanggil < 2) salah.push(`porta is called ${dipanggil} time(s) after its definition: at the first failure and after the retry fails are both owed`);
  if (!/\|\| \{ echo "::warning::the retry failed too[^}]*porta; exit 1; \}/.test(sesudah)) salah.push("the retry's failure does not say the ports and still fail the step");
  return salah;
}

export const ciT2Tests: SelfTest[] = [
  {
    id: "CIT2-D01",
    requires: [],
    run: async (ctx) => {
      const c = new Checks();
      const action = readFileSync(join(ctx.repoRoot, ACTION), "utf8");
      const nyata = periksaDiagnosis(action);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["listeners only", "ss -tanpe ", "ss -ltnp "],
        ["a wider port filter", "sport ge :54320 and sport le :54329", "sport ge :1024"],
        ["no read-back of the setting", 'echo "net.ipv4.ip_local_reserved_ports = $(sysctl -n net.ipv4.ip_local_reserved_ports)") || true', 'echo "set") || true'],
        ["an environment dump", '(docker ps -a --format', '(printenv; docker ps -a --format'],
        ["a line that can fail the step", "(docker ps -a --format '{{.Names}} {{.Status}} {{.Ports}}') || true", "(docker ps -a --format '{{.Names}} {{.Status}} {{.Ports}}')"],
        ["the retry's failure is silent", "{ echo \"::warning::the retry failed too; the ports as found\"; porta; exit 1; }", "{ exit 1; }"],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!action.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaDiagnosis(action.split(dari).join(ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads .github/actions/local-stack/action.yml: when a stack start fails the step prints, for ports 54320-54329 only, the listening and the connected sockets with their owning process (ss -tanpe), the reserved-ports value read back and the containers, at the first failure and again when the retry fails; each line ends in || true so it cannot fail the step, and the text contains no environment dump, secret or process list; six plants (listeners only, a wider port filter, no read-back, an environment dump, a line that can fail the step, a silent final failure) are each red");
    },
  },
];
