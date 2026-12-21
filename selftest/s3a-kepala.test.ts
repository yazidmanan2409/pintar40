/**
 * AR-79 · S3a · THE CLASS PAGE'S HEADLINE, THE ONE PRIMARY ACTION AND THE WORDS (spec docs/post-4.1/S3A-SPEC.md rows 1, 2, 7 and S3A-U01, U03, U09; Daisy's S3A-KATA on lane-daisy-k1-prep c2b659896).
 * The checkers take the implementation as a parameter, so each plant is a wrong implementation handed to the same checker: red.
 *
 *   S3A-U01  the headline sentence for every state, ID and EN, counts 1, 5 and 25, the school's clock for a date
 *   S3A-U03  the one primary action by the rule: Bukti when an assessment is open or closed with submissions, Siapkan otherwise (and for a professional-learning class)
 *   S3A-U09  Daisy's eleven keys, ID and EN, exactly; the two changed texts say the phrase
 */
import { Checks, type SelfTest } from "./lib";
import { kepalaKelas, aksiUtama, teksKepala, type TugasKepala } from "../src/lib/kepala-kelas";

const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** Daisy's words (alat/ars3a-harapan.json, lane-daisy-k1-prep c2b659896): key, ID, EN */
export const HARAPAN: Array<[string, string, string]> = [
 [
  "mengajar.kelas.kepala.tanpa_penugasan",
  "Belum ada asesmen di kelas ini.",
  "This class has no assessment yet."
 ],
 [
  "mengajar.kelas.kepala.dijadwalkan",
  "Asesmen sudah dijadwalkan; dibuka {tanggal}.",
  "An assessment is scheduled; it opens {tanggal}."
 ],
 [
  "mengajar.kelas.kepala.dibuka.tak_seorang",
  "Asesmen sedang dibuka; belum ada murid yang mengumpulkan.",
  "An assessment is open; no student has submitted yet."
 ],
 [
  "mengajar.kelas.kepala.dibuka.sebagian",
  "Asesmen sedang dibuka. Belum mengumpulkan: {n} dari {m} murid.",
  "An assessment is open. Students who have not submitted: {n} of {m}."
 ],
 [
  "mengajar.kelas.kepala.dibuka.semua",
  "Asesmen sedang dibuka; semua murid sudah mengumpulkan.",
  "An assessment is open; every student has submitted."
 ],
 [
  "mengajar.kelas.kepala.ditutup",
  "Asesmen sudah ditutup. Yang mengumpulkan: {n} dari {m} murid.",
  "The assessment is closed. Students who submitted: {n} of {m}."
 ],
 [
  "mengajar.kelas.kepala.tutup",
  "Ditutup {tanggal}.",
  "Closes {tanggal}."
 ],
 [
  "mengajar.kelas.kepala.lainnya",
  "Asesmen lain yang sedang dibuka: {k}.",
  "Other open assessments: {k}."
 ],
 [
  "mengajar.kelas.kepala.tanpa_murid",
  "Kelas ini belum punya murid.",
  "This class has no students yet."
 ],
 [
  "mengajar.bukti.intro",
  "Belum dapat disimpulkan bukan hasil yang buruk. Artinya PINTAR belum boleh menyimpulkan apa pun. Untuk kelas Anda, PINTAR menunjukkan berapa murid yang sudah ada dan berapa yang diperlukan.",
  "Not enough evidence to say yet is not a poor result. It means PINTAR may not conclude anything yet. For your class, PINTAR shows how many students there are so far and how many are needed."
 ],
 [
  "tur.pg.6.isi",
  "PINTAR baru menyimpulkan bila buktinya cukup. «Belum dapat disimpulkan» adalah keadaan biasa — artinya belum, bukan buruk. Di kelas Anda, PINTAR juga menunjukkan berapa murid yang sudah ada dan berapa yang diperlukan.",
  "PINTAR only draws a conclusion when there is enough evidence. «Not enough evidence to say yet» is a normal state — it means not yet, not bad. In your class, PINTAR also shows how many students there are so far and how many are needed."
 ],
 [
  "mengajar.bukti.intro_peserta",
  "Belum dapat disimpulkan bukan hasil yang buruk. Artinya PINTAR belum boleh menyimpulkan apa pun. Untuk kelas Anda, PINTAR menunjukkan berapa peserta yang sudah ada dan berapa yang diperlukan.",
  "Not enough evidence to say yet is not a poor result. It means PINTAR may not conclude anything yet. For your class, PINTAR shows how many participants there are so far and how many are needed."
 ]
];

type Fn = typeof kepalaKelas;
const T = (o: Partial<TugasKepala> & { keadaan: string }, id = "a"): TugasKepala => ({ id, mengumpulkan: 0, dibuka: null, ditutup: null, ...o });
const jalan = (f: Fn, pd: boolean, murid: number, tugas: TugasKepala[]) => f({ pd, murid, tugas });
const kunci = (f: Fn, pd: boolean, murid: number, tugas: TugasKepala[]) => jalan(f, pd, murid, tugas).map((k) => k.kunci).join(",");

/** the states of the spec, as the reading gives them */
export function periksaKepala(f: Fn): string[] {
  const m: string[] = [];
  const ok = (cond: boolean, pesan: string) => { if (!cond) m.push(`unit: S3A-U01: ${pesan}`); };
  ok(kunci(f, false, 30, []) === "mengajar.kelas.kepala.tanpa_penugasan", "none assigned does not say so");
  ok(kunci(f, false, 30, [T({ keadaan: "SCHEDULED", dibuka: "2026-10-09T23:30:00.000Z" })]) === "mengajar.kelas.kepala.dijadwalkan", "a scheduled assessment does not say «dijadwalkan»");
  ok(kunci(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 0 })]) === "mengajar.kelas.kepala.dibuka.tak_seorang", "open with nobody is not «tak_seorang»");
  ok(kunci(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 12 })]) === "mengajar.kelas.kepala.dibuka.sebagian", "open with some is not «sebagian»");
  ok(kunci(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 30 })]) === "mengajar.kelas.kepala.dibuka.semua", "open with all is not «semua»");
  ok(kunci(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 31 })]) === "mengajar.kelas.kepala.dibuka.semua", "open with more submissions than students is not «semua»");
  ok(kunci(f, false, 30, [T({ keadaan: "CLOSED", mengumpulkan: 20, ditutup: "2026-10-01T00:00:00.000Z" })]) === "mengajar.kelas.kepala.ditutup", "closed does not say «ditutup»");
  // a professional-learning class draws NO headline at all, in any state
  for (const t of [[], [T({ keadaan: "OPEN", mengumpulkan: 3 })], [T({ keadaan: "CLOSED", mengumpulkan: 3 })], [T({ keadaan: "SCHEDULED", dibuka: "2026-10-09T00:00:00.000Z" })]]) ok(jalan(f, true, 10, t).length === 0, "a professional-learning class draws a headline");
  // no students: «Kelas ini belum punya murid.» in place of the open and closed sentences (never «every student has submitted»)
  ok(kunci(f, false, 0, [T({ keadaan: "OPEN", mengumpulkan: 0 })]) === "mengajar.kelas.kepala.tanpa_murid", "open with 0 students does not say so");
  ok(kunci(f, false, 0, [T({ keadaan: "CLOSED", mengumpulkan: 0, ditutup: "2026-10-01T00:00:00.000Z" })]) === "mengajar.kelas.kepala.tanpa_murid", "closed with 0 students does not say so");
  ok(kunci(f, false, 0, []) === "mengajar.kelas.kepala.tanpa_penugasan", "none assigned with 0 students loses its own sentence");
  // the count: «n of m» is the outstanding of the FIRST open assessment with someone outstanding (the one reading menungguKelas gives), m the headcount
  const sebagian = jalan(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 30, id: "a" }), T({ keadaan: "OPEN", mengumpulkan: 12, id: "b" })]);
  ok(sebagian[0]?.kunci === "mengajar.kelas.kepala.dibuka.sebagian" && sebagian[0]?.isi?.n === 18 && sebagian[0]?.isi?.m === 30, `the outstanding count is not 30 - 12 of 30: ${JSON.stringify(sebagian[0])}`);
  ok(sebagian.some((k) => k.kunci === "mengajar.kelas.kepala.lainnya" && k.isi?.k === 1), "two open assessments do not say «Asesmen lain … : 1»");
  ok(!jalan(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 5 })]).some((k) => k.kunci === "mengajar.kelas.kepala.lainnya"), "one open assessment says «lainnya»");
  // the close date only when a close is scheduled
  ok(jalan(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 5, ditutup: "2026-10-20T00:00:00.000Z" })]).some((k) => k.kunci === "mengajar.kelas.kepala.tutup"), "a scheduled close is not said");
  ok(!jalan(f, false, 30, [T({ keadaan: "OPEN", mengumpulkan: 5, ditutup: null })]).some((k) => k.kunci === "mengajar.kelas.kepala.tutup"), "a close is said when none is scheduled");
  // closed: the most recently closed, n submitted of m students
  const tutup = jalan(f, false, 30, [T({ keadaan: "CLOSED", mengumpulkan: 9, ditutup: "2026-09-01T00:00:00.000Z", id: "a" }), T({ keadaan: "CLOSED", mengumpulkan: 21, ditutup: "2026-10-01T00:00:00.000Z", id: "b" })]);
  ok(tutup[0]?.isi?.n === 21 && tutup[0]?.isi?.m === 30, `the closed sentence is not the latest «21 of 30»: ${JSON.stringify(tutup[0])}`);
  // open wins over closed and scheduled; scheduled-only names the earliest date
  ok(kunci(f, false, 30, [T({ keadaan: "CLOSED", mengumpulkan: 9, ditutup: "2026-09-01T00:00:00.000Z" }), T({ keadaan: "OPEN", mengumpulkan: 1 })]).startsWith("mengajar.kelas.kepala.dibuka.sebagian"), "an open assessment does not win over a closed one");
  ok(jalan(f, false, 30, [T({ keadaan: "SCHEDULED", dibuka: "2026-11-01T00:00:00.000Z", id: "x" }), T({ keadaan: "SCHEDULED", dibuka: "2026-10-09T00:00:00.000Z", id: "y" })])[0]?.tanggal?.iso === "2026-10-09T00:00:00.000Z", "the scheduled date is not the earliest");
  return m;
}
export function periksaAksi(f: typeof aksiUtama): string[] {
  const m: string[] = [];
  const ok = (cond: boolean, pesan: string) => { if (!cond) m.push(`unit: S3A-U03: ${pesan}`); };
  ok(f({ pd: false, tugas: [] }) === "siapkan", "nothing assigned is not «Siapkan»");
  ok(f({ pd: false, tugas: [T({ keadaan: "SCHEDULED", dibuka: "2026-10-09T00:00:00.000Z" })] }) === "siapkan", "a scheduled one only is not «Siapkan»");
  ok(f({ pd: false, tugas: [T({ keadaan: "OPEN", mengumpulkan: 0 })] }) === "bukti", "an open assessment is not «Bukti»");
  ok(f({ pd: false, tugas: [T({ keadaan: "CLOSED", mengumpulkan: 4 })] }) === "bukti", "a closed one with submissions is not «Bukti»");
  ok(f({ pd: false, tugas: [T({ keadaan: "CLOSED", mengumpulkan: 0 })] }) === "siapkan", "a closed one with no submissions is not «Siapkan»");
  ok(f({ pd: true, tugas: [T({ keadaan: "OPEN", mengumpulkan: 4 })] }) === "siapkan", "a professional-learning class is not «Siapkan»");
  return m;
}

export const s3aKepalaTests: SelfTest[] = [
  {
    id: "S3A-U01", requires: [],
    run: async () => {
      const c = new Checks();
      const salah = periksaKepala(kepalaKelas);
      c.expect(salah.length === 0, salah.join(" | "));
      // plants: wrong implementations handed to the same checker
      const dasar = kepalaKelas;
      tolak(c, "a count the reading does not hold (outstanding = submitted)", periksaKepala((x) => dasar(x).map((k) => k.isi?.n !== undefined ? { ...k, isi: { ...k.isi, n: x.tugas.find((b) => b.keadaan === "OPEN")?.mengumpulkan ?? 0 } } : k)), /outstanding count|closed sentence/);
      tolak(c, "a professional-learning class given a headline", periksaKepala((x) => dasar({ ...x, pd: false })), /professional-learning class draws a headline/);
      tolak(c, "«every student has submitted» for a class with no students", periksaKepala((x) => dasar({ ...x, murid: x.murid === 0 ? 1 : x.murid, tugas: x.murid === 0 ? x.tugas.map((b) => ({ ...b, mengumpulkan: 1 })) : x.tugas })), /0 students/);
      tolak(c, "the close date said when none is scheduled", periksaKepala((x) => { const r = dasar(x); return r.length > 0 && r[0]!.kunci.startsWith("mengajar.kelas.kepala.dibuka") ? [...r, { kunci: "mengajar.kelas.kepala.tutup" as never, tanggal: { kunci: "tutup" as const, iso: "2026-10-20T00:00:00.000Z" } }] : r; }), /close is said when none/);
      tolak(c, "the first assessment instead of the first with someone outstanding", periksaKepala((x) => dasar({ ...x, tugas: x.tugas.slice(0, 1) })), /outstanding count|lainnya|«Asesmen lain/);
      // the words, counts 1, 5 and 25, both languages, and a date on the school's clock
      const TEKS: Record<string, [string, string]> = Object.fromEntries(HARAPAN.map(([k, i, e]) => [k, [i, e]]));
      for (const n of [1, 5, 25]) {
        const sebagian = teksKepala(kepalaKelas({ pd: false, murid: n + 4, tugas: [T({ keadaan: "OPEN", mengumpulkan: 4 })] }), "id", "Asia/Jakarta");
        const sebagianEn = teksKepala(kepalaKelas({ pd: false, murid: n + 4, tugas: [T({ keadaan: "OPEN", mengumpulkan: 4 })] }), "en", "Asia/Jakarta");
        c.expect(sebagian === `Asesmen sedang dibuka. Belum mengumpulkan: ${n} dari ${n + 4} murid.`, `ID, ${n} outstanding: «${sebagian}»`);
        c.expect(sebagianEn === `An assessment is open. Students who have not submitted: ${n} of ${n + 4}.`, `EN, ${n} outstanding: «${sebagianEn}»`);
        const tutup = teksKepala(kepalaKelas({ pd: false, murid: n, tugas: [T({ keadaan: "CLOSED", mengumpulkan: n, ditutup: "2026-10-01T00:00:00.000Z" })] }), "id", "Asia/Jakarta");
        c.expect(tutup === `Asesmen sudah ditutup. Yang mengumpulkan: ${n} dari ${n} murid.`, `ID, closed, ${n}: «${tutup}»`);
        const lain = teksKepala(kepalaKelas({ pd: false, murid: 40, tugas: Array.from({ length: n + 1 }, (_, i) => T({ keadaan: "OPEN", mengumpulkan: 40 }, `t${i}`)) }), "en", "Asia/Jakarta");
        c.expect(lain === `An assessment is open; every student has submitted. Other open assessments: ${n}.`, `EN, ${n} other open: «${lain}»`);
      }
      // a date on the SCHOOL's clock: 16:30Z on 9 October is 23.30 on 9 October in WIB and 00.30 on 10 October in WITA, never the browser's
      const jadwal = (zona: "Asia/Jakarta" | "Asia/Makassar") => teksKepala(kepalaKelas({ pd: false, murid: 3, tugas: [T({ keadaan: "SCHEDULED", dibuka: "2026-10-09T16:30:00.000Z" })] }), "id", zona);
      c.expect(/9 Okt/.test(jadwal("Asia/Jakarta")) && /10 Okt/.test(jadwal("Asia/Makassar")), `the scheduled date is not on the school's clock: «${jadwal("Asia/Jakarta")}» / «${jadwal("Asia/Makassar")}»`);
      c.expect(teksKepala(kepalaKelas({ pd: false, murid: 3, tugas: [T({ keadaan: "OPEN", mengumpulkan: 1, ditutup: "2026-10-20T10:00:00.000Z" })] }), "id", "Asia/Jakarta").match(/Ditutup \S+, 20 Okt 2026\.$/) !== null, "the scheduled close is not written «Ditutup {date}.» (the weekday and the day, as the page writes every day)");
      void TEKS;
      return c.verdict("the headline of the teacher's class page, from the reading the page already holds (the class headcount, its assessment assignments in effective state, the professional-learning flag): none assigned, scheduled (the earliest date, on the school's clock), open with nobody, some (n of m from the first open assessment with someone outstanding), all, closed (the latest), no students («Kelas ini belum punya murid.» in place of the open and closed sentences), the close date only when scheduled, «other open assessments» only when more than one, and no headline at all for a professional-learning class; read in ID and EN at counts 1, 5 and 25; plants: a wrong count, a headline for a professional-learning class, «every student has submitted» for no students, a close date nobody scheduled, and the wrong assessment are each red");
    },
  },
  {
    id: "S3A-U03", requires: [],
    run: async () => {
      const c = new Checks();
      const salah = periksaAksi(aksiUtama);
      c.expect(salah.length === 0, salah.join(" | "));
      tolak(c, "Siapkan always (today's rule)", periksaAksi(() => "siapkan"), /not «Bukti»/);
      tolak(c, "Bukti for a professional-learning class", periksaAksi((x) => (x.pd ? "bukti" : aksiUtama(x))), /professional-learning class is not/);
      tolak(c, "Bukti for a closed assessment with no submissions", periksaAksi((x) => (x.tugas.some((b) => b.keadaan === "CLOSED") ? "bukti" : aksiUtama(x))), /closed one with no submissions/);
      return c.verdict("the one primary action of the class page by Pete's rule: «Bukti» when an assessment is open or closed with submissions, «Siapkan» when nothing is assigned, nothing is open, only a scheduled one exists, or the class is a professional-learning class; plants: «Siapkan» always (today), «Bukti» for a professional-learning class, and «Bukti» for a closed assessment nobody submitted are each red");
    },
  },
  {
    id: "S3A-U09", requires: [],
    run: async () => {
      const c = new Checks();
      const { t } = await import("../src/lib/hle");
      const tt = t as (k: string, p: string, o: { locale: "id" | "en" }) => string;
      for (const [k, id, en] of HARAPAN) {
        c.expect(tt(k, "educator", { locale: "id" }) === id, `${k} (ID) is «${tt(k, "educator", { locale: "id" })}», Daisy's is «${id}»`);
        c.expect(tt(k, "educator", { locale: "en" }) === en, `${k} (EN) is «${tt(k, "educator", { locale: "en" })}», Daisy's is «${en}»`);
      }
      c.expect(HARAPAN.length === 12 && HARAPAN.filter(([k]) => k.startsWith("mengajar.kelas.kepala.")).length === 9 && HARAPAN.some(([k]) => k === "mengajar.bukti.intro_peserta"), "Daisy's table is not nine headline keys, two changed texts and the participant form of the intro");
      // the two changed texts say the phrase and the own-class progress line, and no retired wording
      for (const bahasa of ["id", "en"] as const) {
        const lm = tt("mengajar.bukti.intro", "educator", { locale: bahasa }), pe = tt("mengajar.bukti.intro_peserta", "educator", { locale: bahasa });
        c.expect(bahasa === "id" ? /\bmurid\b/.test(lm) && /\bpeserta\b/.test(pe) && !/\bmurid\b/.test(pe) : /\bstudents\b/.test(lm) && /\bparticipants\b/.test(pe) && !/\bstudents\b/.test(pe), `the learner and participant forms of the intro (${bahasa}) do not name their own people: «${lm.slice(-70)}» / «${pe.slice(-70)}»`);
      }
      for (const k of ["mengajar.bukti.intro", "mengajar.bukti.intro_peserta", "tur.pg.6.isi"]) for (const bahasa of ["id", "en"] as const) {
        const x = tt(k, "educator", { locale: bahasa });
        c.expect(/Belum dapat disimpulkan|Not enough evidence to say yet/.test(x), `${k} (${bahasa}) does not say the one phrase`);
        c.expect(!/Belum cukup bukti|Not yet enough evidence|bukti resminya cukup|official evidence is enough/.test(x), `${k} (${bahasa}) keeps the retired wording`);
      }
      return c.verdict("Daisy's twelve keys for S3a (nine headline sentences, the two teacher texts and the participant form of the intro), ID and EN, exactly as her table has them (alat/ars3a-harapan.json, lane-daisy-k1-prep c2b659896), read through the dictionary the page uses; the two changed texts say the one phrase and no retired wording");
    },
  },
];
