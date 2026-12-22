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
 *                decision, read through assessment_orientation for that state only; Sharon 08:59Z), else the ended
 *                state with no start; an EXPIRED sitting is scored in time, so it reads as being prepared, under its
 *                own heading (Sharon 08:59Z; Daisy 2536d42f);
 *             then the Pemetaan Awal and the lessons as before. sesiTerbuka is the one «open» rule.
 *   ARC-C302  the callers (Bob 08:49Z, Daisy 49c0c4b2): the home, the chapter panel and «Apa berikutnya» call it
 *             «berjalan» only through sesiTerbuka (never «≠ FINALIZED»); the home and the panel give posisi the
 *             approved retake they already read (catatanBab); a sitting handed in or ended offers no start; an approval
 *             of either instrument offers the instrument's own action (labelTujuan: «Mulai Pemetaan Awal», «Mulai Uji
 *             Penguasaan»), never a bare «Mulai»; siklus.habis never while an approval waits (the home's menunggu,
 *             lanjut's adaSesuatu); the result page's «a later attempt is open» is sesiTerbuka (Sharon); L-64
 *             siklus.di.penguasaan_berjalan in Daisy's words for an open sitting; L-46 siklus.siap.arti in place of
 *             map.intro once every lesson is read; R-1 the chapter in «Langkah berikutnya» keeps its title and its one
 *             status line in «Pembelajaran Anda», with no trail, button or note.
 *   ARC-C303  Daisy's «Row 3: two more step states» (2536d42f): a short heading and an _arti line for handed in
 *             (siklus.di.penguasaan_dikumpulkan) and ended (siklus.di.penguasaan_berakhir), no verdict word; statusKey and
 *             artiKey name them; the _arti line is drawn under the heading on the chapter panel and the home's top card.
 *   ARC-C304  Sharon C-R3-G1 (10:46Z): the time left is never said once the deadline has passed (kalimatSisaJadwal is
 *             null at and after zero, never «kurang dari 1 menit»); lewatTenggat is true exactly when the sitting's
 *             effective deadline (pengerjaan_saya.tenggat, which carries restored stop time) is at or before now, and
 *             never on a held sitting or one with no deadline.
 *   ARC-C305  Sharon C-R3-G1, the player: past the deadline nothing is answerable. Every control the ended or held lock
 *             disables also carries the past-deadline lock (lewat, from lewatTenggat on the server's tenggat), the
 *             keyboard is guarded by it, a status line (data-tenggat-lewat) stands in place of the time left, and the
 *             outbox replay is NOT gated by it, so answers made before the deadline and still queued still send.
 *             Plants on a copy of the source: one button without the lock, the keyboard guard removed, the replay gated.
 *   ARC-C306  Daisy R3-A (02dfed5f): the map's intro belongs to the reading steps only. barisLangkah(p, semuaDibaca) is the
 *             step card's own line: on the Uji Penguasaan step, siklus.kartu.sekali_lagi for an approved retake,
 *             siklus.siap.arti when ready with every lesson read (L-46), else nothing (berjalan, dikumpulkan, waktu_habis,
 *             berakhir have their _arti only); on a reading step the L-46 line or map.intro. The panel draws only it.
 *   ARC-C307  Daisy R3-B: «Apa berikutnya» with a retake approved drops the verdict card (it stays on the result page) and
 *             shows the approval line, «Mulai Uji Penguasaan», then «Lihat bagian yang perlu dipelajari lagi» as a
 *             secondary link.
 *   ARC-C308  Daisy R3-C: in the ended state (berakhir) the home's card says its heading and _arti only; catatanTampil
 *             withholds the chapter's note there, and both of the home's cards ask it.
 *   ARC-C309  Sharon 10:57Z (Daisy's display rule, part of C-R3-G1): between a TIMED sitting's deadline and the close the
 *             state stays berjalan, but the home and the panel say «Waktu Uji Penguasaan sudah habis» with its _arti and no
 *             «Lanjutkan». catatanDari gives lewat_tenggat only for an open, timed, unheld sitting past its deadline (a
 *             held sitting keeps its own state; an untimed one is untouched); posisi carries it as lewatTenggat;
 *             statusKey, artiKey and tanpaMulai read it.
 *   ARC-C310  The player in that window (Daisy c9c4d17f; Sharon 10:57Z (2), (3)): two states in the clock's slot,
 *             pengerjaan.waktu_habis_kirim with no link while answers made before the deadline are still queued, then
 *             pengerjaan.waktu_habis with «Kembali ke Belajar»; the route opened directly is locked from its own server
 *             read (lewatAwal, keadaanAwal), not after the first poll; «Tersimpan» only on the server's acknowledgement;
 *             the home and the panel pass the window to posisi.
 *   ARC-C311  Sharon C-R3-G3 (11:23Z): the lock is judged on the SERVER's clock. selisihJam gives the offset (server now
 *             minus the midpoint of the device's clock around the read); kunciLewat judges past on device time plus that
 *             offset and, once the server's time says past for a deadline, stays locked until a later server read moves
 *             the deadline. With the device 3 min fast the player is not locked before the server's deadline; 3 min slow
 *             and opened at +30 s it stays locked. The player, the countdown and the five-minute notice use the offset;
 *             keadaanSesi returns the server's now; the route passes its request time.
 *   ARC-C312  Daisy R3-E (c1d2907e): the offline note («Sedang luring. …») has its own full-width row under the status
 *             line at every width, never sharing a row with the buttons: it stands outside pin-sbchrome, directly after
 *             the clock's slot, and .pin-baris-penuh takes the bar's whole width.
 *   ARC-C313  L-165 (ledger; Daisy's words, ARC-KATA 02dfed5f): the disabled-answer hint follows the item type. A «Pilih
 *             semua …» question (MCQ_MULTI) says pengerjaan.pilih_dulu_banyak «Pilih paling sedikit satu jawaban dulu.»; a
 *             single-answer one (MCQ_SINGLE) keeps alasan.nonaktif.jawab «Pilih satu jawaban dulu.»; one test per type.
 */
import { Checks, type SelfTest } from "./lib";
import * as siklus from "../src/lib/siklus";
import { readFileSync } from "node:fs";
import { telling, type HleEvent } from "../src/lib/hle";
import * as kontrak from "../src/lib/pengerjaan-kontrak";
import { diterimaDariBacaan, ringkasJawaban } from "../src/lib/kumpulkan";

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
        // Sharon 08:59Z: every EXPIRED sitting is scored in time, so it reads as being prepared, under its own heading
        ["an expired sitting waiting to be scored", { post_session: "p1", post_status: "EXPIRED" }, { ditawarkan: false }, "PENGUASAAN/waktu_habis/false"],
        ["(a) a first attempt ended not counted, no longer on offer", { post_session: "p1", post_status: "TERMINATED" }, { ditawarkan: false }, "PENGUASAAN/berakhir/false"],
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
      // rule 5's «on offer» is read only for its own state (Sharon 08:59Z: assessment_orientation, that state only)
      const perlu = (siklus as unknown as { perluCekTawaran?: (s: unknown, o?: Opsi) => boolean }).perluCekTawaran;
      if (c.expect(typeof perlu === "function", "perluCekTawaran (when rule 5 needs the orientation read) is missing") && perlu) {
        const tanya: Array<[string, Record<string, string | null>, Opsi, boolean]> = [
          ["ended not counted, none in force", { post_session: "p1", post_status: "TERMINATED" }, {}, true],
          ["ended not counted, a result in force", { post_session: "p2", post_status: "TERMINATED", post_in_force: "p1" }, {}, false],
          ["ended not counted, an approval waits", { post_session: "p1", post_status: "TERMINATED" }, { sekaliLagi: true }, false],
          ["open", { post_session: "p1", post_status: "IN_PROGRESS" }, {}, false],
          ["handed in", { post_session: "p1", post_status: "SUBMITTED" }, {}, false],
          ["expired", { post_session: "p1", post_status: "EXPIRED" }, {}, false],
          ["finished", { post_session: "p1", post_status: "FINALIZED", post_in_force: "p1" }, {}, false],
          ["not begun", {}, {}, false],
        ];
        for (const [nama, o, opsi, mau] of tanya) c.expect(perlu(S(o), opsi) === mau, `perluCekTawaran, ${nama}: ${perlu(S(o), opsi)} (expected ${mau})`);
      }
      // (b) on the home: an approved retake leads, so siklus.habis never shows beside it
      const tugas = (t: string) => ({ learning_assignment_id: t, title: t }) as unknown as siklus.Kandidat["tugas"];
      const selesai = { tugas: tugas("A"), posisi: pos(S({ post_session: "p1", post_status: "FINALIZED", post_in_force: "p1" }), L(5, 5)), berjalan: false };
      const lagi = { tugas: tugas("B"), posisi: pos(S({ post_session: "p1", post_status: "FINALIZED", post_in_force: "p1" }), L(5, 5), { sekaliLagi: true }), berjalan: false };
      c.expect(siklus.peringkat([selesai, lagi]).utama?.tugas.title === "B", "an approved retake does not lead the home over a finished chapter");
      return c.verdict("posisi reads open (CREATED, IN_PROGRESS, PAUSED), handed in, approved, in force and on offer in Sharon's order; an approved retake leads the home");
    },
  },
  {
    id: "ARC-C302",
    run: async () => {
      const c = new Checks();
      const baca = (f: string) => readFileSync(f, "utf8");
      const beranda = baca("src/app/belajar/page.tsx"), panel = baca("src/app/belajar/[tugas]/page.tsx");
      const lanjut = baca("src/app/belajar/[tugas]/lanjut/page.tsx"), hasil = baca("src/app/belajar/[tugas]/hasil/page.tsx");
      const kartu = baca("src/components/siklus/KartuTugas.tsx");
      // (a) one «open» rule; never «≠ FINALIZED» for whether a sitting is running
      for (const [nama, src] of [["the home", beranda], ["the chapter panel", panel], ["«Apa berikutnya»", lanjut]] as const) {
        c.expect(!/(post|pre)_status !== "FINALIZED"/.test(src) && /sesiTerbuka\(/.test(src), `${nama} still calls a sitting running by «≠ FINALIZED», or does not use sesiTerbuka`);
      }
      c.expect(/const terbuka = [^;]*sesiTerbuka\(state\.post_status\)/.test(hasil) && !/state\.post_status !== "FINALIZED"/.test(hasil),
        "the result page's «a later attempt is open» is not sesiTerbuka (Sharon 08:44Z)");
      // (b) the approved retake reaches posisi on the home and the panel, from the read they already make
      // rule 5's «on offer» from assessment_orientation, asked only in its own state (Sharon 08:59Z)
      for (const [nama, src] of [["the home", beranda], ["the chapter panel", panel]] as const) {
        c.expect(/perluCekTawaran\(state, \{ sekaliLagi \}\)\s*\?\s*\(await engine\.orientation\(db, state\.post_assignment as string\)\.catch\(\(\) => null\)\) !== null\s*:\s*undefined/.test(src)
          // RESTATED (Sharon 10:57Z): posisi also takes the deadline-to-close window (lewatTenggat, ARC-C309); nothing else
          // RESTATED (AR-C, L-166, Sharon (A) 07:38Z): and an attempt left under the limit (ulang, ARC-L1661/L1662);
          // RESTATED again (Daisy's kesempatan_tersedia, ARC-L1665): the chapter page keeps the numbers, so it passes
          // `ulang: kesempatan !== null`
          && /posisi\(state, lessons, \{ sekaliLagi, ditawarkan(, ulang(: kesempatan !== null)?)?(, lewatTenggat: cat\?\.jenis === "lewat_tenggat" && cat\.instrumen === "POST_TEST")? \}\)/.test(src), `${nama} does not read rule 5's «on offer» from assessment_orientation, in that state only`);
      }
      c.expect(/posisi\(state, lessons, \{[^}]*sekaliLagi[^}]*\}\)/.test(beranda) && /posisi\(state, lessons, \{[^}]*sekaliLagi[^}]*\}\)/.test(panel)
        && /catatanBab\(state\)/.test(panel), "the home or the chapter panel does not give posisi the approved retake (catatanBab)");
      // handed in or ended: no start offered
      c.expect(/tanpaMulai\(k\.posisi\)\s*\?\s*null/.test(beranda.replace(/\s+/g, " ")) && /tanpaMulai\(p\)\s*\?\s*null/.test(panel.replace(/\s+/g, " "))
        && typeof (siklus as unknown as { tanpaMulai?: unknown }).tanpaMulai === "function",
        "a sitting handed in, or ended and no longer on offer, still offers a start on the home or the panel");
      // an approval offers the instrument's own action, never a bare «Mulai» (Daisy 49c0c4b2)
      c.expect(!/sync\.mulai_lagi/.test(beranda), "the home still offers an approval with a bare «Mulai» (sync.mulai_lagi)");
      // siklus.habis never while an approval waits
      c.expect(/const menunggu = [^;]*catatan\.values\(\)[^;]*sekali_lagi/.test(beranda), "the home's menunggu does not count an approval that waits");
      c.expect(/const adaSesuatu =[^;]*disetujui/.test(lanjut), "«Apa berikutnya» says nothing waits while an approved retake waits (adaSesuatu)");
      // L-64: an open sitting's status line
      const w = (telling("siklus.di.penguasaan_berjalan" as HleEvent) ?? {}) as Record<string, string | undefined>;
      c.expect(w.default === "Uji Penguasaan sedang berjalan" && w.en === "The Mastery Check is in progress",
        `siklus.di.penguasaan_berjalan reads «${w.default}» / «${w.en}»; Daisy's §7 words differ`);
      const p = siklus.posisi({ pre_assignment: "a", pre_session: "q", pre_status: "FINALIZED", post_assignment: "b", post_session: "p", post_status: "IN_PROGRESS" } as unknown as Parameters<typeof siklus.posisi>[0], []);
      c.expect(siklus.statusKey(p) === "siklus.di.penguasaan_berjalan", `an open sitting's status line is ${siklus.statusKey(p)}, not siklus.di.penguasaan_berjalan (L-64)`);
      // L-46: with every lesson read, siklus.siap.arti gives the map's intro way
      // RESTATED (Daisy R3-A, 02dfed5f): the rule now lives in barisLangkah, executed here; the panel draws only it (ARC-C306)
      const bl = (siklus as unknown as { barisLangkah?: (p: siklus.Posisi, semua: boolean) => string | null }).barisLangkah;
      const pl = (langkah: string, penguasaan?: string) => ({ langkah, penguasaan } as unknown as siklus.Posisi);
      c.expect(typeof bl === "function" && bl(pl("PELAJARAN"), true) === "siklus.siap.arti" && bl(pl("PENGUASAAN", "siap"), true) === "siklus.siap.arti"
        && bl(pl("PELAJARAN"), false) === "map.intro" && /barisLangkah\(p, semuaDibaca\)/.test(panel),
        "the chapter panel still says map.intro once every lesson is read (L-46)");
      // R-1: the chapter in «Langkah berikutnya» keeps its title and one status line
      c.expect(/diAtas=\{k === utama\}/.test(beranda) && /<KartuTugas[^>]*aksi=\{aksi\(k\)\}/.test(beranda),
        "the home does not tell the list's card that it is the one in «Langkah berikutnya» (R-1)");
      c.expect(/\{diAtas \? null : <JejakSiklus/.test(kartu) && /\{aksi && !diAtas \?/.test(kartu) && /\{catatan && !diAtas \?/.test(kartu),
        "KartuTugas keeps its trail, button or note for the chapter shown above (R-1)");
      return c.verdict("one open rule on every caller; the approved retake reaches posisi and leads; no start on handed in or ended; an approval offers its instrument's action; siklus.habis never while one waits; L-64, L-46 and R-1 as Daisy wrote them");
    },
  },
  {
    id: "ARC-C303",
    run: async () => {
      const c = new Checks();
      const kata: Array<[string, string, string]> = [
        ["siklus.di.penguasaan_dikumpulkan", "Uji Penguasaan sudah dikumpulkan", "The Mastery Check is handed in"],
        // RESTATED (assessment continuity correction; Daisy's words, Sharon's spec §8). Was: «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.» / «Its result is being prepared. You don't need to do anything.»
        ["siklus.di.penguasaan_dikumpulkan_arti", "Hasilnya sedang disiapkan.", "Its result is being prepared."],
        ["siklus.di.penguasaan_berakhir", "Uji Penguasaan sudah berakhir", "The Mastery Check has ended"],
        ["siklus.di.penguasaan_berakhir_arti", "Tanyakan langkah berikutnya kepada guru Anda.", "Ask your teacher what comes next."],
        ["siklus.di.penguasaan_waktu_habis", "Waktu Uji Penguasaan sudah habis", "The Mastery Check's time is up"],
      ];
      for (const [k, id, en] of kata) {
        const w = (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
        c.expect(w.default === id && w.en === en, `${k} reads «${w.default}» / «${w.en}»; Daisy's (2536d42f) differ`);
      }
      const S = (o: Record<string, string | null>) => ({ pre_assignment: "a", pre_session: "q", pre_status: "FINALIZED", post_assignment: "b", post_session: "p", post_status: null, post_in_force: null, ...o }) as unknown as Parameters<typeof siklus.posisi>[0];
      const pos = siklus.posisi as unknown as (s: unknown, l: unknown, o?: { ditawarkan?: boolean }) => siklus.Posisi;
      const arti = (siklus as unknown as { artiKey?: (p: siklus.Posisi) => string | null }).artiKey;
      const kasus: Array<[string, siklus.Posisi, string, string | null]> = [
        ["handed in", pos(S({ post_status: "SUBMITTED" }), []), "siklus.di.penguasaan_dikumpulkan", "siklus.di.penguasaan_dikumpulkan_arti"],
        ["ended, not offered", pos(S({ post_status: "TERMINATED" }), [], { ditawarkan: false }), "siklus.di.penguasaan_berakhir", "siklus.di.penguasaan_berakhir_arti"],
        ["ended, still offered", pos(S({ post_status: "TERMINATED" }), [], { ditawarkan: true }), "siklus.di.penguasaan", null],
        ["expired, being scored (Sharon 08:59Z)", pos(S({ post_status: "EXPIRED" }), []), "siklus.di.penguasaan_waktu_habis", "siklus.di.penguasaan_dikumpulkan_arti"],
        ["open", pos(S({ post_status: "IN_PROGRESS" }), []), "siklus.di.penguasaan_berjalan", null],
      ];
      if (c.expect(typeof arti === "function", "artiKey (the line under a step's heading) is missing") && arti) {
        for (const [nama, p, kunci, a] of kasus) {
          c.expect(siklus.statusKey(p) === kunci && arti(p) === a, `${nama}: ${siklus.statusKey(p)} / ${arti(p)} (expected ${kunci} / ${a})`);
        }
      }
      const panel = readFileSync("src/app/belajar/[tugas]/page.tsx", "utf8"), atas = readFileSync("src/components/siklus/PanelLanjut.tsx", "utf8");
      for (const [nama, src] of [["the chapter panel", panel], ["the home's top card", atas]] as const) {
        c.expect(/<\/h2>\s*\{artiKey\((p|posisi)\) \? <p className="pin-sub" data-arti-langkah="">\{s\(artiKey\((p|posisi)\) as HleEvent\)\}<\/p> : null\}/.test(src),
          `${nama} does not draw the step's _arti line directly under its heading`);
      }
      return c.verdict("handed in and ended each a short heading and an _arti line in Daisy's words (2536d42f), named by statusKey and artiKey, drawn under the heading on the chapter panel and the home's top card");
    },
  },
  {
    id: "ARC-C304",
    run: async () => {
      const c = new Checks();
      const k = kontrak as unknown as Record<string, unknown>;
      const t0 = Date.parse("2026-12-01T10:00:00Z");
      const tg = new Date(t0).toISOString();
      for (const [dt, apa] of [[-30_000, "30 s before"], [-90_000, "90 s before"]] as const) {
        c.expect(kontrak.kalimatSisaJadwal(tg, t0 + dt, "id") !== null, `the time left is said ${apa} the deadline`);
      }
      for (const [dt, apa] of [[0, "at"], [30_000, "30 s after"], [120_000, "120 s after"]] as const) {
        const kal = kontrak.kalimatSisaJadwal(tg, t0 + dt, "id");
        c.expect(kal === null, `the time left is said ${apa} the deadline: «${kal}» (Sharon C-R3-G1: never after zero)`);
      }
      const lewat = k.lewatTenggat as ((x: { tenggat?: string | null; ditahan?: boolean } | null | undefined, kini: number) => boolean) | undefined;
      c.expect(typeof lewat === "function", "pengerjaan-kontrak has no lewatTenggat (the one past-deadline rule)");
      if (typeof lewat === "function") {
        // Sharon 10:57Z (1): the deadline is authoritative_deadline; an UNTIMED sitting (whose tenggat is the schedule's
        // close) is untouched, so the rule asks berbatas_waktu, never infers it from tenggat
        const B = true;
        const kasus: Array<[string, { tenggat?: string | null; ditahan?: boolean; berbatas_waktu?: boolean } | null, number, boolean]> = [
          ["30 s before", { tenggat: tg, ditahan: false, berbatas_waktu: B }, t0 - 30_000, false],
          ["at the deadline", { tenggat: tg, ditahan: false, berbatas_waktu: B }, t0, true],
          ["30 s after", { tenggat: tg, ditahan: false, berbatas_waktu: B }, t0 + 30_000, true],
          ["held, after", { tenggat: tg, ditahan: true, berbatas_waktu: B }, t0 + 30_000, false],
          ["untimed, its window closed 30 s ago", { tenggat: tg, ditahan: false, berbatas_waktu: false }, t0 + 30_000, false],
          ["timing unknown, after", { tenggat: tg, ditahan: false }, t0 + 30_000, false],
          ["no deadline", { tenggat: null, ditahan: false, berbatas_waktu: B }, t0 + 30_000, false],
          ["no state", null, t0 + 30_000, false],
        ];
        for (const [apa, x, kini, mau] of kasus) c.expect(lewat(x, kini) === mau, `lewatTenggat ${apa}: ${lewat(x, kini)} (expected ${mau})`);
      }
      return c.verdict("the time left is said only before the deadline; lewatTenggat is the deadline passed, never on a held sitting or with no deadline");
    },
  },
  {
    id: "ARC-C305",
    run: async () => {
      const c = new Checks();
      const asli = readFileSync(new URL("../src/app/belajar/_components/ItemPlayer.tsx", import.meta.url), "utf8");
      const periksa = (src: string): string[] => {
        const salah: string[] = [];
        // RESTATED (Sharon C-R3-G3, 11:23Z): the player asks kunciLewat, which is lewatTenggat judged on the server's time (ARC-C311)
        if (!/kunciLewat\(/.test(src)) salah.push("the player does not ask kunciLewat (lewatTenggat on the server's time)");
        const tanpa = (src.match(/disabled=\{diakhiri \|\| ditahan(?! \|\| lewat)/g) ?? []).length;
        const dengan = (src.match(/disabled=\{diakhiri \|\| ditahan \|\| lewat/g) ?? []).length;
        if (tanpa > 0) salah.push(`${tanpa} control(s) locked for ended or held but not past the deadline`);
        if (dengan < 10) salah.push(`only ${dengan} control(s) carry the past-deadline lock`);
        const kunci = src.slice(src.indexOf("const onKey"), src.indexOf("window.addEventListener(\"keydown\""));
        if (!/if \(lewat\) return;/.test(kunci)) salah.push("the keyboard is not guarded past the deadline");
        if (!/data-tenggat-lewat=""/.test(src)) salah.push("no status line (data-tenggat-lewat) past the deadline");
        // Daisy R3-D (02dfed5f): her words in the clock's slot, then «Kembali ke Belajar»
        if (!/data-tenggat-lewat="">\s*\{kata\("pengerjaan\.waktu_habis"\)\} <Link className="pin-tautan" href="\/belajar" data-tenggat-lewat-kembali="">\{kata\("tolak\.kembali"\)\}/.test(src))
          salah.push("the past-deadline slot is not Daisy's pengerjaan.waktu_habis then «Kembali ke Belajar» (R3-D)");
        const antre = src.slice(src.indexOf("// ------------------------------------------------------------- the outbox"), src.indexOf("pulihkanRef.current = pulihkan"));
        if (antre.length < 100) salah.push("the outbox section was not found");
        if (/\blewat\b/.test(antre)) salah.push("the outbox replay is gated by the past-deadline lock (queued answers would not send)");
        return salah;
      };
      const hasil = periksa(asli);
      c.expect(hasil.length === 0, `ItemPlayer: ${hasil.join("; ")}`);
      if (hasil.length === 0) {
        const satu = asli.replace(/disabled=\{diakhiri \|\| ditahan \|\| lewat/, "disabled={diakhiri || ditahan");
        c.expect(periksa(satu).length > 0, "planted: one button without the lock is not caught");
        const papan = asli.replace(/if \(lewat\) return;/, "");
        c.expect(periksa(papan).length > 0, "planted: the keyboard guard removed is not caught");
        const i = asli.indexOf("// ------------------------------------------------------------- the outbox");
        const gerbang = asli.slice(0, i + 80) + "\n  // planted\n  if (lewat) return;\n" + asli.slice(i + 80);
        c.expect(periksa(gerbang).length > 0, "planted: the replay gated by the lock is not caught");
      }
      const wh = (telling("pengerjaan.waktu_habis" as HleEvent) ?? {}) as Record<string, string | undefined>;
      const kh = wh.default, ke = wh.en;
      // RESTATED (same). Was: «Waktu sudah habis. Jawaban yang sudah tersimpan akan dinilai.» / «Time is up. Answers already saved will be scored.»
      c.expect(kh === "Waktu sudah habis. Jawaban yang tersimpan sebelum waktu habis akan dinilai." && ke === "Time is up. Answers saved before time was up will be scored.",
        `pengerjaan.waktu_habis is not Daisy's R3-D words: «${kh}» / «${ke}»`);
      return c.verdict("past the deadline every answering control and the keyboard are locked, the clock's slot says Daisy's pengerjaan.waktu_habis then «Kembali ke Belajar», and the outbox still sends; three plants caught");
    },
  },
  {
    id: "ARC-C306",
    run: async () => {
      const c = new Checks();
      const sk = siklus as unknown as Record<string, unknown>;
      const baris = sk.barisLangkah as ((p: siklus.Posisi, semuaDibaca: boolean) => string | null) | undefined;
      c.expect(typeof baris === "function", "siklus has no barisLangkah (the step card's own line)");
      if (typeof baris === "function") {
        const P = (langkah: string, penguasaan?: string): siklus.Posisi =>
          ({ langkah, indeks: 3, pelajaranSelesai: 2, pelajaranTotal: 2, selesai: false, penguasaan } as unknown as siklus.Posisi);
        const kasus: Array<[string, siklus.Posisi, boolean, string | null]> = [
          ["Uji Penguasaan, retake approved", P("PENGUASAAN", "sekali_lagi"), false, "siklus.kartu.sekali_lagi"],
          ["Uji Penguasaan, open", P("PENGUASAAN", "berjalan"), true, null],
          ["Uji Penguasaan, handed in", P("PENGUASAAN", "dikumpulkan"), false, null],
          ["Uji Penguasaan, time up", P("PENGUASAAN", "waktu_habis"), false, null],
          ["Uji Penguasaan, ended", P("PENGUASAAN", "berakhir"), true, null],
          ["Uji Penguasaan, ready, every lesson read", P("PENGUASAAN", "siap"), true, "siklus.siap.arti"],
          ["Uji Penguasaan, ready, lessons left", P("PENGUASAAN", "siap"), false, null],
          ["a reading step, lessons left", P("PELAJARAN"), false, "map.intro"],
          ["a reading step, every lesson read", P("PELAJARAN"), true, "siklus.siap.arti"],
        ];
        for (const [apa, p, semua, mau] of kasus) c.expect(baris(p, semua) === mau, `barisLangkah ${apa}: ${baris(p, semua)} (expected ${mau})`);
      }
      const panel = readFileSync(new URL("../src/app/belajar/[tugas]/page.tsx", import.meta.url), "utf8");
      c.expect(/barisLangkah\(p, semuaDibaca\)/.test(panel), "the chapter panel does not draw barisLangkah's line");
      c.expect(!/s\("map\.intro"\)/.test(panel), "the chapter panel still draws map.intro itself (beside the step's own line)");
      return c.verdict("barisLangkah: the Uji Penguasaan step says only its own line (sekali_lagi, or the L-46 line when ready), never the map's intro; the panel draws only it");
    },
  },
  {
    id: "ARC-C307",
    run: async () => {
      const c = new Checks();
      const src = readFileSync(new URL("../src/app/belajar/[tugas]/lanjut/page.tsx", import.meta.url), "utf8");
      // RESTATED (L-166, Daisy 23:15Z F1): the guard also excludes a retake on offer (!ulangBatas); the rule here, no card while a
      // retake is approved, is unchanged and ARC-L1669 pins the whole guard
      c.expect(/\{!disetujui && !ulangBatas && \(target === "BELUM" \|\| target === "BELUM_CAPAI"\) \?/.test(src),
        "R3-B: the verdict card («Belum lulus. Bab ini sudah selesai dikerjakan.») is drawn while a retake is approved");
      const blok = src.slice(src.indexOf("data-ulang-disetujui"), src.indexOf("data-ulang-disetujui") + 700);
      const iMulai = blok.indexOf('s("siklus.aksi.penguasaan")'), iLihat = blok.indexOf('s("siklus.target.lihat_ulang")');
      c.expect(blok.indexOf('s("hasil.ulang_disetujui")') >= 0 && iMulai > 0 && iLihat > iMulai,
        "R3-B: the approval block is not the approval line, «Mulai Uji Penguasaan», then «Lihat bagian yang perlu dipelajari lagi»");
      c.expect(/<Link className="pin-tautan" href=\{`\/belajar\/\$\{tugas\}\/hasil#ulang`\} data-lihat-ulang="">\{s\("siklus\.target\.lihat_ulang"\)\}/.test(blok),
        "R3-B: «Lihat bagian yang perlu dipelajari lagi» is not a secondary link (pin-tautan) to the result's parts to review");
      return c.verdict("with a retake approved «Apa berikutnya» has no verdict card: the approval line, «Mulai Uji Penguasaan», then the secondary link");
    },
  },
  {
    id: "ARC-C308",
    run: async () => {
      const c = new Checks();
      const sk = siklus as unknown as Record<string, unknown>;
      const tampil = sk.catatanTampil as (<T>(p: siklus.Posisi | null | undefined, cat: T | undefined) => T | undefined) | undefined;
      c.expect(typeof tampil === "function", "siklus has no catatanTampil (whether the home card's note is said)");
      if (typeof tampil === "function") {
        const cat = { jenis: "tidak_dihitung" };
        const P = (penguasaan?: string) => ({ langkah: "PENGUASAAN", penguasaan } as unknown as siklus.Posisi);
        c.expect(tampil(P("berakhir"), cat) === undefined, "R3-C: the ended state still says the chapter's note");
        for (const st of ["siap", "berjalan", "sekali_lagi", "dikumpulkan", "waktu_habis"]) c.expect(tampil(P(st), cat) === cat, `the note is withheld in ${st}`);
        c.expect(tampil(null, cat) === cat, "the note is withheld with no position");
      }
      const home = readFileSync(new URL("../src/app/belajar/page.tsx", import.meta.url), "utf8");
      // RESTATED (AR-C L-166, Daisy's kesempatan_tersedia): the card's line now goes through barisKartu, which says the
      // attempt left on the «ulang» step and otherwise kalimatCatatan; each card still asks catatanTampil first
      const n = (home.match(/(?:kalimatCatatan\(|barisKartu\(\w+, )catatanTampil\(/g) ?? []).length;
      c.expect(n === 2, `R3-C: ${n} of the home's two cards ask catatanTampil before saying the note`);
      return c.verdict("the ended state says its heading and _arti only: catatanTampil withholds the note there, and both of the home's cards ask it");
    },
  },
  {
    id: "ARC-C309",
    run: async () => {
      const c = new Checks();
      const t0 = Date.parse("2026-12-01T10:00:00Z"), tg = new Date(t0).toISOString(), kini = t0 + 30_000;
      const K = (x: Record<string, unknown>) => ({ status: "IN_PROGRESS", ditahan: false, penutupan: null, dihitung: true, tenggat: tg, diperpanjang: 0,
        percobaan_diizinkan: false, berbatas_waktu: true, ...x }) as unknown as kontrak.PengerjaanSaya;
      const jenis = (k: kontrak.PengerjaanSaya, st = "IN_PROGRESS", t = kini) => kontrak.catatanDari("POST_TEST", st, k, false, t)?.jenis ?? null;
      c.expect(jenis(K({})) === "lewat_tenggat", `a timed open sitting 30 s past its deadline reads ${jenis(K({}))}, not lewat_tenggat`);
      c.expect(jenis(K({}), "IN_PROGRESS", t0 - 30_000) === null, "a timed open sitting before its deadline reads past it");
      c.expect(jenis(K({ ditahan: true })) === "ditahan", "a held sitting past its deadline does not keep its own state (ditahan)");
      c.expect(jenis(K({ berbatas_waktu: false })) === null, "an untimed sitting past its schedule's close reads lewat_tenggat (untimed is untouched)");
      c.expect(jenis(K({}), "SUBMITTED") === null, "a handed-in sitting reads lewat_tenggat");
      const st = { pre_assignment: "a", pre_session: "q", pre_status: "FINALIZED", post_assignment: "b", post_session: "p", post_status: "IN_PROGRESS" } as unknown as Parameters<typeof siklus.posisi>[0];
      const lewat = siklus.posisi(st, [], { lewatTenggat: true } as siklus.OpsiPosisi);
      const biasa = siklus.posisi(st, [], {});
      c.expect(lewat.penguasaan === "berjalan", `the window changes the state: ${lewat.penguasaan} (it stays berjalan)`);
      c.expect(siklus.statusKey(lewat) === "siklus.di.penguasaan_waktu_habis", `the window's heading is ${siklus.statusKey(lewat)}`);
      c.expect(siklus.artiKey(lewat) === "siklus.di.penguasaan_dikumpulkan_arti", `the window's line is ${siklus.artiKey(lewat)}`);
      c.expect(siklus.tanpaMulai(lewat) === true, "the window offers «Lanjutkan»");
      c.expect(siklus.statusKey(biasa) === "siklus.di.penguasaan_berjalan" && siklus.tanpaMulai(biasa) === false, "an open sitting before its deadline lost «Lanjutkan» or its heading");
      return c.verdict("between a timed sitting's deadline and the close: berjalan, «Waktu Uji Penguasaan sudah habis» with its line and no «Lanjutkan»; held keeps its own state; untimed untouched");
    },
  },
  {
    id: "ARC-C310",
    run: async () => {
      const c = new Checks();
      const baca = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
      const pemain = baca("../src/app/belajar/_components/ItemPlayer.tsx");
      const rute = baca("../src/app/belajar/_components/PermukaanAsesmen.tsx");
      const home = baca("../src/app/belajar/page.tsx");
      const panel = baca("../src/app/belajar/[tugas]/page.tsx");
      const w = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      const kirim = w("pengerjaan.waktu_habis_kirim");
      // RESTATED (same; the owner's sentence). Was: «Waktu sudah habis. Jawaban Anda sedang dikirim. Biarkan halaman ini terbuka.» / «Time is up. Your answers are being sent. Keep this page open.»
      c.expect(kirim.default === "Waktu sudah habis. PINTAR belum memastikan menerima semua jawaban Anda. Biarkan halaman ini terbuka." && kirim.en === "Time is up. PINTAR has not confirmed receiving all your answers. Keep this page open.",
        `pengerjaan.waktu_habis_kirim is not Daisy's words (c9c4d17f): «${kirim.default}» / «${kirim.en}»`);
      c.expect(/pending > 0 \? \(\s*<span className="pin-time" role="status" data-tenggat-lewat="kirim">\{kata\("pengerjaan\.waktu_habis_kirim"\)\}<\/span>/.test(pemain),
        "while answers are queued past the deadline the slot is not pengerjaan.waktu_habis_kirim alone (no link)");
      c.expect(/data-tenggat-lewat="">\s*\{kata\("pengerjaan\.waktu_habis"\)\} <Link/.test(pemain), "once nothing is queued the slot is not pengerjaan.waktu_habis then «Kembali ke Belajar»");
      // RESTATED (Sharon C-R3-G3): the first-paint lock is the deadline the route found past (kunciLewat's form)
      c.expect(/lewatAwal\?: boolean/.test(pemain) && /useState<string \| null>\(props\.lewatAwal === true \? \(props\.keadaanAwal\?\.tenggat \?\? null\) : null\)/.test(pemain) && /keadaanAwal/.test(pemain),
        "the player is not locked from its first paint (lewatAwal / keadaanAwal from the route)");
      c.expect(/lewatAwal=\{lewatTenggat\(keadaan, kiniPemain\)\}/.test(rute) && /const kiniPemain = await kiniPermintaan\(\);/.test(rute) && /keadaanAwal=\{keadaan\}/.test(rute),
        "the route opened directly does not lock from its own server read of pengerjaan_saya");
      // Sharon (3): «Tersimpan» only on what the server says. RESTATED (assessment continuity correction; the Chief
      // Architect's conditions, 22 Dec; the rule is Sharon's). Was: exactly one setter, the acknowledgement's, after r.ok:
      //   iAcc > 0 && iOk > 0 && iAcc - iOk < 600 && (pemain.match(/setAccepted\(/g) ?? []).length === 1
      // Now: exactly two, each named by its source. The acknowledgement inside `if (r.ok)`, and the server's own read of
      // the counted answer (`ringkasan.diterima`, only from a read that succeeded). A third anywhere is a fault.
      const aturan = baca("../src/lib/kumpulkan.ts");
      const salahTersimpan = (p: string, k: string): string[] => {
        const salah: string[] = [];
        const jumlah = (p.match(/setAccepted\(/g) ?? []).length;
        if (jumlah !== 2) salah.push(`${jumlah} setters, not two`);
        const iAcc = p.indexOf("setAccepted((a) => ({ ...a, [item]: v }));"), iOk = p.lastIndexOf("if (r.ok) {", iAcc);
        if (!(iAcc > 0 && iOk > 0 && iAcc - iOk < 600)) salah.push("the acknowledgement's setter is not inside `if (r.ok)`");
        if (p.indexOf("setAccepted((a) => ({ ...a, ...baru }));") < 0 || !p.includes("const { diterima: baru, seqs } = diterimaDariBacaan(r, serverSeqs.current, sejak, ackKe.current);")) salah.push("the second setter is not fed by the server read");
        const isi: string[] = k.match(/\bditerima\[item\] = [^;]+;/g) ?? [];
        if (!isi.includes("diterima[item] = r.diterima[item];") || isi.some((x) => x !== "diterima[item] = r.diterima[item];" && x !== "diterima[item] = v;")) salah.push(`what the server read feeds it: ${isi.join(" ")}`);
        const panggil = [...p.matchAll(/\bsamakan\(([^,)]*),/g)].map((m) => m[1]).sort().join();
        if (panggil !== "j.ringkasan,ringkasan") salah.push(`the server read is fed from: ${panggil || "nowhere"}`);
        if (!/gantikan\(cur, [^;]*, j\.ok \? j\.ringkasan : undefined, sejak\);/.test(p) || !/if \(j\.ok && !putusRef\.current\) samakan\(j\.ringkasan, sejak\);/.test(p)) salah.push("a read that did not succeed reaches the setter");
        return salah;
      };
      c.expect(salahTersimpan(pemain, aturan).length === 0, `«Tersimpan» (accepted) is set somewhere other than on what the server says: ${salahTersimpan(pemain, aturan).join("; ")}`);
      // planted, each shown red: a setter fed by the held entry; by a read with nothing counted; by a row not counted
      const tanam = (cari: string, ganti: string) => (pemain.includes(cari) ? salahTersimpan(pemain.replace(cari, ganti), aturan).length > 0 : false);
      const tanamAturan = (cari: string, ganti: string) => (aturan.includes(cari) ? salahTersimpan(pemain, aturan.replace(cari, ganti)).length > 0 : false);
      c.expect(tanam("dropEntry(sessionId, e);", "dropEntry(sessionId, e);\n    setAccepted((a) => ({ ...a, [item]: e.value }));"), "planted: a setter fed by the held entry is not caught");
      c.expect(tanamAturan("if (r.diterima[item]) diterima[item] = r.diterima[item];", "diterima[item] = r.diterima[item] ?? t.value!;"), "planted: a setter fed by a read with nothing counted is not caught");
      c.expect(tanamAturan("if (r.diterima[item]) diterima[item] = r.diterima[item];", "if (t.value) diterima[item] = t.value;"), "planted: a setter fed by a row that is not counted is not caught");
      // and what feeds it, executed. A failed read, or a row that is not counted, gives nothing to set
      const baris = [{ presented_item_id: "a", client_seq: 1, posisi: 2 }];
      c.expect(Object.keys(ringkasJawaban(baris, null).diterima).length === 0, "a failed read of the counted rows claims an answer");
      c.expect(Object.keys(ringkasJawaban(baris, [{ presented_item_id: "a", client_seq: 1, generasi: 1, is_final: false }]).diterima).length === 0, "a row that is not counted claims an answer");
      // a slow read that returns after a newer press was acknowledged is dropped for that question (Sharon)
      const lama = ringkasJawaban(baris, [{ presented_item_id: "a", client_seq: 1, generasi: 1, is_final: true }]);
      const pakai = (seq: number, sejak: number, kini: number) => Object.keys(diterimaDariBacaan(lama, { a: seq }, { a: sejak }, { a: kini }).diterima).join();
      c.expect(pakai(1, 0, 0) === "a", "a read with nothing overtaking it is not taken");
      c.expect(pakai(2, 0, 1) === "", "a slow read returning after a newer press puts the older answer back");
      c.expect(pakai(1, 0, 1) === "", "a read overtaken by an acknowledgement of the question is taken");
      c.expect(pakai(2, 1, 1) === "", "a read older than what this page knows PINTAR holds is taken");
      const nHome = (home.match(/lewatTenggat: (catatan\.get\([^)]*\)|cat)\?\.jenis === "lewat_tenggat"/g) ?? []).length;
      c.expect(nHome >= 1, "the home does not pass the window (catatan lewat_tenggat) to posisi");
      c.expect(/lewatTenggat: cat\?\.jenis === "lewat_tenggat"/.test(panel), "the panel does not pass the window to posisi");
      return c.verdict("the player says «sedang dikirim» with no link while queued, then pengerjaan.waktu_habis with «Kembali ke Belajar»; locked from the route's own read; «Tersimpan» only on what the server says (two setters: the acknowledgement, and the server's read of the counted answer; three plants red); home and panel pass the window");
    },
  },
  {
    id: "ARC-C311",
    run: async () => {
      const c = new Checks();
      const k = kontrak as unknown as Record<string, unknown>;
      const kunciLewat = k.kunciLewat as ((kunci: string | null, x: Record<string, unknown> | null, kiniServer: number) => string | null) | undefined;
      const selisihJam = k.selisihJam as ((kiniServer: number, t0: number, t1: number) => number) | undefined;
      c.expect(typeof kunciLewat === "function", "pengerjaan-kontrak has no kunciLewat (the lock judged on the server's clock)");
      c.expect(typeof selisihJam === "function", "pengerjaan-kontrak has no selisihJam (the server-clock offset)");
      if (typeof kunciLewat === "function" && typeof selisihJam === "function") {
        const T = Date.parse("2026-12-01T10:00:00Z"), tg = new Date(T).toISOString(), M = 60_000;
        const K = (x: Record<string, unknown> = {}) => ({ tenggat: tg, ditahan: false, berbatas_waktu: true, ...x });
        // the offset: the server read 10:00:00 while the device read 10:03:00 before and 10:03:00.2 after → about −3 min
        const cepat = selisihJam(T, T + 3 * M, T + 3 * M + 200), lambat = selisihJam(T, T - 3 * M, T - 3 * M + 200);
        c.expect(Math.abs(cepat + 3 * M + 100) < 2 && Math.abs(lambat - 3 * M + 100) < 2, `selisihJam: fast device ${cepat} ms, slow device ${lambat} ms (expected about −180100 and +179900)`);
        // device 3 min FAST, 60 s before the server's deadline: device time reads 2 min past; the server's time says not yet
        const perangkatCepat = T - M + 3 * M;
        c.expect(kunciLewat(null, K(), perangkatCepat + cepat) === null, "a device 3 min fast locks the learner out before the server's deadline");
        // device 3 min SLOW, opened 30 s past the server's deadline: device time reads 2.5 min before; locked, and stays
        const perangkatLambat = T + 30_000 - 3 * M;
        c.expect(kunciLewat(null, K(), perangkatLambat + lambat) === tg, "a device 3 min slow, opened 30 s past the server's deadline, is not locked");
        c.expect(kunciLewat(tg, K(), perangkatLambat) === tg, "a lock for this deadline is lifted by the device's own (slow) clock");
        // only a later server read that moves the deadline unlocks it
        const baru = new Date(T + 10 * M).toISOString();
        c.expect(kunciLewat(tg, K({ tenggat: baru }), T + 31_000) === null, "a deadline moved later by the server does not unlock");
        c.expect(kunciLewat(null, K({ ditahan: true }), T + 31_000) === null && kunciLewat(null, K({ berbatas_waktu: false }), T + 31_000) === null,
          "a held or an untimed sitting is locked");
        c.expect(kunciLewat(null, K(), T - 1) === null && kunciLewat(null, K(), T) === tg, "the lock does not fall exactly at the server's deadline");
      }
      const baca = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
      const pemain = baca("../src/app/belajar/_components/ItemPlayer.tsx");
      const rute = baca("../src/app/belajar/_components/PermukaanAsesmen.tsx");
      const aksi = baca("../src/app/belajar/actions.ts");
      c.expect(/kunciLewat\(lama, jamSesi, Date\.now\(\) \+ selisih\.current\)/.test(pemain), "the player's tick does not judge the lock with kunciLewat on device time plus the server offset");
      c.expect(!/lewatTenggat\(jamSesi, Date\.now\(\)\)/.test(pemain), "the player still judges the deadline on the device's clock alone");
      c.expect(/kalimatSisaJadwal\(jamSesi\.tenggat, Date\.now\(\) \+ selisih\.current/.test(pemain) && /perluSisaLima\(jamSesi, Date\.now\(\) \+ selisih\.current/.test(pemain),
        "the countdown and the five-minute notice do not use the server offset");
      c.expect(/selisih\.current = selisihJam\(r\.sekarang, t0, t1\)/.test(pemain), "each keadaanSesi read does not refresh the server offset");
      c.expect(/sekarang: Date\.now\(\)/.test(aksi.slice(aksi.indexOf("export async function keadaanSesi"), aksi.indexOf("export async function keadaanSesi") + 800)),
        "keadaanSesi does not return the server's now");
      c.expect(/kiniServer=\{kiniPemain\}/.test(rute), "the route does not pass its request time (kiniServer) to the player");
      return c.verdict("the lock and the countdown are judged on the server's clock (offset from the request time and each read); a device 3 min fast is not locked early, 3 min slow stays locked; only a moved deadline unlocks");
    },
  },
  {
    id: "ARC-C312",
    run: async () => {
      const c = new Checks();
      const pemain = readFileSync(new URL("../src/app/belajar/_components/ItemPlayer.tsx", import.meta.url), "utf8");
      const css = readFileSync(new URL("../src/app/experience.css", import.meta.url), "utf8");
      const krom = pemain.slice(pemain.indexOf('<span className="pin-sbchrome">'), pemain.indexOf('<span className="pin-sbchrome">') + 400);
      c.expect(!/sync\.offline/.test(krom), "R3-E: the offline note still shares the row with the buttons (inside pin-sbchrome)");
      const iNote = pemain.indexOf('<p className="pin-luring pin-baris-penuh" role="status" data-luring="">{kata("sync.offline")}</p>');
      const iKrom = pemain.indexOf('<span className="pin-sbchrome">');
      c.expect(iNote > 0 && iNote < iKrom, "R3-E: the offline note is not its own row (pin-baris-penuh, role=status) directly before the buttons");
      c.expect(/\.pin-soalbar \.pin-baris-penuh \{[^}]*flex: 1 1 100%/.test(css), "R3-E: .pin-baris-penuh does not take the bar's whole width");
      return c.verdict("the offline note has its own full-width row under the status line, never beside the buttons");
    },
  },
  {
    id: "ARC-C313",
    run: async () => {
      const c = new Checks();
      const w = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      const banyak = w("pengerjaan.pilih_dulu_banyak"), satu = w("alasan.nonaktif.jawab");
      c.expect(banyak.default === "Pilih paling sedikit satu jawaban dulu." && banyak.en === "Choose at least one answer first.",
        `L-165: pengerjaan.pilih_dulu_banyak is not Daisy's words: «${banyak.default}» / «${banyak.en}»`);
      c.expect(satu.default === "Pilih satu jawaban dulu." && satu.en === "Choose one answer first.", `alasan.nonaktif.jawab changed: «${satu.default}» / «${satu.en}»`);
      const pemain = readFileSync(new URL("../src/app/belajar/_components/ItemPlayer.tsx", import.meta.url), "utf8");
      c.expect(/const banyak = current\.item\.item_type === "MCQ_MULTI";/.test(pemain), "L-165: the player does not ask the current item's type for the hint");
      // per item type: MCQ_MULTI → the «at least one» hint; MCQ_SINGLE (else) → the single-answer hint
      c.expect(/\(banyak \? <AlasanNonaktif id="jawab-alasan">\{kata\("pengerjaan\.pilih_dulu_banyak"\)\}<\/AlasanNonaktif> : <AlasanNonaktif id="jawab-alasan">\{kata\("alasan\.nonaktif\.jawab"\)\}<\/AlasanNonaktif>\)/.test(pemain),
        "L-165: a «Pilih semua» (MCQ_MULTI) question is told «Pilih satu jawaban dulu.»; a single-answer one must keep it");
      return c.verdict("the disabled-answer hint follows the item type: MCQ_MULTI «Pilih paling sedikit satu jawaban dulu.», MCQ_SINGLE «Pilih satu jawaban dulu.»");
    },
  },
];
