/**
 * AR-79 · S3a · THE CLASS PAGE'S MATERIAL ROWS, CAPTURED BEFORE THE PAGE IS TOUCHED (spec docs/post-4.1/S3A-SPEC.md row 6 (2) and S3A-U07).
 * A render capture of /mengajar/<class> in the running app, one assignment in each state: ACTIVE in an ordinary class, scheduled (ACTIVE with a start in the future), ended, withdrawn,
 * and ACTIVE in a professional-learning class. For each, which links and hooks exist, which panels open, and the state word. Taken on the page as it is today; after the rewrite
 * the same test must pass unchanged, so the rewrite is proved not to change what a teacher can do with a lesson's schedule.
 *
 *   S3A-U07b  hooks and panels per state (data-akhiri-buka, data-jadwal-buka, data-materi-berakhir, data-materi-riwayat/-jenis, #akhiri, #jadwal, #materi, the state pill)
 */
import { randomBytes } from "node:crypto";
import { Checks, type SelfTest } from "./lib";
import { psql, lit } from "./bob26.test";
import { masuk, teks, GURU, dunia, bersihkan, muat, type Dunia } from "./a1-layar.test";
import { tersusun } from "./konteks-uji";
import type { Komputer } from "./bob29.test";

export type Rekam = { akhiri: string[]; jadwal: string[]; berakhir: string | null; riwayat: Array<[string, string]>; materi: boolean; panelJadwal: boolean; panelAkhiri: boolean; status: string[] };
/** what a teacher can do with the class's material rows, read from the page's own markup */
export function rekamKelas(html: string): Rekam {
  const h = tersusun(html).replace(/<script\b[\s\S]*?<\/script>/g, "");
  const semua = (re: RegExp) => [...h.matchAll(re)].map((x) => x[1]!);
  const baris = [...h.matchAll(/<span class="pin-pill (pin-[a-z]+)"[^>]*>([\s\S]*?)<\/span>/g)].map((x) => `${x[1]}:${teks(x[2]!).trim()}`);
  return {
    akhiri: semua(/data-akhiri-buka="([0-9a-f-]{36})"/g), jadwal: semua(/data-jadwal-buka="([0-9a-f-]{36})"/g),
    berakhir: /data-materi-berakhir="(\d+)"/.exec(h)?.[1] ?? null,
    riwayat: [...h.matchAll(/data-materi-riwayat="([0-9a-f-]{36})"[^>]*data-materi-jenis="([A-Z]+)"/g)].map((x) => [x[1]!, x[2]!] as [string, string]),
    materi: /\bid="materi"/.test(h), panelJadwal: /<form id="jadwal"/.test(h), panelAkhiri: /<form id="akhiri"/.test(h), status: baris,
  };
}
/** the expected record of one state; the la is the assignment under test */
export function periksaRekam(nama: string, r: Rekam, la: string, harap: { akhiri: boolean; jadwal: boolean; berakhir: number | null; riwayat: string | null; status: string; panelJadwal?: boolean; panelAkhiri?: boolean }): string[] {
  const m: string[] = [];
  const ada = (xs: string[]) => xs.includes(la);
  if (ada(r.akhiri) !== harap.akhiri) m.push(`page: S3A-U07b: ${nama}: the «Akhiri» link is ${ada(r.akhiri) ? "drawn" : "absent"}, expected ${harap.akhiri ? "drawn" : "absent"}`);
  if (ada(r.jadwal) !== harap.jadwal) m.push(`page: S3A-U07b: ${nama}: the «Ubah jadwal» link is ${ada(r.jadwal) ? "drawn" : "absent"}, expected ${harap.jadwal ? "drawn" : "absent"}`);
  if ((r.berakhir === null ? null : Number(r.berakhir)) !== harap.berakhir) m.push(`page: S3A-U07b: ${nama}: the closed disclosure counts ${r.berakhir}, expected ${harap.berakhir}`);
  const ri = r.riwayat.find(([id]) => id === la)?.[1] ?? null;
  if (ri !== harap.riwayat) m.push(`page: S3A-U07b: ${nama}: the history row of the assignment is ${ri}, expected ${harap.riwayat}`);
  if (!r.materi) m.push(`page: S3A-U07b: ${nama}: the material section (#materi) is absent`);
  if (!r.status.some((x) => x.endsWith(`:${harap.status}`) || x.includes(harap.status))) m.push(`page: S3A-U07b: ${nama}: no state pill says «${harap.status}» (${r.status.join(" | ")})`);
  if (harap.panelJadwal !== undefined && r.panelJadwal !== harap.panelJadwal) m.push(`page: S3A-U07b: ${nama}: the «Ubah jadwal» panel is ${r.panelJadwal ? "open" : "closed"}, expected ${harap.panelJadwal ? "open" : "closed"}`);
  if (harap.panelAkhiri !== undefined && r.panelAkhiri !== harap.panelAkhiri) m.push(`page: S3A-U07b: ${nama}: the «Akhiri» panel is ${r.panelAkhiri ? "open" : "closed"}, expected ${harap.panelAkhiri ? "open" : "closed"}`);
  return m;
}

/** S3A-U02 and U03 on the rendered page: the headline first, one bar at most (hidden, no role), exactly one primary, the quiet links and their destinations */
export type AksiHalaman = { kepala: string | null; tally: number; tallyAriaHidden: boolean; tallyRole: boolean; kepalaSebelum: boolean; utama: Array<[string, string]>; tenang: Array<[string, string]> };
export function bacaAksi(html: string): AksiHalaman {
  const h = tersusun(html).replace(/<script\b[\s\S]*?<\/script>/g, "");
  const tag = (nama: string) => [...h.matchAll(/<a\b[^>]*>/g)].map((x) => x[0]).filter((x) => x.includes(nama)).map((x) => [new RegExp(`${nama}="([^"]*)"`).exec(x)?.[1] ?? "", /href="([^"]*)"/.exec(x)?.[1] ?? ""] as [string, string]);
  const kepala = /<p class="pin-kepala"[^>]*data-kepala[^>]*>([\s\S]*?)<\/p>/.exec(h)?.[1];
  const iKepala = h.indexOf("data-kepala"), iMenunggu = h.indexOf("data-menunggu-anda"), iPilih = h.indexOf('class="pin-switch"');
  const bar = [...h.matchAll(/<div[^>]*data-tally[^>]*>/g)].map((x) => x[0]);
  return {
    kepala: kepala === undefined ? null : teks(kepala).trim(), tally: bar.length, tallyAriaHidden: bar.every((x) => /aria-hidden="true"/.test(x)), tallyRole: bar.some((x) => /\brole=/.test(x)),
    kepalaSebelum: iKepala >= 0 && (iMenunggu < 0 || iKepala < iMenunggu) && (iPilih < 0 || iKepala < iPilih), utama: tag("data-aksi-utama"), tenang: tag("data-aksi-tenang"),
  };
}
export function periksaAksiHalaman(nama: string, a: AksiHalaman, harap: { kepala: RegExp | null; tally: boolean; utama: string; tenang: string[] }): string[] {
  const m: string[] = [];
  if (harap.kepala === null) { if (a.kepala !== null) m.push(`page: S3A-U02: ${nama}: a headline is drawn where there must be none: «${a.kepala}»`); } else {
    if (a.kepala === null || !harap.kepala.test(a.kepala)) m.push(`page: S3A-U02: ${nama}: the headline is «${a.kepala}», expected ${harap.kepala}`);
    if (!a.kepalaSebelum) m.push(`page: S3A-U02: ${nama}: the headline does not come before the waiting list and the class switcher`);
  }
  if (a.tally > 1) m.push(`page: S3A-U02: ${nama}: ${a.tally} bars, at most one`);
  if (harap.tally !== (a.tally === 1)) m.push(`page: S3A-U02: ${nama}: the bar is ${a.tally === 1 ? "drawn" : "absent"}, expected ${harap.tally ? "drawn" : "absent"}`);
  if (!a.tallyAriaHidden || a.tallyRole) m.push(`page: S3A-U02: ${nama}: the bar is not decoration only (aria-hidden, no role)`);
  if (a.utama.length !== 1) m.push(`page: S3A-U03: ${nama}: ${a.utama.length} primary actions, exactly one`);
  else if (a.utama[0]![0] !== harap.utama) m.push(`page: S3A-U03: ${nama}: the primary is «${a.utama[0]![0]}», expected «${harap.utama}»`);
  const nama2 = a.tenang.map(([k]) => k);
  for (const k of harap.tenang) if (!nama2.includes(k)) m.push(`page: S3A-U03: ${nama}: the quiet link «${k}» is lost`);
  for (const k of nama2) if (!harap.tenang.includes(k)) m.push(`page: S3A-U03: ${nama}: an unexpected quiet link «${k}»`);
  if (a.utama[0] && nama2.includes(a.utama[0][0])) m.push(`page: S3A-U03: ${nama}: the primary «${a.utama[0][0]}» is repeated as a quiet link`);
  return m;
}

export const s3aKelasTests: SelfTest[] = [
  {
    id: "S3A-U07b", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      // plants on the checker: each rewrite that changes what a teacher can do with a lesson is red
      const LA = "11111111-1111-4111-8111-111111111111";
      const dasar: Rekam = { akhiri: [LA], jadwal: [LA], berakhir: null, riwayat: [], materi: true, panelJadwal: false, panelAkhiri: false, status: ["pin-ok:Tersedia"] };
      type Harap = Parameters<typeof periksaRekam>[3];
      const mau: Harap = { akhiri: true, jadwal: true, berakhir: null, riwayat: null, status: "Tersedia" };
      c.expect(periksaRekam("ok", dasar, LA, mau).length === 0, "the expected record is flagged");
      const tanam = (kata: string, r: Rekam, h: Harap, kunci: RegExp) => { const g = periksaRekam(kata, r, LA, h); c.expect(g.length > 0 && kunci.test(g.join(" | ")), `plant not caught: ${kata} (got: ${g.join(" | ") || "nothing"})`); };
      tanam("«Ubah jadwal» link lost", { ...dasar, jadwal: [] }, mau, /«Ubah jadwal» link is absent/);
      tanam("«Akhiri» link lost", { ...dasar, akhiri: [] }, mau, /«Akhiri» link is absent/);
      tanam("a scheduled lesson called «Tersedia»", dasar, { ...mau, status: "Dijadwalkan" }, /no state pill says/);
      tanam("«Ubah jadwal» offered in a professional-learning class", dasar, { ...mau, jadwal: false }, /«Ubah jadwal» link is drawn/);
      tanam("an ended lesson keeping its acts", dasar, { ...mau, akhiri: false, jadwal: false, berakhir: 1 }, /closed disclosure counts/);
      tanam("the history row lost", { ...dasar, akhiri: [], jadwal: [], berakhir: "1" }, { akhiri: false, jadwal: false, berakhir: 1, riwayat: "ENDED", status: "" }, /history row/);
      tanam("the material section lost", { ...dasar, materi: false }, mau, /#materi/);
      tanam("the panel does not open", dasar, { ...mau, panelJadwal: true }, /panel is closed/);
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      const lahir: string[] = [];
      try {
        const guru0 = await masuk(ctx.appUrl!, GURU, `MENGAJAR:${d.inst}`);
        if (!c.expect(typeof guru0 !== "string", String(guru0))) return c.verdict("");
        const guru = guru0 as Komputer;
        const ubah = (set: string) => psql(`begin; set local session_replication_role = replica; update public.learning_assignments set ${set} where id = ${lit(d.la)}; commit;`);
        const lihat = async (jalan: string, bahasa: "id" | "en" = "id") => { guru.kue.set("pintar-lang", bahasa); const r = await guru.halaman(jalan); return { status: r.status, html: await r.text() }; };
        const kelas = `/mengajar/${d.kelas}`;
        const TERSEDIA = "mengajar-status-placeholder";
        // the state words, in the page's own language
        const { t } = await import("../src/lib/hle");
        const kata = (k: string, b: "id" | "en" = "id") => (t as (k: string, p: string, o: { locale: string }) => string)(k, "educator", { locale: b });
        for (const bahasa of ["id", "en"] as const) {
          // A. ACTIVE, open now, in an ordinary class
          ubah("status = 'ACTIVE', available_from = now() - interval '1 day', available_until = now() + interval '30 days'");
          let p = await lihat(kelas, bahasa); c.expect(p.status === 200, `A: ${p.status}`);
          for (const x of periksaRekam(`ACTIVE (${bahasa})`, rekamKelas(p.html), d.la, { akhiri: true, jadwal: true, berakhir: null, riwayat: null, status: kata("mengajar.status.tersedia", bahasa) })) c.expect(false, x);
          // its panels open from the row's own links
          p = await lihat(`${kelas}?jadwal=${d.la}`, bahasa);
          for (const x of periksaRekam(`ACTIVE, ?jadwal (${bahasa})`, rekamKelas(p.html), d.la, { akhiri: true, jadwal: true, berakhir: null, riwayat: null, status: kata("mengajar.status.tersedia", bahasa), panelJadwal: true, panelAkhiri: false })) c.expect(false, x);
          p = await lihat(`${kelas}?akhiri=${d.la}`, bahasa);
          for (const x of periksaRekam(`ACTIVE, ?akhiri (${bahasa})`, rekamKelas(p.html), d.la, { akhiri: true, jadwal: true, berakhir: null, riwayat: null, status: kata("mengajar.status.tersedia", bahasa), panelJadwal: false, panelAkhiri: true })) c.expect(false, x);
          // B. scheduled: ACTIVE with a start in the future (never «Tersedia»)
          ubah("status = 'ACTIVE', available_from = now() + interval '7 days', available_until = now() + interval '30 days'");
          p = await lihat(kelas, bahasa);
          for (const x of periksaRekam(`scheduled (${bahasa})`, rekamKelas(p.html), d.la, { akhiri: true, jadwal: true, berakhir: null, riwayat: null, status: kata("mengajar.status.dijadwalkan", bahasa) })) c.expect(false, x);
          // C. ended: the history row in the closed disclosure; no act left on it
          ubah("status = 'ENDED', available_from = now() - interval '2 days', available_until = now() + interval '30 days'");
          p = await lihat(kelas, bahasa);
          for (const x of periksaRekam(`ended (${bahasa})`, rekamKelas(p.html), d.la, { akhiri: false, jadwal: false, berakhir: 1, riwayat: "ENDED", status: "" })) c.expect(false, x);
          // D. withdrawn
          ubah("status = 'WITHDRAWN'");
          p = await lihat(kelas, bahasa);
          for (const x of periksaRekam(`withdrawn (${bahasa})`, rekamKelas(p.html), d.la, { akhiri: false, jadwal: false, berakhir: 1, riwayat: "WITHDRAWN", status: "" })) c.expect(false, x);
        }
        void TERSEDIA; void lahir;
        // E. ACTIVE in the professional-learning class: «Akhiri» yes, «Ubah jadwal» never (the database refuses it); a ?jadwal request opens no panel
        ubah("status = 'ACTIVE', available_from = now() - interval '1 day', available_until = now() + interval '30 days'");
        const pd = psql(`begin; set local session_replication_role = replica;
          insert into public.learning_assignments (institution_id, plp_release_id, course_id, node_id, academic_period_id, status, assigned_at, available_from, available_until, learning_cycle)
          select x.institution_id, x.plp_release_id, x.course_id, ${lit(d.pd)}, x.academic_period_id, 'ACTIVE', now(), now() - interval '1 day', now() + interval '30 days', x.learning_cycle
            from public.learning_assignments x where x.id = ${lit(d.la)} returning id; commit;`).split("\n").find((x) => /^[0-9a-f-]{36}$/.test(x.trim()))?.trim() ?? "";
        if (c.expect(pd !== "", "the professional-learning assignment was not made")) {
          for (const bahasa of ["id", "en"] as const) {
            let p = await lihat(`/mengajar/${d.pd}`, bahasa); c.expect(p.status === 200, `PD: ${p.status}`);
            for (const x of periksaRekam(`professional learning (${bahasa})`, rekamKelas(p.html), pd, { akhiri: true, jadwal: false, berakhir: null, riwayat: null, status: kata("mengajar.status.tersedia", bahasa) })) c.expect(false, x);
            p = await lihat(`/mengajar/${d.pd}?jadwal=${pd}`, bahasa);
            for (const x of periksaRekam(`professional learning, ?jadwal (${bahasa})`, rekamKelas(p.html), pd, { akhiri: true, jadwal: false, berakhir: null, riwayat: null, status: kata("mengajar.status.tersedia", bahasa), panelJadwal: false })) c.expect(false, x);
          }
        }
      } finally { bersihkan(); }
      return c.verdict("in the running app, on the class page /mengajar/<class> (ID and EN, the streamed page) with one lesson assignment in each state: ACTIVE and open (the «Akhiri» and «Ubah jadwal» links, the state word «Tersedia», each link opening its own panel #akhiri or #jadwal), scheduled (ACTIVE with a start in the future: both links, the word «Dijadwalkan», never «Tersedia»), ended and withdrawn (no act left on the row; one row in the closed disclosure with its own data-materi-jenis), and ACTIVE in a professional-learning class («Akhiri» yes, «Ubah jadwal» never, and a ?jadwal request opens no panel); captured before the page is rewritten, so that the rewrite must keep every one");
    },
  },
  {
    id: "S3A-U02", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      // plants on the checker
      const ok: AksiHalaman = { kepala: "Asesmen sedang dibuka.", tally: 1, tallyAriaHidden: true, tallyRole: false, kepalaSebelum: true, utama: [["bukti", "/x"]], tenang: [["siapkan", "/a"], ["langkah", "/b"]] };
      const mau = { kepala: /dibuka/, tally: true, utama: "bukti", tenang: ["siapkan", "langkah"] };
      c.expect(periksaAksiHalaman("ok", ok, mau).length === 0, "the expected page is flagged");
      const tanam = (kata: string, a: AksiHalaman, kunci: RegExp, h: Parameters<typeof periksaAksiHalaman>[2] = mau) => { const g = periksaAksiHalaman(kata, a, h); c.expect(g.length > 0 && kunci.test(g.join(" | ")), `plant not caught: ${kata} (got: ${g.join(" | ") || "nothing"})`); };
      tanam("a role on the bar", { ...ok, tallyRole: true }, /decoration only/);
      tanam("a bar that is read aloud", { ...ok, tallyAriaHidden: false }, /decoration only/);
      tanam("a row of boxes (two bars)", { ...ok, tally: 2 }, /at most one/);
      tanam("two primaries", { ...ok, utama: [["bukti", "/x"], ["siapkan", "/y"]] }, /exactly one/);
      tanam("a lost quiet link", { ...ok, tenang: [["siapkan", "/a"]] }, /«langkah» is lost/);
      tanam("the primary repeated as a quiet link", { ...ok, tenang: [["bukti", "/a"], ["siapkan", "/a"], ["langkah", "/b"]] }, /repeated/);
      tanam("the headline after the waiting list", { ...ok, kepalaSebelum: false }, /does not come before/);
      tanam("a headline for a class that must have none", ok, /must be none/, { ...mau, kepala: null });
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      try {
        const guru0 = await masuk(ctx.appUrl!, GURU, `MENGAJAR:${d.inst}`);
        const kadep0 = await masuk(ctx.appUrl!, { identitas: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" }, `MENGELOLA:${d.inst}`);
        if (!c.expect(typeof guru0 !== "string" && typeof kadep0 !== "string", `${String(guru0)} ${String(kadep0)}`)) return c.verdict("");
        const [guru, kadep] = [guru0 as Komputer, kadep0 as Komputer];
        const lihat = async (k: Komputer, jalan: string, bahasa: "id" | "en") => { k.kue.set("pintar-lang", bahasa); const r = await k.halaman(jalan); return { status: r.status, html: await r.text() }; };
        const aa = (set: string) => psql(`begin; set local session_replication_role = replica; update public.assessment_assignments set ${set} where node_id = ${lit(d.kelas)}; commit;`);
        const biasa = ["siapkan", "uji-cepat", "ringkasan", "langkah", "bukti"];
        const tanpaPb = (n: string[]) => n; // umpan-balik follows UMPAN_BALIK_TERBUKA (dark today): it is asserted when the flag is on
        const { UMPAN_BALIK_TERBUKA } = await import("../src/lib/umpanbalik-kontrak");
        const tenang = (utama: string, tambah: string[] = []) => tanpaPb([...biasa.filter((x) => x !== utama), ...tambah, ...(UMPAN_BALIK_TERBUKA ? ["umpan-balik"] : [])]);
        for (const bahasa of ["id", "en"] as const) {
          const kata = { id: { dibuka: /^Asesmen sedang dibuka; belum ada murid yang mengumpulkan\. Ditutup \S+, \d+ \S+ \d{4}\. Asesmen lain yang sedang dibuka: 1\.$/, tutup: /^Asesmen sudah ditutup\. Yang mengumpulkan: 0 dari \d+ murid\.$/, tanpa: /^Belum ada asesmen yang ditugaskan di kelas ini\.$/, jadwal: /^Asesmen sudah dijadwalkan; dibuka \S+, \d+ \S+ \d{4}\.$/ },
            en: { dibuka: /^An assessment is open; no student has submitted yet\. Closes \S+, \d+ \S+ \d{4}\. Other open assessments: 1\.$/, tutup: /^The assessment is closed\. Students who submitted: 0 of \d+\.$/, tanpa: /^No assessment has been assigned to this class yet\.$/, jadwal: /^An assessment is scheduled; it opens \S+, \d+ \S+ \d{4}\.$/ } }[bahasa];
          const baca = async (jalan: string) => bacaAksi((await lihat(guru, jalan, bahasa)).html);
          // open, nobody has submitted, two open in the class: the primary is «Bukti»
          aa("status = 'OPEN', opens_at = now() - interval '1 day', closes_at = now() + interval '30 days'");
          for (const x of periksaAksiHalaman(`open (${bahasa})`, await baca(`/mengajar/${d.kelas}`), { kepala: kata.dibuka, tally: true, utama: "bukti", tenang: tenang("bukti") })) c.expect(false, x);
          // closed with nobody submitted: the headline, and the primary is «Siapkan»
          aa("status = 'CLOSED', opens_at = now() - interval '9 days', closes_at = now() - interval '1 day'");
          for (const x of periksaAksiHalaman(`closed (${bahasa})`, await baca(`/mengajar/${d.kelas}`), { kepala: kata.tutup, tally: true, utama: "siapkan", tenang: tenang("siapkan") })) c.expect(false, x);
          // scheduled: a date on the school's clock, no bar (nothing has been submitted of anything), primary «Siapkan»
          aa("status = 'SCHEDULED', opens_at = now() + interval '7 days', closes_at = now() + interval '30 days'");
          for (const x of periksaAksiHalaman(`scheduled (${bahasa})`, await baca(`/mengajar/${d.kelas}`), { kepala: kata.jadwal, tally: false, utama: "siapkan", tenang: tenang("siapkan") })) c.expect(false, x);
          // nothing assigned
          aa("status = 'DRAFT'");
          for (const x of periksaAksiHalaman(`none assigned (${bahasa})`, await baca(`/mengajar/${d.kelas}`), { kepala: kata.tanpa, tally: false, utama: "siapkan", tenang: tenang("siapkan") })) c.expect(false, x);
          // the professional-learning class: no headline, «Siapkan» primary, its record as a quiet link (and no Ringkasan)
          const pd = await baca(`/mengajar/${d.pd}`);
          for (const x of periksaAksiHalaman(`professional learning (${bahasa})`, pd, { kepala: null, tally: false, utama: "siapkan", tenang: ["uji-cepat", "bukti", "catatan", "langkah", ...(UMPAN_BALIK_TERBUKA ? ["umpan-balik"] : [])] })) c.expect(false, x);
          // the leader's class report carries none of it (S3A-U06): the headline and the primary belong to the educator's own class page
          for (const dari of ["pimpinan"]) {
            const r = await lihat(kadep, `/edukator/ringkasan?kelas=${d.kelas}&dari=${dari}`, bahasa);
            const a = bacaAksi(r.html);
            c.expect(r.status < 500 && a.kepala === null && a.utama.length === 0 && a.tenang.length === 0 && a.tally === 0, `the leader's class report (dari=${dari}, ${bahasa}) draws the teacher's headline or actions (${r.status}): ${JSON.stringify(a).slice(0, 200)}`);
          }
        }
        // restore (bersihkan removes the class anyway)
      } finally { bersihkan(); }
      return c.verdict("in the running app, on the teacher's class page (ID and EN, the streamed page): the headline sentence is the first thing under the title, before the waiting list and the class switcher, for an open assessment (nobody has submitted; a close date; another open one), a closed one, a scheduled one (the date on the school's clock) and none assigned, and NONE for a professional-learning class; at most one bar, hidden from assistive technology and with no role; exactly one primary action (Bukti when an assessment is open or closed with submissions, Siapkan otherwise) and every other destination as a quiet row-link under today's conditions, none repeated; and the leader's class report (dari=pimpinan) carries no headline, no primary and no quiet link of the teacher's page; plants: a role on the bar, a bar that is read aloud, two bars, two primaries, a lost quiet link, the primary repeated, the headline after the waiting list, and a headline for a class that must have none are each red");
    },
  },
];
