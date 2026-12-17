/**
 * AR-79 · guard unit, Part C (the three runners the manifest floor does not cover): the floor of selftest/floor.json `other`.
 *
 * `other` holds one count for each runner that is not a manifest runner: the plants harness (the plants of selftest/plants/plants.json),
 * the local red-case runner (the cases of the red-case job of ci.yml) and `npm run selftest:db` (the rows of the nine SQL suites it runs).
 * A runner that finds FEWER than its floor has lost tests; one that finds MORE has a stale floor; one that finds none is not green either.
 * Pure: the callers read the counts. Written by `npm run floor` (plants, redcase) and `npm run selftest:db -- --tulis` (selftest-db), never by hand.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const PERINTAH = { plants: "npm run floor", redcase: "npm run floor", "browser-checks": "npm run floor", "browser-plants": "npm run floor", "selftest-db": "npm run selftest:db -- --tulis" };

/** the problems of one runner's count against its floor */
export function periksaLain(nama, hitung, floorLain) {
  const batas = floorLain?.[nama];
  const cmd = PERINTAH[nama] ?? "npm run floor";
  if (!Number.isInteger(batas) || batas <= 0) return [`runner «${nama}»: it has no floor (or a floor of zero) in selftest/floor.json, section other`];
  if (!Number.isInteger(hitung) || hitung <= 0) return [`runner «${nama}»: it found ZERO tests (floor ${batas}); an empty runner is a failure, not a green`];
  if (hitung < batas) return [`runner «${nama}»: it found ${hitung} test(s), below its floor of ${batas}: ${batas - hitung} went missing; if that is deliberate, add a reasoned entry to the removed list of selftest/floor.json and run ${cmd}`];
  if (hitung > batas) return [`runner «${nama}»: it found ${hitung} test(s), above its floor of ${batas}: the floor is stale; run ${cmd} and commit selftest/floor.json (${nama}: ${batas} → ${hitung})`];
  return [];
}

export function bacaFloorLain(root) { return JSON.parse(readFileSync(join(root, "selftest", "floor.json"), "utf8")).other ?? {}; }

/** selftest:db: a suite row that is not ok is a failure of the run, whatever its count (a green that cannot go red is this unit's own subject) */
export function periksaBaris(gagal, jumlah) {
  return gagal > 0 ? [`selftest:db: ${gagal} of ${jumlah} row(s) is not ok`] : [];
}
