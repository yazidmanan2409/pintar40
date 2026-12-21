/**
 * AR-79 · S3b · THE HONEST END OF A CHAPTER NOT PASSED SAYS NO EXTRA ATTEMPT TO A PARTICIPANT (owner decision 21 Dec 11:50Z; Daisy's S3B-KATA §8). siklus.habis.belum_isi (the next-step page, under «Uji Penguasaan ini
 * belum dapat dikerjakan lagi») and siklus.habis.belum_beranda (the home) tell a learner to ask the teacher for an extra attempt; for a professional-learning participant no such path exists (the sittings code refuses a
 * professional sitting), so the participant forms say that none is on offer, true whether or not participants are ever made eligible, and mention asking no one. Chosen at the ONE place, siklus.ts, through kataAnggota.
 * Committed RED on main: the functions take no member kind.
 *
 *   S3B-U14  kataHabis and barisHabisBeranda give the participant key for a participant and the existing key for everyone else; both pages hand them the page's own professional-learning answer
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { kataHabis, barisHabisBeranda } from "../src/lib/siklus";
import type { Putusan } from "../src/lib/siklus";

const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const kode = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

type Jenis = "LEARNER" | "PARTICIPANT";
export function periksaHabis(habis: (t: Putusan | null, j: Jenis) => { judul: string; isi: string }, beranda: (c: Array<Putusan | null>, j: Jenis) => string): string[] {
  const m: string[] = [];
  const belum: Putusan[] = ["BELUM", "BELUM_CAPAI"];
  for (const t of belum) {
    if (habis(t, "LEARNER").isi !== "siklus.habis.belum_isi") m.push(`unit: S3B-U14: a learner's end for ${t} is not the existing key`);
    if (habis(t, "PARTICIPANT").isi !== "siklus.habis.belum_isi_peserta") m.push(`unit: S3B-U14: a participant's end for ${t} is not the participant key (${habis(t, "PARTICIPANT").isi})`);
    if (habis(t, "PARTICIPANT").judul !== habis(t, "LEARNER").judul) m.push(`unit: S3B-U14: the heading of a participant's end differs from the learner's (${t})`);
  }
  for (const t of ["LULUS", "CAPAI", null] as Array<Putusan | null>) if (habis(t, "PARTICIPANT").isi !== habis(t, "LEARNER").isi) m.push(`unit: S3B-U14: a chapter that is not «not passed» (${t}) reads differently for a participant`);
  if (beranda(["BELUM"], "LEARNER") !== "siklus.habis.belum_beranda") m.push("unit: S3B-U14: a learner's home line is not the existing key");
  if (beranda(["BELUM"], "PARTICIPANT") !== "siklus.habis.belum_beranda_peserta") m.push("unit: S3B-U14: a participant's home line is not the participant key");
  if (beranda(["LULUS"], "PARTICIPANT") !== beranda(["LULUS"], "LEARNER")) m.push("unit: S3B-U14: a home with every chapter passed reads differently for a participant");
  return m;
}
export function periksaHalamanHabis(lanjut: string, beranda: string): string[] {
  const m: string[] = [];
  const l = kode(lanjut), b = kode(beranda);
  if (!/isProfessionalLearning\(/.test(l) || !/kataHabis\(target,\s*\w+\)/.test(l)) m.push("source: S3B-U14: the next-step page does not pass its professional-learning answer to kataHabis");
  if (!/isProfessionalLearning\(/.test(b) || !/barisHabisBeranda\(capaian\.values\(\),\s*\w+\)/.test(b)) m.push("source: S3B-U14: the home does not pass its professional-learning answer to barisHabisBeranda");
  return m;
}

export const s3bHabisTests: SelfTest[] = [
  {
    id: "S3B-U14", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const habis = (t: Putusan | null, j: Jenis) => (kataHabis as unknown as (t: Putusan | null, j?: Jenis) => { judul: string; isi: string })(t, j);
      const beranda = (x: Array<Putusan | null>, j: Jenis) => (barisHabisBeranda as unknown as (c: Iterable<Putusan | null>, j?: Jenis) => string)(x, j);
      for (const g of periksaHabis(habis, beranda)) c.expect(false, g);
      const lanjut = baca(repoRoot, "src/app/belajar/[tugas]/lanjut/page.tsx"), beranda2 = baca(repoRoot, "src/app/belajar/page.tsx");
      for (const g of periksaHalamanHabis(lanjut, beranda2)) c.expect(false, g);
      // plants on the checkers
      tolak(c, "the participant gets the learner's key", periksaHabis((t) => habis(t, "LEARNER"), (x) => beranda(x, "LEARNER")), /not the participant key/);
      tolak(c, "the heading changed for a participant", periksaHabis((t, j) => (j === "PARTICIPANT" ? { judul: "x", isi: "siklus.habis.belum_isi_peserta" } : { judul: "siklus.habis.belum_judul", isi: "siklus.habis.belum_isi" }), (x, j) => (j === "PARTICIPANT" ? "siklus.habis.belum_beranda_peserta" : "siklus.habis.belum_beranda")), /heading of a participant's end differs/);
      tolak(c, "a passed chapter changed for a participant", periksaHabis((t, j) => (j === "PARTICIPANT" && t === "LULUS" ? { judul: "x", isi: "siklus.habis.belum_isi_peserta" } : habis(t, j)), beranda), /reads differently for a participant/);
      tolak(c, "the next-step page not passing the answer", periksaHalamanHabis(lanjut.replace(/kataHabis\(target, \w+\)/g, "kataHabis(target)"), beranda2), /next-step page does not pass/);
      tolak(c, "the home not passing the answer", periksaHalamanHabis(lanjut, beranda2.replace(/barisHabisBeranda\(capaian\.values\(\), \w+\)/, "barisHabisBeranda(capaian.values())")), /home does not pass/);
      return c.verdict("the honest end of a chapter not passed: kataHabis (the next-step page) and barisHabisBeranda (the home), src/lib/siklus.ts, give the participant key (siklus.habis.belum_isi_peserta, siklus.habis.belum_beranda_peserta) for a professional-learning participant and the existing key for everyone else, the heading and every other state unchanged for both; the next-step page and the home hand them their own professional-learning answer (engine.isProfessionalLearning); plants are each red");
    },
  },
];
