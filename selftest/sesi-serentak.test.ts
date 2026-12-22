/**
 * Which answer is final when two requests meet, and whom the database answers, on real connections (acceptance C08 and
 * the refusals). The assessment page reads before it sends a held answer; what the database itself decides is proven
 * here. Committed on new learners' own Pemetaan Awal sittings, which are removed afterwards.
 *
 *   SESI-C01  (a) a second session takes the sitting over while the first sends a later number: the first is refused, the
 *             second's answer is final; (b) two sends of one number for one question: the first recorded stays, the other
 *             is refused PR001 with that number
 *   SESI-D01  another signed-in learner, and somebody signed out, are refused the sitting's paper and answers, sending,
 *             handing in and its state
 *   SESI-C04  a hand-in and an answer at the same moment, on two connections, for the session that started the sitting and
 *             for one that has taken it over. Hand-in first: the answer waits, is refused, no row is written. Answer first:
 *             the hand-in waits, and the result counts that answer. Plant for the first half: take «for update» off the
 *             sitting's select in pengerjaan_gerbang. The second half is held twice (the answer's own lock on the sitting,
 *             and the hand-in's update of that row), so no one-line change turns it red.
 *
 * A send held over two changes of session is SESI-C02's and SESI-C03's, below; what a read of PINTAR does to the choice
 * on screen and to the held one is SESI-T01's table.
 */
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { belumDisimpan, masihTerbaru, ringkasJawaban, sameAnswer, sesudahBaca, tidakPernahDikirim, type Entry, type Layar } from "../src/lib/kumpulkan";
import { Checks, type SelfTest } from "./lib";

const db = () => process.env.SUPABASE_DB_URL!;
const ARG = ["-X", "-v", "ON_ERROR_STOP=1", "-qAt"];

function sekarang(sql: string): { ok: boolean; out: string } {
  const r = spawnSync("psql", [...ARG, "-c", sql, db()], { encoding: "utf8" });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.status === 0 ? "" : (r.stderr ?? "")}`.trim() };
}

/** As «sekarang», errors with their SQLSTATE. */
function dengan(sql: string): { ok: boolean; out: string } {
  const r = spawnSync("psql", [...ARG, "-v", "VERBOSITY=verbose", "-c", sql, db()], { encoding: "utf8" });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.status === 0 ? "" : (r.stderr ?? "")}`.trim() };
}

/** Its own connection; the result is what it printed, errors with their SQLSTATE and DETAIL. */
function bersamaan(sql: string): Promise<{ ok: boolean; out: string }> {
  return new Promise((selesai) => {
    const p = spawn("psql", [...ARG, "-v", "VERBOSITY=verbose", "-c", sql, db()], { stdio: ["ignore", "pipe", "pipe"] });
    let buf = "";
    p.stdout.setEncoding("utf8");
    p.stderr.setEncoding("utf8");
    p.stdout.on("data", (d: string) => (buf += d));
    p.stderr.on("data", (d: string) => (buf += d));
    p.on("close", (kode) => selesai({ ok: kode === 0, out: buf.trim() }));
  });
}

/** Whether the connection marked `tanda` is holding its transaction. The marker leads the query: the activity view cuts a long one. */
async function tidur(tanda: string): Promise<boolean> {
  for (let i = 0; i < 200; i++) {
    const n = sekarang(`select count(*) from pg_stat_activity where wait_event = 'PgSleep' and query like '%${tanda}%' and pid <> pg_backend_pid()`);
    if (n.ok && n.out !== "0") return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

/** Loads the fixture helpers once; a short tag that keeps this run's learners apart from any other. */
function siapkan(c: Checks, repoRoot: string): string | null {
  for (const f of ["fable01.sql", "fable03.sql", "fable04.sql", "fable06.sql", "fable09.sql"]) {
    const r = spawnSync("psql", [...ARG, "-1", "-f", join(repoRoot, "selftest", "db", f), db()], { encoding: "utf8" });
    if (!c.expect(r.status === 0, `selftest/db/${f} could not be loaded: ${(r.stderr ?? "").trim().split("\n")[0]}`)) return null;
  }
  return randomUUID().slice(0, 8);
}

/** A new learner in the fixture's class with a Pemetaan Awal sitting started on session `sesi`, committed. */
function buatSesi(c: Checks, tag: string, sesi: string): { s: string; u: string } | null {
  const siap = sekarang(`
    begin;
    select selftest.as_owner();
    do $p$
    declare f record; v_k uuid; v_u uuid; v_p uuid; v_e uuid;
    begin
      select * into f from selftest.cycle_fixture();
      select la.node_id into v_k from public.learning_assignments la where la.id = f.la;
      v_u := selftest.f06p10_person('serentak-${tag}');
      select a.person_id into v_p from public.accounts a where a.auth_user_id = v_u;
      insert into public.enrollments (person_id, institution_id, academic_period_id, programme_id, status)
      select v_p, e.institution_id, e.academic_period_id, e.programme_id, 'ACTIVE'
        from public.memberships mm join public.enrollments e on e.id = mm.enrollment_id
       where mm.node_id = v_k and mm.valid_to is null limit 1
      returning id into v_e;
      insert into public.memberships (enrollment_id, node_id, academic_period_id)
      select v_e, v_k, e.academic_period_id from public.enrollments e where e.id = v_e;
      perform set_config('request.jwt.claims', json_build_object('sub', v_u, 'role', 'authenticated', 'session_id', '${sesi}')::text, true);
      perform set_config('request.jwt.claim.sub', v_u::text, true);
      set local role authenticated;
      perform public.start_learning_session(f.aa_pre);
      reset role;
    end $p$;
    commit;
    select s.id || ' ' || a.auth_user_id
      from public.accounts a join public.assessment_sessions s on s.person_id = a.person_id
      join auth.users u on u.id = a.auth_user_id
     where u.email = 'serentak-${tag}@bootstrap.pintar.test';`);
  const [s, u] = (siap.out.split("\n").pop() ?? "").split(" ");
  if (!c.expect(siap.ok && /^[0-9a-f-]{36}$/.test(s ?? "") && /^[0-9a-f-]{36}$/.test(u ?? ""), `the sitting could not be made: ${siap.out.slice(0, 300)}`)) return null;
  return { s, u };
}

/** Removes the one sitting and the learner's place in the class; the fixture itself is left as it was. */
function hapusSesi(c: Checks, s: string, u: string) {
  const bersih = sekarang(`
    begin;
    set local session_replication_role = replica;
    delete from public.responses r using public.presented_items p where r.presented_item_id = p.id and p.session_id = '${s}';
    delete from public.presented_item_views where session_id = '${s}';
    delete from public.presented_items where session_id = '${s}';
    delete from public.assessment_sessions where id = '${s}';
    delete from public.memberships m using public.enrollments e, public.accounts a where m.enrollment_id = e.id and e.person_id = a.person_id and a.auth_user_id = '${u}';
    delete from public.enrollments e using public.accounts a where e.person_id = a.person_id and a.auth_user_id = '${u}';
    commit;`);
  c.expect(bersih.ok, `the sitting could not be removed: ${bersih.out.slice(0, 200)}`);
}

/** The claims PostgREST sets for a signed-in caller, then that role. */
const masuk = (u: string, sesi: string) => `select set_config('request.jwt.claims', json_build_object('sub', '${u}', 'role', 'authenticated', 'session_id', '${sesi}')::text, true), `
  + `set_config('request.jwt.claim.sub', '${u}', true); set local role authenticated;`;

/*
 * What an answer was chosen over, and what the database counts when answers meet (migration 20270203100000).
 *
 *   SESI-C02  one sitting per case: a quick second choice arriving first; in order; a send held over two changes of
 *             session, and its repeat; three tabs with a renumbering; a caller that states nothing; a stamp compared
 *             exactly and an empty one never matching; a number at or below the counted one; what session_answers returns;
 *             past the late window; the bound on the list of own stamps
 *   SESI-C03  sends that meet at the same moment on real connections, and four changes of session in turn with a send
 *             held at each
 */

/** Whether this database takes what an answer was chosen over. Without it the calls leave it out, so what is counted is still read. */
const adaDasar = () => sekarang(`select count(*) from pg_proc where proname = 'record_answer' and 'p_dilihat' = any(proargnames)`).out !== "0";

let urutStempel = 0;
/** A stamp no other choice of this run has. */
const stempel = () => `2026-01-01T00:00:00.${String(++urutStempel).padStart(6, "0")}Z`;

type Dasar = { stempel: string; dilihat?: string | null; sendiri?: string[] };
type Balasan = { ok: boolean; out: string; hasil: string; id: string };

/** The one question every case uses, its sitting, and the calls a page makes about it. */
function meja(s: string, u: string) {
  const soal = `(select p.id from public.presented_items p join public.items i on i.id = p.item_id
    where p.session_id = '${s}' and i.item_type = 'MCQ_SINGLE' order by p.position limit 1)`;
  const punyaDasar = adaDasar();
  // without `d` the caller states nothing, as a page loaded before the change does
  const sql = (sesi: string, seq: number, posisi: number, d?: Dasar, tahan = false, tanda = "") => {
    const lebih = d && punyaDasar
      ? `, p_dilihat => ${d.dilihat ? `'${d.dilihat}'` : "null"}, p_sendiri => array[${(d.sendiri ?? []).map((x) => `'${x}'`).join(",")}]::timestamptz[]`
      : "";
    return `${tanda}begin; select set_config('t.soal', ${soal}::text, true); ${masuk(u, sesi)}
      select outcome || ' ' || response_id from public.record_answer(current_setting('t.soal')::uuid, ${seq}, '{"posisi": ${posisi}}'::jsonb,
        ${d ? `'${d.stempel}'` : "null"}${lebih});${tahan ? " select pg_sleep(2);" : ""} commit;`;
  };
  const baca = (r: { ok: boolean; out: string }): Balasan => {
    const m = /(RECORDED|ACKNOWLEDGED)(\+[a-z_]+)? ([0-9a-f-]{36})/.exec(r.out);
    return { ok: r.ok, out: r.out, hasil: m ? `${m[1]}${m[2] ?? ""}` : (/PR0\d\d/.exec(r.out)?.[0] ?? r.out.slice(0, 160)), id: m?.[3] ?? "" };
  };
  return {
    sql,
    baca,
    kirim: (sesi: string, seq: number, posisi: number, d?: Dasar) => baca(dengan(sql(sesi, seq, posisi, d))),
    /** The row that counts, as scoring chooses it. */
    dihitung: () => sekarang(`select r.id from public.responses r where r.presented_item_id = ${soal} and r.is_final order by r.generasi desc, r.client_seq desc limit 1`).out,
    baris: () => Number(sekarang(`select count(*) from public.responses r where r.presented_item_id = ${soal}`).out),
    ambil: (sesi: string) => sekarang(`begin; ${masuk(u, sesi)} select public.lanjutkan_di_sini('${s}'); commit;`),
    soal,
  };
}

/*
 * SESI-T01 · WHAT BECOMES OF THE CHOICE ON SCREEN AND OF THE HELD ONE WHEN PINTAR'S ANSWER IS READ, one table. Each
 * cell is one sitting of one learner. `a` is what PINTAR counted when the page loaded, `b` the learner's choice, `c` another
 * tab's or device's, `d` a second choice made while `b` was on its way. A cell is «shown/counted/said»: the option on
 * screen, the option PINTAR counts, and what the page says (`lama`: an earlier choice was not sent; `tolak`: it was not
 * used, a newer answer was saved; `telat`: stored after time was up). A held `b` was sent (`balasan_hilang`: it arrived;
 * `tertahan`: it did not), certainly never left the device (`belum_terkirim`), or was left by an earlier build, which
 * marked nothing and so counts as sent (`tanpa_tanda`). The four columns: after the read («looks
 * again»), then after «Simpan», after «Kumpulkan», and after a reload, each from the read.
 *
 * THE KINDS. Where a tap saves at once (Pemetaan Awal) a choice is never «chosen, not saved»: those rows are «Simpan»
 * only, and «Simpan» in the other rows is a second tap there. The database decides the same for both kinds.
 *
 * The read, `sesudahBaca`, `belumDisimpan`, `masihTerbaru` and the database are the real ones. What the player does with
 * them when it sends is restated here in `kirim` and `ulang`; the player itself is walked in audit/b8-jalan.mjs.
 */
type Halaman = "tanpa" | "belum" | "balasan_hilang" | "tertahan" | "belum_terkirim" | "tanpa_tanda" | "kedua";
type Temuan = "kosong" | "sama" | "lama" | "baru" | "telat" | "tolak" | "sendiri";
const JENIS: Record<Halaman, "keduanya" | "simpan"> = {
  tanpa: "keduanya", belum: "simpan", balasan_hilang: "keduanya", tertahan: "keduanya", belum_terkirim: "simpan", tanpa_tanda: "keduanya", kedua: "simpan",
};
/** Cells that cannot happen: PINTAR has the choice whose reply was lost, so it holds something and something newer than `a`. */
const TAK_MUNGKIN = ["balasan_hilang|kosong", "balasan_hilang|lama"];
const TABEL: Record<string, [string, string, string, string]> = {
  "tanpa|kosong": ["-/-/", "-/-/", "-/-/", "-/-/"],
  "tanpa|sama": ["a/a/", "a/a/", "a/a/", "a/a/"],
  "tanpa|lama": ["a/a/", "a/a/", "a/a/", "a/a/"],
  "tanpa|baru": ["c/c/", "c/c/", "c/c/", "c/c/"],
  "tanpa|telat": ["a/a/telat", "a/a/telat", "a/a/telat", "a/a/telat"],
  "tanpa|tolak": ["c/c/tolak", "c/c/tolak", "c/c/tolak", "c/c/tolak"],
  "belum|kosong": ["b/-/", "b/b/", "b/b/", "-/-/"],
  "belum|sama": ["b/b/", "b/b/", "b/b/", "b/b/"],
  "belum|lama": ["b/a/", "b/b/", "b/b/", "a/a/"],
  "belum|baru": ["c/c/lama", "c/c/lama", "c/c/lama", "c/c/lama"],
  "belum|telat": ["b/a/telat", "a/a/telat", "a/a/telat", "a/a/telat"],
  "belum|tolak": ["c/c/lama+tolak", "c/c/lama+tolak", "c/c/lama+tolak", "c/c/lama+tolak"],
  "balasan_hilang|sama": ["b/b/", "b/b/", "b/b/", "b/b/"],
  "balasan_hilang|baru": ["b/c/", "c/c/tolak", "c/c/tolak", "c/c/tolak"],
  "balasan_hilang|telat": ["b/a/telat", "a/a/telat", "a/a/telat", "a/a/telat"],
  "balasan_hilang|tolak": ["b/c/tolak", "c/c/tolak", "c/c/tolak", "c/c/tolak"],
  "tertahan|kosong": ["b/-/", "b/b/", "b/b/", "b/b/"],
  "tertahan|sama": ["b/b/", "b/b/", "b/b/", "b/b/"],
  "tertahan|lama": ["b/a/", "b/b/", "b/b/", "b/b/"],
  "tertahan|baru": ["b/c/", "c/c/tolak", "c/c/tolak", "c/c/tolak"],
  "tertahan|telat": ["b/a/telat", "a/a/telat", "a/a/telat", "a/a/telat"],
  "tertahan|tolak": ["b/c/tolak", "c/c/tolak", "c/c/tolak", "c/c/tolak"],
  "belum_terkirim|kosong": ["b/-/", "b/b/", "b/b/", "b/b/"],
  "belum_terkirim|sama": ["b/b/", "b/b/", "b/b/", "b/b/"],
  "belum_terkirim|lama": ["b/a/", "b/b/", "b/b/", "b/b/"],
  "belum_terkirim|baru": ["b/c/", "c/c/tolak", "c/c/lama", "c/c/lama"],
  "belum_terkirim|telat": ["b/a/telat", "a/a/telat", "a/a/lama+telat", "a/a/lama+telat"],
  "belum_terkirim|tolak": ["b/c/tolak", "c/c/tolak", "c/c/lama+tolak", "c/c/lama+tolak"],
  "tanpa_tanda|baru": ["b/c/", "c/c/tolak", "c/c/tolak", "c/c/tolak"],
  "kedua|lama": ["d/a/", "d/d/", "d/d/", "b/b/"],
  "kedua|sendiri": ["d/b/", "d/d/", "d/d/", "b/b/"],
  "kedua|baru": ["c/c/lama", "c/c/lama", "c/c/lama+tolak", "c/c/lama+tolak"],
  "kedua|tolak": ["c/c/lama+tolak", "c/c/lama+tolak", "c/c/lama+tolak", "c/c/lama+tolak"],
};
const HURUF = ["-", "a", "b", "c", "d"];
const posisi = (h: string) => HURUF.indexOf(h);
const huruf = (v: unknown) => HURUF[(v as { posisi?: number } | undefined)?.posisi ?? 0];

/** One cell's sitting and page: what PINTAR holds, what the page holds, and the player's acts on them. */
function sel(c: Checks, s: string, u: string, sesi: string, halaman: Halaman, temuan: Temuan) {
  const m = meja(s, u);
  const butir = sekarang(`select ${m.soal}::text`).out;
  const layarSendiri: string[] = [];
  let antre: Entry[] = [];
  let layar: Layar | undefined;
  let diterima: { posisi: number } | undefined;
  let idDihitung: string | null = null;
  const kata = new Set<string>();
  const simpanan = new Set<string>();   // the device keeps «not sent» and «not used» over a reload, until «Mengerti»
  let seqServer = 0;
  let terkirim = 0;                     // the highest number the device has had acknowledged
  const catat = (seq: number, h: string, d: { stempel: string; dilihat?: string | null; sendiri?: string[] }) => m.kirim(sesi, seq, posisi(h), d);
  const baca = () => {
    const r = sekarang(`begin; ${masuk(u, sesi)} select json_build_object(
      'jawaban', coalesce((select json_agg(x) from public.session_answers('${s}') x), '[]'),
      'dihitung', coalesce((select json_agg(x) from (select presented_item_id, client_seq, generasi, is_final, client_asserted_at from public.responses where session_id = '${s}') x), '[]'),
      'sebab', coalesce((select json_agg(x) from public.session_uncounted('${s}') x), '[]')); commit;`);
    const j = JSON.parse(r.out.slice(r.out.indexOf('{"jawaban"'))) as { jawaban: Parameters<typeof ringkasJawaban>[0]; dihitung: Parameters<typeof ringkasJawaban>[1]; sebab: Parameters<typeof ringkasJawaban>[2] };
    return ringkasJawaban(j.jawaban, j.dihitung, j.sebab);
  };
  /** a read taken onto the page, as `samakan` does it */
  const lihat = () => {
    const r = baca();
    seqServer = Math.max(seqServer, r.tertinggi[butir]?.seq ?? 0);
    const v = r.diterima[butir] as { posisi: number } | undefined;
    if (v) {
      const h = sesudahBaca({ layar, diterima, antre, sendiri: layarSendiri }, { nilai: v, id: r.id?.[butir] ?? null, stempel: r.stempel?.[butir] ?? null });
      layar = h.layar;
      if (h.kabar) simpanan.add("lama");
      diterima = v;
      idDihitung = r.id?.[butir] ?? null;
    }
    if (r.tidakDihitung.includes(butir)) kata.add("telat");
    if (r.ditolak?.includes(butir)) kata.add("tolak");
    return r;
  };
  const buang = (e: Entry) => {
    antre = antre.filter((x) => x !== e);
    if (layar && sameAnswer(layar.nilai, e.value)) layar = undefined;
  };
  /** the player takes a choice: its number, its stamp, and what it was chosen over */
  const ambil = (nilai: { posisi: number }, dilihat: string | null): Entry => {
    const nomor = 1 + Math.max(seqServer, ...antre.map((e) => e.clientSeq));
    const e: Entry = { presentedItemId: butir, clientSeq: nomor, value: nilai, dasar: seqServer, stempel: stempel(), dilihat, sendiri: [...layarSendiri], dikirim: false };
    layarSendiri.push(e.stempel!);
    antre.push(e);
    return e;
  };
  const kirim = (e: Entry) => {
    e.dikirim = true;
    let r = catat(e.clientSeq, huruf(e.value), { stempel: e.stempel!, dilihat: e.dilihat, sendiri: e.sendiri });
    if (r.hasil === "PR001") {
      e.clientSeq = 1 + baca().tertinggi[butir].seq;
      r = catat(e.clientSeq, huruf(e.value), { stempel: e.stempel!, dilihat: e.dilihat, sendiri: e.sendiri });
    }
    if (!c.expect(/^(RECORDED|ACKNOWLEDGED)/.test(r.hasil), `${halaman}|${temuan}: a send was answered ${r.hasil}`)) return;
    seqServer = Math.max(seqServer, e.clientSeq);
    terkirim = Math.max(terkirim, e.clientSeq);
    if (r.hasil.endsWith("+retained_unscored")) { kata.add("telat"); buang(e); }
    else if (r.hasil.endsWith("+superseded")) { if (!antre.some((x) => x.clientSeq > e.clientSeq)) { simpanan.add("tolak"); buang(e); } else antre = antre.filter((x) => x !== e); }
    else { antre = antre.filter((x) => x !== e); idDihitung = r.id; diterima = e.value as { posisi: number }; }
  };
  /** the held choices, sent again only while each is still the latest */
  const ulang = () => {
    for (const e of [...antre].sort((a, b) => a.clientSeq - b.clientSeq)) {
      const r = baca();
      const server = r.tertinggi[butir];
      if (masihTerbaru(e, server, terkirim)) { kirim(e); continue; }
      if (server?.seq === e.clientSeq && !tidakPernahDikirim(e) && r.tidakDihitung.includes(butir)) kata.add("telat");
      else simpanan.add(tidakPernahDikirim(e) ? "lama" : "tolak");
      buang(e);
    }
    lihat();
  };

  const lain = (h: string, dilihat: string | null) => catat(1 + (baca().tertinggi[butir]?.seq ?? 0), h, { stempel: stempel(), dilihat });
  const lewatWaktu = () => c.expect(sekarang(`begin; set local session_replication_role = replica;
    update public.assessment_sessions set authoritative_deadline = now() - interval '2 days' where id = '${s}'; commit;`).ok, "the deadline could not be moved");

  // the page loads, and the learner chooses
  if (!(temuan === "kosong")) lain("a", null);
  lihat();
  const idA = idDihitung;
  if (halaman === "belum") layar = { nilai: { posisi: 2 }, dilihat: idA };
  if (halaman === "balasan_hilang" || halaman === "tertahan" || halaman === "belum_terkirim" || halaman === "tanpa_tanda") {
    layar = { nilai: { posisi: 2 }, dilihat: idA };
    const e = ambil(layar.nilai as { posisi: number }, idA);
    if (halaman === "tertahan") e.dikirim = true;          // its send threw
    if (halaman === "tanpa_tanda") delete e.dikirim;
  }
  if (halaman === "kedua") { ambil({ posisi: 2 }, idA).dikirim = true; layar = { nilai: { posisi: 4 }, dilihat: idA }; }

  // what PINTAR comes to hold before the next read
  if (halaman === "balasan_hilang") {
    if (temuan === "telat") lewatWaktu();
    if (temuan === "tolak") lain("c", idA);
    kirim(antre[0]);
    // the reply never came: the page knows only that it sent
    const e: Entry = { presentedItemId: butir, clientSeq: seqServer, value: { posisi: 2 }, dasar: idA ? 1 : 0, stempel: layarSendiri[0], dilihat: idA, sendiri: [], dikirim: true };
    antre = [e]; layar = { nilai: e.value, dilihat: idA }; diterima = idA ? { posisi: 1 } : undefined; idDihitung = idA; seqServer = idA ? 1 : 0;
    kata.clear(); simpanan.clear();
    if (temuan === "baru") lain("c", sekarang(`select r.id from public.responses r where r.presented_item_id = '${butir}' and r.is_final order by r.generasi desc, r.client_seq desc limit 1`).out);
  } else if (halaman === "kedua" && temuan === "sendiri") {
    catat(antre[0].clientSeq, "b", { stempel: antre[0].stempel!, dilihat: idA });
  } else if (halaman === "kedua" && temuan === "tolak") {
    lain("c", idA);
    const e = antre[0];
    e.clientSeq = 1 + baca().tertinggi[butir].seq;
    catat(e.clientSeq, "b", { stempel: e.stempel!, dilihat: idA });
  } else {
    if (temuan === "sama" && halaman !== "tanpa") lain("b", idA);
    if (temuan === "baru") lain("c", idA);
    if (temuan === "telat") { lewatWaktu(); lain("c", idA); }
    if (temuan === "tolak") { lain("c", idA); lain("d", idA); }
  }

  const kalimat = () => `${huruf(layar?.nilai ?? diterima)}/${huruf(baca().diterima[butir])}/${[...new Set([...kata, ...simpanan])].sort().join("+")}`;
  return {
    lihat,
    kalimat,
    simpan: () => {
      // «Simpan» (or a second tap) is offered while what is on screen is not the saved answer
      if (layar && !sameAnswer(diterima, layar.nilai)) { kirim(ambil(layar.nilai as { posisi: number }, layar.dilihat)); lihat(); }
    },
    kumpulkan: () => {
      for (const v of belumDisimpan([butir], layar ? { [butir]: layar.nilai } : {}, diterima ? { [butir]: diterima } : {}, antre)) {
        ambil(v.value as { posisi: number }, layar!.dilihat);
      }
      ulang();
    },
    muat: () => {
      layar = undefined; diterima = undefined; idDihitung = null; seqServer = 0; kata.clear();
      lihat();
      ulang();
    },
  };
}

export const sesiSerentakTests: SelfTest[] = [
  {
    id: "SESI-C01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      const sesiA = randomUUID(), sesiB = randomUUID();
      const punya = buatSesi(c, dunia, sesiA);
      if (!punya) return c.verdict("");
      const { s, u } = punya;

      // single-choice questions only: which one stands second differs from sitting to sitting
      const soal = (n: number) => `(select p.id from public.presented_items p join public.items i on i.id = p.item_id
        where p.session_id = '${s}' and i.item_type = 'MCQ_SINGLE' order by p.position offset ${n - 1} limit 1)`;
      // the answer is built as the owner and handed to the learner's call, as the page hands its own
      const siapJawab = (n: number, benar: boolean) =>
        `select set_config('t.jawab', selftest.f09_answer(${soal(n)}, ${benar})::text, true), set_config('t.soal', ${soal(n)}::text, true);`;
      const catat = (seq: number) => `select outcome from public.record_answer(current_setting('t.soal')::uuid, ${seq}, current_setting('t.jawab')::jsonb);`;
      const kirim = (sesi: string, n: number, seq: number, benar: boolean) => `${siapJawab(n, benar)} ${masuk(u, sesi)} ${catat(seq)} reset role;`;
      // «number:right?» of the answer that counts for question n; an answer is stored as the option's letter, not its place
      const akhir = (n: number) => sekarang(`select r.client_seq || ':' || coalesce((select o.is_correct from public.item_options o
          join public.presented_items q on q.item_id = o.item_id where q.id = r.presented_item_id and o.label = r.value->>'pilihan'), false)
        from public.session_final_responses('${s}') fr join public.responses r on r.presented_item_id = fr.presented_item_id and r.value = fr.value and r.is_final
        where fr.presented_item_id = ${soal(n)} order by r.generasi desc, r.client_seq desc limit 1`).out;
      const nomor = (n: number) => sekarang(`select coalesce(string_agg(client_seq::text, ',' order by client_seq), '') from public.responses where presented_item_id = ${soal(n)}`).out;

      try {
        const satu = sekarang(`begin; ${kirim(sesiA, 1, 1, true)} commit;`);
        c.expect(satu.ok && /RECORDED/.test(satu.out), `the first session's first answer: ${satu.out}`);

        // (a) the takeover holds its transaction open with the second session's answer in it
        // the second device states the answer it had seen, as the page does: without it the database keeps the send uncounted
        const terlihat = sekarang(`select r.id from public.responses r where r.presented_item_id = ${soal(1)} and r.is_final`).out;
        const ambil = bersamaan(`/* sesi-c01-a */ begin; ${siapJawab(1, false)} ${masuk(u, sesiB)} select public.lanjutkan_di_sini('${s}');
          select outcome from public.record_answer(current_setting('t.soal')::uuid, 2, current_setting('t.jawab')::jsonb, null, 'LIVE', '${terlihat}', array[]::timestamptz[]);
          select pg_sleep(2); commit;`);
        c.expect(await tidur("sesi-c01-a"), "(a) the takeover was never observed holding its transaction");
        const lama = await bersamaan(`begin; ${kirim(sesiA, 1, 3, true)} commit;`);
        const baru = await ambil;
        c.expect(baru.ok, `(a) the takeover failed: ${baru.out}`);
        c.expect(!lama.ok && /SITTING_NOT_CONTROLLER/.test(lama.out), `(a) the superseded session's send was not refused: ${lama.out.slice(0, 200)}`);
        c.expect(nomor(1) === "1,2" && akhir(1) === "2:false", `(a) numbers ${nomor(1)}, final ${akhir(1)} (expected the second session's, 2:false)`);

        // (b) one number, two sends of different answers, the first still uncommitted
        const dulu = bersamaan(`/* sesi-c01-b */ begin; ${kirim(sesiB, 2, 1, true)} select pg_sleep(2); commit;`);
        c.expect(await tidur("sesi-c01-b"), "(b) the first send was never observed holding its transaction");
        const kemudian = await bersamaan(`begin; ${kirim(sesiB, 2, 1, false)} commit;`);
        const pertama = await dulu;
        c.expect(pertama.ok, `(b) the first send failed: ${pertama.out}`);
        c.expect(!kemudian.ok && /PR001/.test(kemudian.out), `(b) the second send of the same number was not refused PR001: ${kemudian.out.slice(0, 200)}`);
        c.expect(nomor(2) === "1" && akhir(2) === "1:true", `(b) numbers ${nomor(2)}, final ${akhir(2)} (expected 1:true)`);
      } finally {
        hapusSesi(c, s, u);
      }
      return c.verdict("executes on real connections: a takeover beside the superseded session's send (refused SITTING_NOT_CONTROLLER, the takeover's answer final), and two sends of one number (the first stays, the second PR001)");
    },
  },
  {
    id: "SESI-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      const punyaA = buatSesi(c, dunia, randomUUID());
      const punyaB = punyaA && buatSesi(c, `${dunia}-b`, randomUUID());
      try {
        if (!punyaA || !punyaB) return c.verdict("");
        const { s } = punyaA;
        const butir = sekarang(`select id from public.presented_items where session_id = '${s}' order by position limit 1`).out;
        const jawab = sekarang(`select selftest.f09_answer('${butir}', true)::text`).out;
        const sidik = () => sekarang(`select s.status || '|' || (select count(*) from public.responses r join public.presented_items p on p.id = r.presented_item_id where p.session_id = s.id)
          || '|' || (select count(*) from public.assessment_results x where x.session_id = s.id) from public.assessment_sessions s where s.id = '${s}'`).out;
        const sebelum = sidik();
        const kasus: [string, string][] = [
          ["reading the paper", `select count(*) from public.session_paper('${s}')`],
          ["reading the answers", `select count(*) from public.session_answers('${s}')`],
          ["reading the answer rows", `select count(*) from public.responses r join public.presented_items p on p.id = r.presented_item_id where p.session_id = '${s}'`],
          ["sending an answer", `select outcome from public.record_answer('${butir}', 1, $q$${jawab}$q$::jsonb)`],
          ["handing in", `select public.finish_my_session('${s}', '{}'::jsonb)`],
          ["asking how the sitting stands", `select public.pengerjaan_saya('${s}')`],
        ];
        const pemanggil: [string, string][] = [
          ["another signed-in learner", masuk(punyaB.u, randomUUID())],
          ["somebody signed out", `select set_config('request.jwt.claims', '{"role":"anon"}', true), set_config('request.jwt.claim.sub', '', true); set local role anon;`],
        ];
        for (const [siapa, sebagai] of pemanggil) {
          for (const [apa, sql] of kasus) {
            const h = sekarang(`begin; ${sebagai} ${sql}; rollback;`);
            // a refusal, or no row at all
            c.expect(!h.ok || h.out.split("\n").pop() === "0", `${apa} is not refused to ${siapa}: ${h.out.slice(0, 200)}`);
          }
        }
        c.expect(sidik() === sebelum, `the sitting changed: ${sebelum} → ${sidik()}`);
      } finally {
        for (const p of [punyaA, punyaB]) if (p) hapusSesi(c, p.s, p.u);
      }
      return c.verdict("executes as another signed-in learner and as somebody signed out against a sitting: the paper, the answers and their rows, sending, handing in and how it stands are refused, and nothing changes");
    },
  },
  {
    id: "SESI-C02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      const dibuat: { s: string; u: string }[] = [];
      let n = 0;
      /** A new learner's sitting for one case, on session A; B is the other device. */
      const kasus = () => {
        const A = randomUUID(), B = randomUUID();
        const p = buatSesi(c, `${dunia}-c${++n}`, A);
        if (!p) return null;
        dibuat.push(p);
        return { A, B, s: p.s, u: p.u, m: meja(p.s, p.u) };
      };
      try {
        {   // a quick second choice arrives before the first
          const k = kasus(); if (!k) return c.verdict("");
          const t1 = stempel(), t2 = stempel();
          const dua = k.m.kirim(k.A, 2, 2, { stempel: t2, sendiri: [t1] });
          const satu = k.m.kirim(k.A, 1, 1, { stempel: t1 });
          c.expect(dua.hasil === "RECORDED" && k.m.dihitung() === dua.id, `quick second choice first: ${dua.hasil}, counted ${k.m.dihitung()}`);
          c.expect(satu.hasil === "RECORDED+superseded" && k.m.baris() === 2, `the earlier choice arriving after it is kept, not counted: ${satu.hasil}, ${k.m.baris()} row(s)`);
        }
        {   // in order: the second choice made while the first was still on its way
          const k = kasus(); if (!k) return c.verdict("");
          const t1 = stempel(), t2 = stempel();
          const satu = k.m.kirim(k.A, 1, 1, { stempel: t1 });
          const dua = k.m.kirim(k.A, 2, 2, { stempel: t2, sendiri: [t1] });
          c.expect(satu.hasil === "RECORDED" && dua.hasil === "RECORDED" && k.m.dihitung() === dua.id, `in order: ${satu.hasil}, ${dua.hasil}, counted ${k.m.dihitung()}`);
          const ulang = k.m.kirim(k.A, 1, 1, { stempel: t1 });
          c.expect(ulang.hasil === "ACKNOWLEDGED+superseded" && ulang.id === satu.id && k.m.baris() === 2, `a repeat of the overtaken one is acknowledged once and says it does not count: ${ulang.hasil}`);
          const lagi = k.m.kirim(k.A, 2, 2, { stempel: t2, sendiri: [t1] });
          c.expect(lagi.hasil === "ACKNOWLEDGED" && lagi.id === dua.id && k.m.baris() === 2, `a lost acknowledgement: ${lagi.hasil}`);
        }
        {   // a send held over two changes of session
          const k = kasus(); if (!k) return c.verdict("");
          const t1 = stempel(), tahan = stempel(), tb = stempel();
          const satu = k.m.kirim(k.A, 1, 1, { stempel: t1 });
          c.expect(k.m.ambil(k.B).ok, "the second device could not take the sitting over");
          const b = k.m.kirim(k.B, 2, 2, { stempel: tb, dilihat: satu.id });
          c.expect(k.m.ambil(k.A).ok, "the first device could not take it back");
          const lama = k.m.kirim(k.A, 3, 3, { stempel: tahan, dilihat: satu.id });
          c.expect(b.hasil === "RECORDED" && lama.hasil === "RECORDED+superseded" && k.m.dihitung() === b.id, `the held send counts over the answer chosen since: ${b.hasil}, ${lama.hasil}, counted ${k.m.dihitung()} (expected ${b.id})`);
          const ulang = k.m.kirim(k.A, 3, 3, { stempel: tahan, dilihat: satu.id });
          c.expect(ulang.hasil === "ACKNOWLEDGED+superseded" && k.m.baris() === 3 && k.m.dihitung() === b.id, `its repeat: ${ulang.hasil}, ${k.m.baris()} row(s)`);
        }
        {   // three tabs of one session: two of them choose over what the third has since replaced
          const k = kasus(); if (!k) return c.verdict("");
          const t0 = stempel(), t1 = stempel(), t2 = stempel(), t3 = stempel(), t4 = stempel();
          const nol = k.m.kirim(k.A, 1, 1, { stempel: t0 });
          const dua = k.m.kirim(k.A, 2, 2, { stempel: t2, dilihat: nol.id });
          const satu = k.m.kirim(k.A, 2, 3, { stempel: t1, dilihat: nol.id });
          c.expect(satu.hasil === "PR001", `the number another tab used is not refused PR001: ${satu.hasil}`);
          const satuLagi = k.m.kirim(k.A, 3, 3, { stempel: t1, dilihat: nol.id });   // renumbered, chosen over the same
          const tiga = k.m.kirim(k.A, 4, 4, { stempel: t3, dilihat: nol.id });
          c.expect(satuLagi.hasil === "RECORDED+superseded" && tiga.hasil === "RECORDED+superseded" && k.m.dihitung() === dua.id,
            `two tabs that had not seen it: ${satuLagi.hasil}, ${tiga.hasil}, counted ${k.m.dihitung()} (expected ${dua.id})`);
          const sesudah = k.m.kirim(k.A, 5, 4, { stempel: t4, dilihat: dua.id });
          c.expect(sesudah.hasil === "RECORDED" && k.m.dihitung() === sesudah.id, `a choice made after reading it counts: ${sesudah.hasil}`);
        }
        {   // a caller that states nothing (a page loaded before the change)
          const k = kasus(); if (!k) return c.verdict("");
          const satu = k.m.kirim(k.A, 1, 1);
          c.expect(satu.hasil === "RECORDED" && k.m.dihitung() === satu.id, `its first answer to a question nobody answered: ${satu.hasil}`);
          const ulang = k.m.kirim(k.A, 1, 1);
          c.expect(ulang.hasil === "ACKNOWLEDGED" && ulang.id === satu.id, `its own lost acknowledgement: ${ulang.hasil}`);
          const ganti = k.m.kirim(k.A, 2, 2);
          c.expect(ganti.hasil === "PR008" && k.m.baris() === 1 && k.m.dihitung() === satu.id, `it replaces no counted answer and nothing is written: ${ganti.hasil}, ${k.m.baris()} row(s)`);
        }
        {   // a stamp is compared exactly, and an empty one never matches
          const k = kasus(); if (!k) return c.verdict("");
          const nol = k.m.kirim(k.A, 1, 1);
          const kosong = k.m.kirim(k.A, 2, 2, { stempel: stempel() });
          c.expect(kosong.hasil === "RECORDED+superseded" && k.m.dihitung() === nol.id, `over an answer with no stamp, saying nothing was seen: ${kosong.hasil}`);
          const t1 = stempel();
          const lihat = k.m.kirim(k.A, 3, 3, { stempel: t1, dilihat: nol.id });
          const hampir = k.m.kirim(k.A, 4, 4, { stempel: stempel(), sendiri: [t1.replace(/\d{6}Z$/, "999999Z")] });
          c.expect(lihat.hasil === "RECORDED" && hampir.hasil === "RECORDED+superseded", `a stamp one step off: ${lihat.hasil}, ${hampir.hasil}`);
        }
        {   // a number at or below the counted answer's, from whatever change of session, is taken
          const k = kasus(); if (!k) return c.verdict("");
          const satu = k.m.kirim(k.A, 9, 1, { stempel: stempel() });
          c.expect(k.m.ambil(k.B).ok, "the take-over failed");
          const rendah = k.m.kirim(k.B, 2, 2, { stempel: stempel(), dilihat: satu.id });
          c.expect(rendah.hasil === "PR001" && /9/.test(rendah.out), `a lower number than the counted one: ${rendah.hasil}`);
          const naik = k.m.kirim(k.B, 10, 2, { stempel: stempel(), dilihat: satu.id });
          c.expect(naik.hasil === "RECORDED" && k.m.dihitung() === naik.id, `renumbered above it: ${naik.hasil}`);
          // what the page reads back: the one row that counts, with its id
          const dibaca = sekarang(`begin; select set_config('t.soal', ${k.m.soal}::text, true); ${masuk(k.u, k.B)}
            select string_agg(client_seq || ' ' || coalesce((to_jsonb(a) ->> 'response_id'), '-'), ';') from public.session_answers('${k.s}') a where a.presented_item_id = current_setting('t.soal')::uuid; rollback;`);
          c.expect(dibaca.out.split("\n").pop() === `10 ${naik.id}`, `session_answers returns «${dibaca.out.split("\n").pop()}», expected the counted row alone «10 ${naik.id}»`);
        }
        {   // past the late window the words stay the late ones, whatever it was chosen over
          const k = kasus(); if (!k) return c.verdict("");
          const satu = k.m.kirim(k.A, 1, 1, { stempel: stempel() });
          c.expect(sekarang(`begin; set local session_replication_role = replica;
            update public.assessment_sessions set authoritative_deadline = now() - interval '2 days' where id = '${k.s}'; commit;`).ok, "the deadline could not be moved");
          const telat = k.m.kirim(k.A, 2, 2, { stempel: stempel() });
          c.expect(telat.hasil === "RECORDED+retained_unscored" && k.m.dihitung() === satu.id, `past the late window: ${telat.hasil}`);
        }
        {   // «number taken» gives a new number, never a new basis: the renumbered send states what the choice was made over
          const k = kasus(); if (!k) return c.verdict("");
          const nol = k.m.kirim(k.A, 1, 1, { stempel: stempel() });
          const tertahan: Dasar = { stempel: stempel(), dilihat: nol.id };
          c.expect(k.m.ambil(k.B).ok, "the take-over failed");
          const b = k.m.kirim(k.B, 2, 2, { stempel: stempel(), dilihat: nol.id });
          c.expect(k.m.ambil(k.A).ok, "the take-back failed");
          const ditolak = k.m.kirim(k.A, 2, 3, tertahan);
          const lagi = k.m.kirim(k.A, 3, 3, tertahan);
          c.expect(ditolak.hasil === "PR001" && lagi.hasil === "RECORDED+superseded" && k.m.dihitung() === b.id,
            `an older choice renumbered above a newer one: ${ditolak.hasil}, ${lagi.hasil}, counted ${k.m.dihitung()} (expected ${b.id})`);
          // and with nothing newer in between, the renumbered send counts
          const d: Dasar = { stempel: stempel(), dilihat: b.id };
          const rendah = k.m.kirim(k.A, 1, 4, d);
          const naik = k.m.kirim(k.A, 4, 4, d);
          c.expect(rendah.hasil === "PR001" && naik.hasil === "RECORDED" && k.m.dihitung() === naik.id, `nothing newer in between: ${rendah.hasil}, ${naik.hasil}, counted ${k.m.dihitung()}`);
        }
        {   // uncounted rows standing just above the counted one, which the page's read no longer shows
          const k = kasus(); if (!k) return c.verdict("");
          const nol = k.m.kirim(k.A, 1, 1, { stempel: stempel() });
          const dua = k.m.kirim(k.A, 2, 2, { stempel: stempel() });
          const tiga = k.m.kirim(k.A, 3, 3, { stempel: stempel() });
          c.expect(dua.hasil === "RECORDED+superseded" && tiga.hasil === "RECORDED+superseded", `two uncounted rows: ${dua.hasil}, ${tiga.hasil}`);
          // the same option as the first uncounted row, on its number: another choice, not its repeat
          const d: Dasar = { stempel: stempel(), dilihat: nol.id };
          const kena = k.m.kirim(k.A, 2, 2, d);
          c.expect(kena.hasil === "PR001" && /\b3\b/.test(kena.out), `a new choice meeting an uncounted row with the same option: ${kena.hasil}`);
          const tiba = k.m.kirim(k.A, 4, 2, d);
          c.expect(tiba.hasil === "RECORDED" && k.m.dihitung() === tiba.id && k.m.baris() === 4, `renumbered, it arrives and counts: ${tiba.hasil}, ${k.m.baris()} row(s)`);
          const ulang = k.m.kirim(k.A, 4, 2, d);
          c.expect(ulang.hasil === "ACKNOWLEDGED" && ulang.id === tiba.id, `its own repeat is still acknowledged: ${ulang.hasil}`);
        }
        {   // the list of own stamps is bounded
          const k = kasus(); if (!k) return c.verdict("");
          const banyak = k.m.kirim(k.A, 1, 1, { stempel: stempel(), sendiri: Array.from({ length: 51 }, stempel) });
          c.expect(!banyak.ok && k.m.baris() === 0, `51 stamps are accepted: ${banyak.hasil}`);
        }
      } finally {
        for (const p of dibuat) hapusSesi(c, p.s, p.u);
      }
      return c.verdict("executes on a database: an answer counts only over what its sender states it had seen or itself chose; an earlier or held choice is kept uncounted and its repeat acknowledged once; a caller that states nothing replaces no counted answer; a stamp is compared exactly and an empty one never matches; a number at or below the counted one is refused PR001; session_answers returns the counted row alone with its id; past the late window the late reply is kept; the own list is bounded");
    },
  },
  {
    id: "SESI-C03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      const dibuat: { s: string; u: string }[] = [];
      try {
        const A = randomUUID(), B = randomUUID();
        const p = buatSesi(c, `${dunia}-s1`, A);
        if (!p) return c.verdict("");
        dibuat.push(p);
        const m = meja(p.s, p.u);
        const nol = m.kirim(A, 1, 1, { stempel: stempel() });
        // three sends over the same answer at the same moment: the first holds its transaction, the others arrive meanwhile
        const satu = bersamaan(m.sql(A, 2, 2, { stempel: stempel(), dilihat: nol.id }, true, "/* sesi-c03 */ "));
        c.expect(await tidur("sesi-c03"), "the first send was never observed holding its transaction");
        const lain = await Promise.all([
          bersamaan(m.sql(A, 3, 3, { stempel: stempel(), dilihat: nol.id })),
          bersamaan(m.sql(A, 4, 4, { stempel: stempel(), dilihat: nol.id })),
        ]);
        const pertama = m.baca(await satu);
        const kemudian = lain.map((r) => m.baca(r).hasil);
        c.expect(pertama.hasil === "RECORDED" && kemudian.every((h) => h === "RECORDED+superseded") && m.dihitung() === pertama.id,
          `three at once: ${pertama.hasil}, ${kemudian.join(", ")}, counted ${m.dihitung()} (expected ${pertama.id})`);

        // four changes of session in turn; at each, the device that lost it has a send held, which arrives once it has it back
        const q = buatSesi(c, `${dunia}-s2`, A);
        if (!q) return c.verdict("");
        dibuat.push(q);
        const k = meja(q.s, q.u);
        let dihitung = k.kirim(A, 1, 1, { stempel: stempel() });
        let nomor = 1;
        const tertahan: Partial<Record<string, { seq: number; d: Dasar }>> = {};
        for (const [langkah, pindah] of [B, A, B, A, B].entries()) {
          const dari = pindah === A ? B : A;
          tertahan[dari] = { seq: (nomor += 2), d: { stempel: stempel(), dilihat: dihitung.id } };
          c.expect(k.ambil(pindah).ok, `change ${langkah + 1} failed`);
          const lama = tertahan[pindah];
          if (lama) {
            const tiba = k.kirim(pindah, lama.seq, 3, lama.d);
            c.expect(tiba.hasil === "RECORDED+superseded" && k.dihitung() === dihitung.id, `change ${langkah + 1}: the held send: ${tiba.hasil}, counted ${k.dihitung()} (expected ${dihitung.id})`);
          }
          let baru = k.kirim(pindah, (nomor += 1), 1 + (langkah % 4), { stempel: stempel(), dilihat: dihitung.id });
          if (baru.hasil === "PR001") baru = k.kirim(pindah, (nomor += 10), 1 + (langkah % 4), { stempel: stempel(), dilihat: dihitung.id });
          c.expect(baru.hasil === "RECORDED" && k.dihitung() === baru.id, `change ${langkah + 1}: a choice made after reading does not count: ${baru.hasil}`);
          dihitung = baru;
        }
      } finally {
        for (const p of dibuat) hapusSesi(c, p.s, p.u);
      }
      return c.verdict("executes on real connections: of three sends over one answer at the same moment only the first counts; through five changes of session, each with a held send, the answer chosen last by a reader stays counted");
    },
  },
  {
    id: "SESI-T01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      const halamanSemua: Halaman[] = ["tanpa", "belum", "balasan_hilang", "tertahan", "belum_terkirim", "kedua"];
      const temuanSemua: Temuan[] = ["kosong", "sama", "lama", "baru", "telat", "tolak"];
      // every cell of the product is in the table or named as one that cannot happen
      for (const h of halamanSemua.filter((x) => x !== "kedua")) for (const t of temuanSemua) {
        c.expect(Boolean(TABEL[`${h}|${t}`]) !== TAK_MUNGKIN.includes(`${h}|${t}`), `${h}|${t} is neither in the table nor named as impossible`);
      }
      let nomor = 0;
      for (const [nama, mau] of Object.entries(TABEL)) {
        const [halaman, temuan] = nama.split("|") as [Halaman, Temuan];
        const dapat: string[] = [];
        // «looks again» is read in the same sitting; each act after it needs its own, since an answer is never removed
        for (const lalu of ["simpan", "kumpulkan", "muat"] as const) {
          const sesi = randomUUID();
          const punya = buatSesi(c, `${dunia}-${++nomor}`, sesi);
          if (!punya) return c.verdict("");
          try {
            const p = sel(c, punya.s, punya.u, sesi, halaman, temuan);
            p.lihat();
            if (dapat.length === 0) dapat.push(p.kalimat());
            p[lalu]();
            dapat.push(p.kalimat());
          } finally {
            hapusSesi(c, punya.s, punya.u);
          }
        }
        c.expect(dapat.join(" ") === mau.join(" "), `${nama} (${JENIS[halaman]}): ${dapat.join(" ")}, expected ${mau.join(" ")}`);
      }
      return c.verdict("executes the one table of the assessment page's read rule on a database: for every state of the page's side against every state PINTAR can be found in, what is shown, counted and said after looking again, «Simpan», «Kumpulkan» and a reload");
    },
  },
  {
    id: "SESI-C04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      // whether the connection marked `tanda` is waiting for a lock another transaction holds
      const menunggu = async (tanda: string) => {
        for (let i = 0; i < 50; i++) {
          const n = sekarang(`select count(*) from pg_stat_activity where wait_event_type = 'Lock' and query like '%${tanda}%' and pid <> pg_backend_pid()`);
          if (n.ok && n.out !== "0") return true;
          await new Promise((r) => setTimeout(r, 100));
        }
        return false;
      };
      let nomor = 0;
      for (const diambilAlih of [false, true]) {
        for (const serahDulu of [true, false]) {
          const kasus = `${serahDulu ? "hand-in first" : "answer first"}, ${diambilAlih ? "a device that has taken over" : "the same session"}`;
          let sesi = randomUUID();
          const punya = buatSesi(c, `${dunia}-c04-${++nomor}`, sesi);
          if (!punya) return c.verdict("");
          const { s, u } = punya;
          try {
            if (diambilAlih) {
              sesi = randomUUID();
              const alih = sekarang(`begin; ${masuk(u, sesi)} select public.lanjutkan_di_sini('${s}'); commit;`);
              c.expect(alih.ok, `${kasus}: the sitting was not taken over: ${alih.out.slice(0, 200)}`);
            }
            const soal = (n: number) => sekarang(`select p.id from public.presented_items p join public.items i on i.id = p.item_id
              where p.session_id = '${s}' and i.item_type = 'MCQ_SINGLE' order by p.position offset ${n} limit 1`).out;
            // the answer is built as the owner and handed to the learner's call, as the page hands its own
            const jawab = (id: string, benar: boolean) => `select set_config('t.jawab', selftest.f09_answer('${id}', ${benar})::text, true); ${masuk(u, sesi)}
              select outcome from public.record_answer('${id}', 1, current_setting('t.jawab')::jsonb);`;
            // one wrong answer first: a sitting is handed in only after it has begun, and the result shows a right one counted
            const mulai = sekarang(`begin; ${jawab(soal(0), false)} commit;`);
            c.expect(mulai.ok, `${kasus}: the first answer: ${mulai.out.slice(-200)}`);
            const butir = soal(1);
            const kirim = jawab(butir, true);
            const serah = `${masuk(u, sesi)} select public.finish_my_session('${s}');`;
            const a = bersamaan(`/* sesi-c04-a${nomor} */ begin; ${serahDulu ? serah : kirim} select pg_sleep(2); commit;`);
            c.expect(await tidur(`sesi-c04-a${nomor}`), `${kasus}: the first was never observed holding its transaction`);
            const b = bersamaan(`/* sesi-c04-b${nomor} */ begin; ${serahDulu ? kirim : serah} commit;`);
            const tertahan = await menunggu(`sesi-c04-b${nomor}`);
            const [pertama, kedua] = [await a, await b];
            c.expect(pertama.ok, `${kasus}: the first failed: ${pertama.out.slice(-200)}`);
            c.expect(tertahan, `${kasus}: the second did not wait for the first`);
            const baris = sekarang(`select count(*) from public.responses r join public.presented_items p on p.id = r.presented_item_id where p.session_id = '${s}'`).out;
            const hasil = sekarang(`select s.status || '|' || (select count(*) from public.assessment_results x where x.session_id = s.id)
              || '|' || (select count(*) from public.session_final_responses(s.id) f where f.presented_item_id = '${butir}' and f.value is not null)
              || '|' || coalesce((select (x.mastery > 0)::text from public.assessment_results x where x.session_id = s.id), 'none')
              from public.assessment_sessions s where s.id = '${s}'`).out;
            if (serahDulu) {
              c.expect(!kedua.ok && /PR002/.test(kedua.out), `${kasus}: the answer was not refused: ${kedua.out.slice(0, 200)}`);
              c.expect(baris === "1" && hasil === "FINALIZED|1|0|false", `${kasus}: rows ${baris}, sitting ${hasil} (expected the one earlier row only, and a result without this answer)`);
            } else {
              c.expect(kedua.ok, `${kasus}: the hand-in failed: ${kedua.out.slice(0, 200)}`);
              c.expect(baris === "2" && hasil === "FINALIZED|1|1|true", `${kasus}: rows ${baris}, sitting ${hasil} (expected both rows, this answer counted in the result)`);
            }
          } finally {
            const bersih = sekarang(`begin; set local session_replication_role = replica; delete from public.assessment_results where session_id = '${s}'; commit;`);
            c.expect(bersih.ok, `${kasus}: the result could not be removed: ${bersih.out.slice(0, 200)}`);
            hapusSesi(c, s, u);
          }
        }
      }
      return c.verdict("executes on real connections, for the starting session and for one that took the sitting over: with the hand-in held uncommitted an answer waits, is refused and writes no row; with the answer held uncommitted the hand-in waits and the result counts that answer");
    },
  },
];
