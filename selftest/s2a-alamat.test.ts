/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * AR-79 · S2a · NO REDIRECT BUILT IN KONFIGURASI CARRIES FREE TEXT (Sharon 20:49Z (ii) and 23:24Z (a)(b)(c); the owner's S2a rule 3).
 *
 *   S2A-K01  executes every plain server action of src/app/konfigurasi/actions.ts (and kenaikan-aksi.ts, staf/actions.ts, kesempatan/actions.ts) with only
 *            the framework and the client stubbed, a canary in EVERY text field of the form and in the database's own message, details and hint, once with
 *            no refusal and once per refusal shape: no address carries the canary, and every query key of every address is on the closed list below with
 *            its shape (a row's uuid, a closed code, a bounded number, a real calendar date or date-time in its strict shape, "1"): any other key, and any
 *            value outside its shape, is red. A date-time in the strict shape yyyy-mm-ddThh:mm is a real moment on the clock of the school the form is for
 *            (WIB for the platform or several schools: zonaPemeliharaan), checked as a real calendar moment here (Sharon 23:58Z (1)).
 */
import { createRequire } from "node:module";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

export const CANARY = "KANARI-alamat-9b3e";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const U = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
class Alihkan extends Error { constructor(public url: string) { super("redirect"); } }

/** the query keys an address built in Konfigurasi may carry, each with its closed shape (the page reads each back against the same check) */
const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const WAKTU = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const NYATA = (v: string) => { const t = new Date(`${v.slice(0, 10)}T${v.length > 10 ? v.slice(11) : "00:00"}:00Z`); return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === v.slice(0, 10); };
export const KUNCI_ALAMAT: Record<string, (v: string) => boolean> = {
  // where the answer is said, and what it is: a section, an origin, a result and a code from a closed list
  bagian: (v) => /^[a-z][a-z0-9-]{1,30}$/.test(v), asal: (v) => /^[a-z][a-z0-9-]{0,30}$/.test(v), hasil: (v) => v === "ok" || v === "gagal",
  kode: (v) => /^[A-Z][A-Z0-9_]{2,60}$/.test(v), bidang: (v) => /^[a-z][a-z0-9_]{1,40}$/.test(v), ref: (v) => /^[A-Z0-9]{4,12}$/.test(v), n: (v) => /^\d{1,6}$/.test(v),
  baris: (v) => UUID.test(v) || /^[a-z0-9-]{1,60}$/.test(v),
  // the list pages a result comes back to
  hal_jendela: (v) => /^[1-9]\d{0,4}$/.test(v), hal_lapor: (v) => /^[1-9]\d{0,4}$/.test(v), hal_pengumuman: (v) => /^[1-9]\d{0,4}$/.test(v), hal_peran: (v) => /^[1-9]\d{0,4}$/.test(v), hal_pindah: (v) => /^[1-9]\d{0,4}$/.test(v),
  // rows the caller may see
  sekolah: (v) => UUID.test(v), dari: (v) => UUID.test(v), akhiri: (v) => UUID.test(v), pilih: (v) => UUID.test(v), orang: (v) => UUID.test(v), untuk: (v) => UUID.test(v), panjang: (v) => UUID.test(v),
  // the maintenance forms' selection (ids, flags, dates in their strict shape; never the reason or the message)
  pm_cek: (v) => v === "1", pm_platform: (v) => v === "1", pm_sekolah: (v) => UUID.test(v), pm_kelas: (v) => UUID.test(v), pm_umumkan: (v) => v === "1",
  pm_mulai: (v) => WAKTU.test(v) && NYATA(v), pm_selesai: (v) => WAKTU.test(v) && NYATA(v), pp_selesai: (v) => WAKTU.test(v) && NYATA(v),
  pu_platform: (v) => v === "1", pu_sekolah: (v) => UUID.test(v), pu_terbit: (v) => WAKTU.test(v) && NYATA(v), pu_sampai: (v) => WAKTU.test(v) && NYATA(v),
  // the confirm steps of a grant (Sharon 23:24Z (a)): a person's id, a scope's id, a real date
  angkat: (v) => UUID.test(v), lingkup: (v) => UUID.test(v), sampai: (v) => TANGGAL.test(v) && NYATA(v), pertama: (v) => UUID.test(v),
  // the promotion screen and the staff screen (closed codes and ids)
  kn_kelas: (v) => UUID.test(v), kn_tahun: (v) => UUID.test(v), kn_langkah: (v) => ["keputusan", "tinjau", "selesai"].includes(v), kn_kode: (v) => /^[A-Z][A-Z0-9_]{2,60}$/.test(v), kn_n: (v) => /^\d{1,6}$/.test(v), kn_ref: (v) => /^[A-Z0-9]{4,12}$/.test(v),
  // the promotion screen's decisions (Sharon 23:24Z (c)): base64url of [[person uuid, value], …] where each value is one of the closed forms of src/lib/kenaikan.ts (ids and codes only)
  kn_d: (v) => { try {
    if (v.length > 16000) return false;
    const x = JSON.parse(Buffer.from(v, "base64url").toString("utf8")) as unknown;
    return Array.isArray(x) && x.every((e) => Array.isArray(e) && e.length === 2 && typeof e[0] === "string" && UUID.test(e[0]) && typeof e[1] === "string"
      && /^(?:(?:NAIK|TINGGAL):[0-9a-f-]{36}|KELUAR:(?:WITHDRAWN|TRANSFER_EXTERNAL|MOVED_ABROAD|DECEASED)|LULUS|PINDAH)$/.test(e[1]) && (!/:/.test(e[1]) || UUID.test(e[1].split(":")[1]!) || e[1].startsWith("KELUAR")));
  } catch { return false; } },
  // a form opened in place stays open after its refusal: the row it is open on
  ubah: (v) => UUID.test(v), perpanjang: (v) => UUID.test(v),
  jenis: (v) => v === "ubah" || v === "akhiri", k_kode: (v) => /^[A-Z][A-Z0-9_]{2,60}$/.test(v), k_hasil: (v) => v === "setuju" || v === "tolak",
};


/** the closed sets behind three keys (Sharon's RV-5): the sections Konfigurasi's actions answer to, the origins its forms name, and a row's uuid; read from the source, so a lowercase word is not enough */
export function kunciTertutup(root: string): Record<string, (v: string) => boolean> {
  const bagian = new Set<string>();
  const asal = new Set<string>();
  const baca = (f: string) => readFileSync(join(root, f), "utf8");
  for (const m of baca("src/lib/bagian-konfigurasi.ts").matchAll(/"([a-z][a-z0-9-]*)"/g)) bagian.add(m[1]!);
  const jalan = (d: string, fn: (f: string, t: string) => void) => {
    for (const n of readdirSync(join(root, d))) {
      const p = `${d}/${n}`;
      if (statSync(join(root, p)).isDirectory()) jalan(p, fn); else if (/\.tsx?$/.test(n)) fn(p, baca(p));
    }
  };
  jalan("src/app/konfigurasi", (_f, t) => {
    for (const m of t.matchAll(/\b(?:back|queryHasil)\("([a-z][a-z0-9-]*)"/g)) bagian.add(m[1]!);
    for (const m of t.matchAll(/name="asal" value="([a-z][a-z0-9-]*)"/g)) asal.add(m[1]!);
  });
  return { ...KUNCI_ALAMAT, bagian: (v) => bagian.has(v), asal: (v) => asal.has(v), baris: (v) => UUID.test(v) };
}

/** the problems of a set of addresses, as text */
export function periksaAlamat(h: Array<{ aksi: string; kasus: string; alamat: string }>, kunci: Record<string, (v: string) => boolean> = KUNCI_ALAMAT): string[] {
  const salah: string[] = [];
  for (const x of h) {
    if (x.alamat.includes(CANARY) || decodeURIComponent(x.alamat).includes(CANARY)) salah.push(`${x.aksi} (${x.kasus}): the canary is in the address ${x.alamat.slice(0, 100)}`);
    for (const [k, v] of new URL(x.alamat, "http://x").searchParams) {
      const ok = kunci[k];
      if (!ok) salah.push(`${x.aksi}: the address carries the key «${k}», which is not on the list`);
      else if (!ok(v)) salah.push(`${x.aksi}: «${k}» holds a value outside its shape (${v.slice(0, 30)})`);
    }
  }
  return [...new Set(salah)];
}

const FILES = ["src/app/konfigurasi/actions.ts", "src/app/konfigurasi/kenaikan-aksi.ts", "src/app/konfigurasi/staf/actions.ts", "src/app/konfigurasi/kesempatan/actions.ts"];

/** a chain that answers anything: every method returns it, awaiting it gives no row and no error */
function rantai(): any {
  const f: any = new Proxy(function () { /* callable */ }, {
    get: (_t, p) => (p === "then" ? (res: (v: unknown) => void) => res({ data: null, error: null, count: 0 }) : f),
    apply: () => f,
  });
  return f;
}

const BENTUK_GALAT = (n: number) => [
  { code: "PR110", message: `db ${CANARY} ${n}`, details: "MAINTENANCE_NODE_INVALID", hint: `${CANARY} hint` },
  { code: "PR190", message: `db ${CANARY}`, details: `Key (nama)=(${CANARY}) already exists.` },
  { code: "23505", message: `duplicate key value violates unique constraint "uq" ${CANARY}`, details: `Key (a)=(${CANARY})` },
  { code: "XX000", message: CANARY },
];

/** every address the plain actions give, with a canary in every text field */
export async function kumpulkan(root: string): Promise<Array<{ aksi: string; kasus: string; alamat: string }>> {
  const req = createRequire(join(root, "package.json"));
  const Module = req("node:module") as { _load: (r: string, ...a: unknown[]) => unknown };
  const asli = Module._load;
  const bersih = () => { for (const k of Object.keys(req.cache)) if (k.startsWith(join(root, "src"))) delete req.cache[k]; };
  bersih();
  let galat: Record<string, unknown> | null = null;
  const klien = () => {
    const c: any = rantai();
    // the client itself is not awaitable (a `then` would make `await supabaseServer()` hand back a query result, not the client)
    return new Proxy(c, { get: (t, p) => (p === "then" ? undefined : p === "rpc" ? async (fn: string) => ({ data: galat ? null : fn.endsWith("_tempat") ? { platform: false, sekolah: [U(9)], selesai: "2027-03-01T08:00", zona: "Asia/Jakarta" } : { ok: true, changed: true }, error: galat }) : p === "auth" ? { getUser: async () => ({ data: { user: { id: U(5) } } }) } : t[p as string]) });
  };
  const stub: Record<string, unknown> = {
    "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); }, RedirectType: { replace: "replace" } },
    "next/cache": { revalidatePath: () => undefined },
    "@/lib/supabase/server": { supabaseServer: async () => klien() },
    "@/lib/konteks-server": { sekolahDari: async () => U(9), wajibDalamKonteks: async () => undefined, sekolahKonteks: async () => U(9), sasaranDalamKonteks: async () => true },
    "@/lib/auth": { isSystemAdmin: async () => true },
  };
  const hasil: Array<{ aksi: string; kasus: string; alamat: string }> = [];
  Module._load = function (request: string, ...rest: unknown[]) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
  try {
    const teks = ["pesan", "alasan", "reason", "keterangan", "langkah", "catatan", "isi", "judul", "nama", "cari", "cari_orang", "cari_sekolah", "konfirmasi", "title_key", "persen", "email"];
    const uuid = ["jendela", "pengumuman", "transfer", "assignment", "person", "orang", "sekolah", "kelas", "tempat", "penempatan", "pendaftaran", "dari", "pelajaran", "kursus", "institution", "to_institution", "from_enrollment", "to_period", "to_place", "to_programme", "simpul", "induk", "tahun", "id", "laporan", "kelas_id", "sertifikat", "standard_report", "putusan"];
    const bentukPenuh = (): FormData => {
      const fd = new FormData();
      for (const k of teks) fd.set(k, `${CANARY} ${k}`);
      for (const k of uuid) fd.set(k, U(7));
      fd.set("alasan_kode", "LAINNYA"); fd.set("aksi", "MULAI"); fd.set("platform", "0");
      fd.set("mulai", "2027-03-01T08:00"); fd.set("selesai", "2027-03-01T10:00"); fd.set("terbit", "2027-03-01T08:00"); fd.set("sampai", "2027-03-02");
      fd.set("valid_until", "2027-03-02"); fd.set("jenis", "RETURN"); fd.set("role", "EDUCATOR"); fd.set("scope", U(7)); fd.set("asal", "jadwal"); fd.set("yakin", "ya");
      fd.set("hal_lapor", "2"); fd.set("hal_pindah", "2"); fd.set("hal_peran", "2"); fd.set("hal_jendela", "2"); fd.set("hal_pengumuman", "2");
      return fd;
    };
    for (const f of FILES) {
      let m: Record<string, unknown>;
      try { m = req(join(root, f)) as Record<string, unknown>; } catch { continue; }
      for (const [nama, fn] of Object.entries(m)) {
        if (typeof fn !== "function" || fn.length !== 1) continue;
        for (const [k, g] of [["tanpa galat", null] as const, ...BENTUK_GALAT(1).map((x, i) => [`galat ${i}`, x] as const)]) {
          galat = g as Record<string, unknown> | null;
          for (const variasi of ["penuh", "kosong"]) {
            const fd = variasi === "penuh" ? bentukPenuh() : (() => { const x = new FormData(); for (const key of teks) x.set(key, `${CANARY} ${key}`); return x; })();
            try { await (fn as (fd: FormData) => Promise<unknown>)(fd); } catch (e) { if (e instanceof Alihkan) hasil.push({ aksi: `${f.split("/").slice(-2).join("/")}:${nama}`, kasus: `${k} ${variasi}`, alamat: e.url }); }
          }
        }
      }
    }
  } finally { Module._load = asli; bersih(); }
  return hasil;
}
/** one action pressed with the given form, its address (a redirect) or null */
export async function tekanSatu(root: string, file: string, nama: string, isi: Record<string, string>, galatDb: { code: string; details: string } | null = null): Promise<string | null> {
  const req = createRequire(join(root, "package.json"));
  const Module = req("node:module") as { _load: (r: string, ...a: unknown[]) => unknown };
  const asli = Module._load;
  const bersih = () => { for (const k of Object.keys(req.cache)) if (k.startsWith(join(root, "src"))) delete req.cache[k]; };
  bersih();
  const klien = () => new Proxy(rantai(), { get: (t, p) => (p === "then" ? undefined : p === "rpc" ? async (fn: string) => ({ data: fn.endsWith("_tempat") ? { platform: false, sekolah: [U(9)], selesai: "2027-03-01T08:00", zona: "Asia/Jakarta" } : { ok: true }, error: galatDb }) : t[p as string]) });
  const stub: Record<string, unknown> = {
    "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); }, RedirectType: { replace: "replace" } },
    "next/cache": { revalidatePath: () => undefined },
    "@/lib/supabase/server": { supabaseServer: async () => klien() },
    "@/lib/konteks-server": { sekolahDari: async () => U(9), wajibDalamKonteks: async () => undefined, sekolahKonteks: async () => U(9), sasaranDalamKonteks: async () => true },
    "@/lib/auth": { isSystemAdmin: async () => true },
  };
  Module._load = function (request: string, ...rest: unknown[]) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
  try {
    const m = req(join(root, file)) as Record<string, (fd: FormData) => Promise<unknown>>;
    const fd = new FormData();
    for (const [k, v] of Object.entries(isi)) fd.set(k, v);
    try { await m[nama]!(fd); return "(no redirect)"; } catch (e) { return e instanceof Alihkan ? e.url : `THROW:${(e as Error).message}`; }
  } finally { Module._load = asli; bersih(); }
}

/** the refusals that are about one field, pressed as a person does: [file, action, form, the field the address must name, the code] */
export const KASUS_BIDANG: Array<[string, string, Record<string, string>, string, string]> = [
  ["src/app/konfigurasi/actions.ts", "revokeRoleAction", { assignment: U(7), alasan: "" }, "alasan", "ROLE_REASON_REQUIRED"],
  ["src/app/konfigurasi/actions.ts", "perpanjangPeranAction", { assignment: U(7), valid_until: "", alasan: "cukup panjang sekali" }, "valid_until", "ROLE_RENEW_UNTIL_INVALID"],
  ["src/app/konfigurasi/actions.ts", "perpanjangPeranAction", { assignment: U(7), valid_until: "2027-03-02", alasan: "pendek" }, "alasan", "ROLE_RENEW_REASON_REQUIRED"],
  ["src/app/konfigurasi/actions.ts", "perpanjangPemeliharaanAction", { jendela: U(7), selesai: "2027-03-01T10:00", alasan: "" }, "alasan", "MAINTENANCE_EXTEND_REASON"],
  ["src/app/konfigurasi/actions.ts", "tetapkanBatasAction", { sekolah: U(7), pelajaran: U(8), persen: "150", alasan: "karena" }, "persen", "PASS_MARK_INPUT_INCOMPLETE"],
  ["src/app/konfigurasi/actions.ts", "tetapkanBatasAction", { sekolah: U(7), pelajaran: U(8), persen: "70", alasan: "" }, "alasan", "PASS_MARK_INPUT_INCOMPLETE"],
  ["src/app/konfigurasi/actions.ts", "akhiriPendaftaranAction", { penempatan: U(7), dari: U(8), sekolah: U(9), alasan: "" }, "alasan", "ENROL_REASON_INVALID"],
  ["src/app/konfigurasi/actions.ts", "daftarkanKembaliAction", { orang: U(7), sekolah: U(9), pendaftaran: U(8), baris: U(8), jenis: "", alasan: "x" }, "jenis", "ENROL_KIND_INVALID"],
  ["src/app/konfigurasi/actions.ts", "daftarkanKembaliAction", { orang: U(7), sekolah: U(9), pendaftaran: U(8), baris: U(8), jenis: "RETURN", alasan: "" }, "alasan", "ENROL_REASON_REQUIRED"],
  ["src/app/konfigurasi/actions.ts", "jadwalkanPemeliharaanAction", { sekolah: U(7), mulai: "", selesai: "2027-03-01T10:00", alasan_kode: "", alasan: "" }, "alasan_kode", "MAINTENANCE_REASON_INVALID"],
  ["src/app/konfigurasi/actions.ts", "grantRoleAction", { person: "", role: "EDUCATOR", scope: U(8), valid_until: "2027-03-01" }, "person", "ROLE_INPUT_INCOMPLETE"],
  ["src/app/konfigurasi/actions.ts", "grantRoleAction", { person: U(7), role: "EDUCATOR", scope: U(8), valid_until: "" }, "valid_until", "ROLE_INPUT_INCOMPLETE"],
  ["src/app/konfigurasi/actions.ts", "grantRoleAction", { person: U(7), role: "EDUCATOR", scope: "", valid_until: "2027-03-01" }, "scope", "ROLE_SCOPE_REQUIRED"],
  ["src/app/konfigurasi/actions.ts", "transferRequestAction", { from_enrollment: "", to_institution: U(7), to_period: U(8), reason: "x" }, "from_enrollment", "TRANSFER_INPUT_INCOMPLETE"],
  ["src/app/konfigurasi/actions.ts", "transferRequestAction", { from_enrollment: U(6), to_institution: "", to_period: U(8), reason: "x" }, "to_institution", "TRANSFER_INPUT_INCOMPLETE"],
  ["src/app/konfigurasi/actions.ts", "transferRequestAction", { from_enrollment: U(6), to_institution: U(7), to_period: "", reason: "x" }, "to_period", "TRANSFER_INPUT_INCOMPLETE"],
  ["src/app/konfigurasi/actions.ts", "tunjukAdminPertamaAction", { person: U(7), sekolah: U(9), valid_until: "" }, "valid_until", "ROLE_INPUT_INCOMPLETE"],
];

void readFileSync;
export const s2aAlamatTests: SelfTest[] = [
  {
    id: "S2A-K02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const [file, nama, isi, bidang, kode] of KASUS_BIDANG) {
        const dua: Array<string | null> = [];
        for (let i = 0; i < 2; i++) dua.push(await tekanSatu(repoRoot, file, nama, isi));
        c.expect(dua[0] !== null && dua[0] === dua[1], `${nama}: two presses gave ${dua.join(" | ")}`);
        const q = new URL(dua[0] ?? "/", "http://x").searchParams;
        c.expect(q.get("bidang") === bidang && q.get("kode") === kode, `${nama}: the refusal does not name «${bidang}» with ${kode}: ${dua[0]?.slice(0, 120)}`);
        c.expect(!q.has("sampai") || q.get("sampai") !== "", `${nama}: an empty date in the address`);
        if (nama === "tetapkanBatasAction") c.expect(q.get("ubah") === U(8), `${nama}: the refusal does not keep the row's form open (ubah): ${dua[0]?.slice(0, 120)}`);
        if (nama === "daftarkanKembaliAction") c.expect(q.get("baris") === U(8), `${nama}: the refusal does not name its row (baris): ${dua[0]?.slice(0, 120)}`);
        if (nama === "revokeRoleAction") c.expect(q.get("ubah") === U(7), `${nama}: the refusal does not keep the row's form open (ubah): ${dua[0]?.slice(0, 120)}`);
        if (nama === "perpanjangPeranAction") c.expect(q.get("perpanjang") === U(7), `${nama}: the refusal does not keep the renewal form open (perpanjang): ${dua[0]?.slice(0, 120)}`);
      }
      // a refusal of a row form opened in place keeps that row open and names the reason
      // a missing reason of these acts is about the reason field alone, in the generic sentence (Z-UX's walk: the schedule's sentence was drawn for a cancel)
      for (const [nama, isi, kode] of [["ubahPemeliharaanAction", { jendela: U(7), aksi: "AKHIRI", alasan: "" }, "ACTION_INPUT_INVALID"], ["tarikPengumumanAction", { pengumuman: U(7), alasan: "" }, "ACTION_INPUT_INVALID"]] as const) {
        const u = await tekanSatu(repoRoot, "src/app/konfigurasi/actions.ts", nama, { ...isi });
        const q = new URL(u ?? "/", "http://x").searchParams;
        c.expect(q.get("ubah") === U(7) && q.get("kode") === kode && q.get("bidang") === "alasan", `${nama}: the refusal does not keep the row's form open or name the reason: ${u?.slice(0, 120)}`);
      }
      // a problem report moved without its next step: refused by the database (REPORT_NEXT_STEP_REQUIRED), said by the step's field, the row's form kept open; a refusal about no one field names none
      for (const [kode, bidang] of [["REPORT_NEXT_STEP_REQUIRED", "langkah"], ["REPORT_STATUS_INVALID", "status"], ["REPORT_NOT_ALLOWED", null]] as const) {
        const u = await tekanSatu(repoRoot, "src/app/lapor/actions.ts", "pindahkanLaporanAksi", { laporan: U(6), status: "DITANGANI", langkah: "", hal_lapor: "2" }, { code: "PR100", details: kode });
        const q = new URL(u ?? "/", "http://x").searchParams;
        c.expect(q.get("lapor") === kode && q.get("baris") === U(6) && q.get("hal_lapor") === "2" && q.get("bidang") === bidang && (bidang === null ? !q.has("ubah") : q.get("ubah") === U(6) && q.get("hasil") === "gagal"), `pindahkanLaporanAksi ${kode}: the address is not the row, the page, the field and the open form: ${u?.slice(0, 160)}`);
      }
      // «Akhiri tugas»: the three refusals that name one field of the form; any other is the section's line
      for (const [kode, bidang] of [["STAFF_REASON_REQUIRED", "alasan"], ["STAFF_DATE_INVALID", "tanggal"], ["STAFF_CATEGORY_INVALID", "kategori"], ["STAFF_NOT_ACTIVE", null]] as const) {
        const u = await tekanSatu(repoRoot, "src/app/konfigurasi/staf/actions.ts", "akhiriTugasAksi", { orang: U(6), sekolah: U(9), kategori: "RESIGNATION", tanggal: "2027-03-01", alasan: "" }, { code: "PR130", details: kode });
        const q = new URL(u ?? "/", "http://x").searchParams;
        c.expect(q.get("kode") === kode && q.get("orang") === U(6) && q.get("jenis") === "akhiri" && q.get("hasil") === "gagal" && q.get("bidang") === bidang, `akhiriTugasAksi ${kode}: the address does not name the field «${bidang}»: ${u?.slice(0, 160)}`);
      }
      // the decision on a request for another attempt: the code the queue names the reason field by is the one the action carries for «Tolak» with no reason (the walk found it was another one)
      {
        const u = await tekanSatu(repoRoot, "src/app/konfigurasi/kesempatan/actions.ts", "putuskanKesempatanAksi", { permintaan: U(6), tempat: "konfigurasi", putusan: "tolak", alasan: "" }, { code: "PR170", details: "ATTEMPT_REASON_REQUIRED" });
        const q = new URL(u ?? "/", "http://x").searchParams;
        const antrean = readFileSync(join(repoRoot, "src/components/kesempatan/DaftarAntrean.tsx"), "utf8");
        const dinamai = /const sebutBidang = kode === "([A-Z_]+)"/.exec(antrean)?.[1];
        c.expect(!!dinamai && q.get("k_kode") === dinamai && q.get("untuk") === U(6), `putuskanKesempatanAksi: the queue names the reason field by ${dinamai}, the action answers ${q.get("k_kode")}: ${u?.slice(0, 160)}`);
      }
      return c.verdict("presses the forms whose refusal is about ONE field (the role revoke without a reason, the role renewal without a date and with a short reason, the window extension without a reason, the schedule without a planned reason, a problem report moved without its next step, the end of a staff member's duty without a reason, a date or a category) on the real Konfigurasi actions with only the framework and the client stubbed: each is refused where its form is, naming that one field with its code, and the same press twice gives the same address");
    },
  },
  {
    id: "S2A-K01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const h = await kumpulkan(repoRoot);
      c.expect(h.length > 100, `the run reached only ${h.length} addresses`);
      const aksiDilihat = new Set(h.map((x) => x.aksi));
      for (const wajib of ["jadwalkanPemeliharaanAction", "perpanjangPemeliharaanAction", "terbitkanPengumumanAction", "ubahPemeliharaanAction", "hentikanSekarangAction", "tarikPengumumanAction", "tetapkanBatasAction", "grantRoleAction"]) {
        c.expect([...aksiDilihat].some((a) => a.endsWith(`:${wajib}`)), `the run never reached ${wajib}`);
      }
      const kunci = kunciTertutup(repoRoot);
      const nyata = periksaAlamat(h, kunci);
      c.expect(nyata.length === 0, nyata.slice(0, 8).join("; "));
      if (nyata.length > 0) return c.verdict("");
      const sampel = h[0]!;
      const sisip = (a: string, kv: string) => (a.includes("#") ? a.replace("#", `&${kv}#`) : `${a}&${kv}`);
      c.expect(periksaAlamat([{ ...sampel, alamat: sisip(sampel.alamat, `x=${CANARY}`) }]).length > 0, "plant not caught: a canary under an unknown key");
      // Sharon's RV-5: a lowercase typed word under one of the three keys that were once any lowercase word
      for (const k of ["bagian", "asal", "baris"]) {
        const bersih = sampel.alamat.replace(new RegExp(`([?&])${k}=[^&#]*&?`), "$1");
        c.expect(periksaAlamat([{ ...sampel, alamat: sisip(bersih, `${k}=kanariketik`) }], kunci).length > 0, `plant not caught: a lowercase typed word under «${k}»`);
      }
      c.expect(periksaAlamat([{ ...sampel, alamat: sisip(sampel.alamat, "pm_pesan=halo") }]).length > 0, "plant not caught: the old free-text key pm_pesan");
      c.expect(periksaAlamat([{ ...sampel, alamat: sisip(sampel.alamat, "sampai=2027-02-31") }]).length > 0, "plant not caught: a date that is not a real date");
      c.expect(periksaAlamat([{ ...sampel, alamat: sisip(sampel.alamat, `kn_d=${Buffer.from(JSON.stringify([[U(1), "Sari Dewi"]])).toString("base64url")}`) }]).length > 0, "plant not caught: a name inside the promotion decisions");
      c.expect(periksaAlamat([{ ...sampel, alamat: sisip(sampel.alamat, `kn_d=${Buffer.from(JSON.stringify([[U(1), "LULUS"], [U(2), `NAIK:${U(3)}`]])).toString("base64url")}`) }]).length === 0, "the control: closed decisions are refused");
      c.expect(periksaAlamat([{ ...sampel, alamat: sisip(sampel.alamat, "pm_sekolah=nama-sekolah") }]).length > 0, "plant not caught: a name where an id belongs");
      return c.verdict("executes every plain server action of src/app/konfigurasi (actions.ts, kenaikan-aksi.ts, staf/actions.ts, kesempatan/actions.ts) with only the framework and the client stubbed, a canary in every text field and in the database's message, details and hint, with no refusal and under four refusal shapes, once with the form full and once with only the text fields: no address carries the canary, and every query key of every address is on the closed list with its shape (a row's uuid, a closed code, a bounded number, \"1\", a real calendar date or date-time); an unknown key, a free-text key, an unreal date and a name where an id belongs are each red");
    },
  },
];
