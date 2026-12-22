/**
 * AR-79 · S2a · A REFUSED FORM RESTORES ONLY ELIGIBLE FIELDS (Sharon 20:47Z; the owner's S2a rule 3). Eligibility is declared per field name in
 * src/lib/isian.ts and the default is NOT eligible.
 *
 *   S2A-B01  reads every input name in src/app and src/components (input, select, textarea and the form components, with a literal name) and
 *            src/lib/isian.ts's two lists: every name is in PULIH (eligible) or in TIDAK_PULIH (declared not eligible), none in both, none of PULIH matches
 *            the deny pattern, every listed name still exists. Plants: a new field nobody classified, a name listed twice, a deny-pattern name declared
 *            eligible, a stale entry.
 *   S2A-B02  executes src/lib/isian.ts (compiled in memory): a form's save keeps an eligible field and a hidden identity field and NOTHING else (a name
 *            nobody classified, a PIN, a confirmation, a password, a file are never kept); a restore puts back eligible fields only, even from an
 *            entry that carries the others; plants: the default flipped to eligible, the deny net taken out.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { Checks, type SelfTest } from "./lib";

type Bidang = { name: string; type: string; value: string; checked?: boolean };
type Mod = {
  ID_PENCOCOK: string[]; PULIH: string[]; TIDAK_PULIH: string[]; TIDAK_DIPULIHKAN: RegExp;
  isianDari: (b: Bidang[], p: string) => { pemilik: string; nilai: Record<string, string> };
  pulihkanIsian: (b: Bidang[], i: unknown, p: string) => number;
};
function muat(src: string): Mod {
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} as Record<string, unknown> };
  new Function("module", "exports", js)(m, m.exports);
  return m.exports as unknown as Mod;
}

/** every literal field name drawn in src/app and src/components, by the tag that carries it (a name on an icon or a form is not a field) */
export function namaBidang(root: string): Set<string> {
  const hasil = new Set<string>();
  const jalan = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) jalan(p);
      else if (n.endsWith(".tsx")) {
        const s = readFileSync(p, "utf8");
        for (const m of s.matchAll(/\b(?:name|nama)="([A-Za-z_][A-Za-z0-9_]*)"/g)) {
          const tag = [...s.slice(0, m.index).matchAll(/<([A-Za-z][A-Za-z0-9]*)\b/g)].pop()?.[1] ?? "?";
          if (tag !== "Ikon" && tag !== "form") hasil.add(m[1]!);
        }
      }
    }
  };
  jalan(join(root, "src", "app")); jalan(join(root, "src", "components"));
  return hasil;
}

/** the matching ids that no form draws as a hidden input: a stale entry widens what a restore may keep */
export function idPencocokBasi(daftar: readonly string[], root: string): string[] {
  const tersembunyi = new Set<string>();
  const jalan = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) jalan(p);
      else if (n.endsWith(".tsx")) {
        for (const t of readFileSync(p, "utf8").matchAll(/<input\b[^>]*>/g)) {
          if (!/type="hidden"/.test(t[0])) continue;
          const nm = /\bname="([A-Za-z_][A-Za-z0-9_]*)"/.exec(t[0])?.[1];
          if (nm) tersembunyi.add(nm);
        }
      }
    }
  };
  jalan(join(root, "src", "app")); jalan(join(root, "src", "components"));
  return daftar.filter((n) => !tersembunyi.has(n));
}

/** the plain forms (<form action={…}>) of a source: [the action, whether the form draws a typed field] */
export function formBiasa(t: string): Array<{ aksi: string; ketik: boolean; wajib: boolean; tanpaNoValidate: boolean }> {
  const hasil: Array<{ aksi: string; ketik: boolean; wajib: boolean; tanpaNoValidate: boolean }> = [];
  for (const m of t.matchAll(/(<form\b[^>]*\baction=\{(\w+)\}[^>]*>)([\s\S]*?)<\/form>/g)) {
    const isi = m[3]!;
    const ketik = /<textarea\b|<TanggalDenganGema\b|<input\b(?![^>]*type="(?:hidden|radio|checkbox)")/.test(isi);
    hasil.push({ aksi: m[2]!, ketik, wajib: /\brequired\b/.test(isi), tanpaNoValidate: !/\bnoValidate\b/.test(m[1]!) });
  }
  return hasil;
}

/** the choice names (a person, a place, a status) are eligible because they are CHOICES; a typed input or text field of one of those names in a mounting file is a problem (Sharon's condition 2) */
export const NAMA_PILIHAN = ["person", "scope", "status"];
export function ketikBernamaPilihan(t: string): string[] {
  const hasil: string[] = [];
  for (const n of NAMA_PILIHAN) {
    if (new RegExp(`<TeksAksi\\b[^>]*\\bnama="${n}"`).test(t)) hasil.push(`${n} as a TeksAksi`);
    for (const m of t.matchAll(/<input\b[^>]*>/g)) {
      if (new RegExp(`\\bname="${n}"`).test(m[0]) && !/type="(?:hidden|radio|checkbox)"/.test(m[0])) hasil.push(`${n} as a typed input`);
    }
    if (new RegExp(`<textarea\\b[^>]*\\bname="${n}"`).test(t)) hasil.push(`${n} as a textarea`);
  }
  return hasil;
}

/** the value a checkbox submits against the value its action reads (the schedule's announcement flag posted «on» while its action read «1»: the notice was never made) */
export function nilaiCentang(aksi: string, halaman: string): string[] {
  const salah: string[] = [];
  for (const m of aksi.matchAll(/str\(fd, "(\w+)"\) === "([^"]+)"/g)) {
    const [, nama, nilai] = m;
    const c = new RegExp(`<CentangAksi\\b[^>]*\\bnama="${nama}"[^>]*`).exec(halaman);
    if (c && !new RegExp(`nilaiKirim="${nilai}"`).test(c[0])) salah.push(`the checkbox «${nama}» does not submit «${nilai}», which its action compares with`);
    const k = new RegExp(`<input\\b[^>]*type="checkbox"[^>]*\\bname="${nama}"[^>]*>`).exec(halaman);
    if (k && !new RegExp(`value="${nilai}"`).test(k[0])) salah.push(`the checkbox «${nama}» does not submit «${nilai}», which its action compares with`);
  }
  return salah;
}

/** the problems of the classification, as text */
export function periksaKlasifikasi(nama: Iterable<string>, pulih: readonly string[], tidak: readonly string[], deny: RegExp): string[] {
  const salah: string[] = [];
  const ada = new Set(nama);
  const dobel = pulih.filter((n) => tidak.includes(n));
  if (dobel.length) salah.push(`in both lists: ${dobel.join(", ")}`);
  const belum = [...ada].filter((n) => !pulih.includes(n) && !tidak.includes(n)).sort();
  if (belum.length) salah.push(`${belum.length} field name(s) nobody classified (a forgotten field is cleared, but it must be declared): ${belum.slice(0, 8).join(", ")}`);
  const larang = pulih.filter((n) => deny.test(n));
  if (larang.length) salah.push(`declared eligible but matching the never-restore pattern: ${larang.join(", ")}`);
  const basi = [...pulih, ...tidak].filter((n) => !ada.has(n));
  if (basi.length) salah.push(`listed but drawn by no form: ${basi.slice(0, 8).join(", ")}`);
  return salah;
}


/**
 * EVERY SimpanIsian MOUNT, with the eligible field names its file draws (Sharon's rolling review RV-3, 02:46Z). Eligibility is by field NAME across the app and only
 * the mount of SimpanIsian bounds it: a form that mounts SimpanIsian can restore any eligible name it draws. A new mount, or a new eligible name in a file that
 * mounts, is red until it is listed here, which is where Sharon's line is given. file → [number of mounts, the eligible names the file draws]
 */
export const PEMASANGAN: Record<string, [number, string[]]> = {
  // S3b, listed as the test asks (Sharon's line is given by listing it; her ruling S3B-FORMS-DESIGN-RULING, condition 3): the two certificate forms of Konfigurasi · Sertifikat keep the typed REASON for one press and read it back once;
  // two mounts, one per form, mounted whenever the certificate's panel is drawn so that the entry is read and removed after a success too. The names are the file's eligible ones («alasan» is the reason; «keputusan» is the review decision of
  // the same page, which no mount here restores: SimpanIsian restores by its own form id).
  "src/app/konfigurasi/sertifikat/page.tsx": [
    2,
    [
      "alasan",
      "keputusan"
    ]
  ],
  "src/app/konfigurasi/staf/page.tsx": [
    1,
    [
      "alasan"
    ]
  ],
  "src/app/konfigurasi/page.tsx": [
    16,
    [
      "alasan",
      "alasan_kode",
      "institution",
      "jenis",
      "keterangan",
      "langkah",
      "pelajaran",
      "persen",
      "person",
      "pesan",
      "reason",
      "scope",
      "status",
      "umumkan",
      "valid_until"
    ]
  ],
  "src/app/masuk/buka-kembali/page.tsx": [
    1,
    [
      "pesan"
    ]
  ],
  "src/app/studio/bank/page.tsx": [
    1,
    [
      "bank",
      "catatan",
      "keputusan",
      "tingkat"
    ]
  ],
  "src/app/studio/definisi/page.tsx": [
    2,
    [
      "acak",
      "bank",
      "course",
      "jeda",
      "judul",
      "jumlah",
      "keselamatan",
      "komposisi_MUDAH",
      "komposisi_SEDANG",
      "komposisi_SULIT",
      "luring",
      "mode",
      "percobaan",
      "ragu",
      "tenggang_menit"
    ]
  ],
  "src/app/studio/integritas/page.tsx": [
    1,
    [
      "catatan",
      "keputusan"
    ]
  ],
  "src/app/studio/kanonik/page.tsx": [
    3,
    [
      "alasan",
      "distribusi",
      "institution",
      "release"
    ]
  ],
  "src/app/studio/paket/[course]/page.tsx": [
    1,
    [
      "alasan",
      "course",
      "pelajaran",
      "release"
    ]
  ],
  "src/app/studio/tinjau/kunci/[koreksi]/page.tsx": [
    1,
    [
      "alasan",
      "course"
    ]
  ],
  "src/app/studio/tinjau/page.tsx": [
    1,
    [
      "sebab"
    ]
  ],
  "src/app/studio/unggah/page.tsx": [
    2,
    [
      "institution",
      "isi"
    ]
  ],
  "src/components/studio/CatatanPeninjau.tsx": [
    1,
    [
      "course",
      "isi",
      "pelajaran"
    ]
  ],
  "src/components/studio/SoalKerja.tsx": [
    1,
    [
      "alasan",
      "bacaan",
      "baru",
      "course",
      "kegunaan",
      "kunci",
      "langkah",
      "pelajaran",
      "pertanyaan",
      "tujuan"
    ]
  ],
  "src/components/studio/TemuanKelompok.tsx": [
    1,
    [
      "catatan",
      "course"
    ]
  ]
};

export function petaPemasangan(root: string, pulih: readonly string[]): Record<string, [number, string[]]> {
  const hasil: Record<string, [number, string[]]> = {};
  const jalan = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) jalan(p);
      else if (n.endsWith(".tsx") && n !== "SimpanIsian.tsx") {
        const t = readFileSync(p, "utf8");
        const jumlah = (t.match(/<SimpanIsian\b/g) ?? []).length;
        if (jumlah === 0) continue;
        const nama = new Set<string>();
        for (const m of t.matchAll(/\b(?:name|nama)="([A-Za-z_][A-Za-z0-9_]*)"/g)) {
          const tag = [...t.slice(0, m.index).matchAll(/<([A-Za-z][A-Za-z0-9]*)\b/g)].pop()?.[1] ?? "?";
          if (tag !== "Ikon" && tag !== "form" && pulih.includes(m[1]!)) nama.add(m[1]!);
        }
        hasil[relative(root, p).split("\\").join("/")] = [jumlah, [...nama].sort()];
      }
    }
  };
  jalan(join(root, "src"));
  return hasil;
}

/** a SimpanIsian form key that is also the id of another element of the same file: document.getElementById returns the FIRST, which is not the form, and nothing is kept or restored (Z-UX's walk of the pass mark) */
export function idGanda(berkas: Record<string, string>): string[] {
  const salah: string[] = [];
  for (const [f, t] of Object.entries(berkas)) {
    const kunci = new Set([...t.matchAll(/<SimpanIsian\s+form=(\{`[^`]*`\}|"[^"]*")/g)].map((m) => m[1]!));
    if (kunci.size === 0) continue;
    for (const m of t.matchAll(/<(\w+)\b[^<>]*?\bid=(\{`[^`]*`\}|"[^"]*")/g)) {
      // KonfirmasiBahaya takes an id only as the base of its question's id («<id>-tanya»), never as an element's own id
      if (kunci.has(m[2]!) && m[1] !== "FormAksi" && m[1] !== "form" && m[1] !== "KonfirmasiBahaya") salah.push(`${f}: a <${m[1]}> has the id ${m[2]}, which is a SimpanIsian form key`);
    }
  }
  return salah;
}

const medan = (): Bidang[] => [
  { name: "alasan", type: "text", value: "isi alasan" },
  { name: "item", type: "hidden", value: "i-1" },
  { name: "tidak_digolongkan", type: "text", value: "x" },
  { name: "pin", type: "text", value: "123456" },
  { name: "konfirmasi", type: "checkbox", value: "ya", checked: true },
  { name: "password", type: "password", value: "rahasia" },
  { name: "berkas", type: "file", value: "f" },
];

export const s2aPulihTests: SelfTest[] = [
  {
    id: "S2A-B01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const isian = readFileSync(join(repoRoot, "src/lib/isian.ts"), "utf8");
      const m = muat(isian);
      const nama = namaBidang(repoRoot);
      c.expect(nama.size > 150, `the read found only ${nama.size} field names`);
      const nyata = periksaKlasifikasi(nama, m.PULIH, m.TIDAK_PULIH, m.TIDAK_DIPULIHKAN);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      c.expect(periksaKlasifikasi([...nama, "kolom_baru_tanpa_golongan"], m.PULIH, m.TIDAK_PULIH, m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a new field nobody classified");
      c.expect(periksaKlasifikasi(nama, [...m.PULIH, m.TIDAK_PULIH[0]!], m.TIDAK_PULIH, m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a name listed in both");
      c.expect(periksaKlasifikasi(nama, [...m.PULIH, "pin"], m.TIDAK_PULIH.filter((n) => n !== "pin"), m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a PIN declared eligible");
      c.expect(periksaKlasifikasi(nama, [...m.PULIH, "konfirmasi"], m.TIDAK_PULIH.filter((n) => n !== "konfirmasi"), m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a confirmation declared eligible");
      c.expect(idPencocokBasi(m.ID_PENCOCOK, repoRoot).length === 0, `ID_PENCOCOK names no hidden input draws: ${idPencocokBasi(m.ID_PENCOCOK, repoRoot).join(", ")}`);
      c.expect(idPencocokBasi([...m.ID_PENCOCOK, "sudah_tidak_ada"], repoRoot).length === 1, "plant not caught: a stale matching id");
      c.expect(periksaKlasifikasi(nama, m.PULIH, [...m.TIDAK_PULIH, "sudah_tidak_ada"], m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a stale entry");
      for (const wajib of ["pin", "password", "konfirmasi", "konfirmasi_admin", "yakin", "pid", "kode", "username", "email", "kartu", "token", "rahasia", "secret"]) {
        c.expect(m.TIDAK_DIPULIHKAN.test(wajib) && !m.PULIH.includes(wajib), `${wajib} must be never-restore and not eligible`);
      }
      return c.verdict("reads every literal field name drawn in src/app and src/components (input, select, textarea and the form components; an icon's or form's name is not a field) and the two lists of src/lib/isian.ts: each name is declared eligible (PULIH) or not eligible (TIDAK_PULIH), none in both, none eligible that matches the never-restore pattern (PIN, password, confirmation, identifier, one-time code), none listed that no form draws; five plants (a new unclassified field, a name in both lists, a PIN and a confirmation declared eligible, a stale entry) are each red, and every matching id of ID_PENCOCOK is drawn by some hidden input (a stale matching id is red)");
    },
  },
  {
    id: "S2A-B02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const isian = readFileSync(join(repoRoot, "src/lib/isian.ts"), "utf8");
      const periksa = (src: string): string[] => {
        const salah: string[] = [];
        const m = muat(src);
        const simpan = m.isianDari([...medan(), { name: "nama_murid", type: "hidden", value: "Sari Dewi" }, { name: "surel", type: "hidden", value: "sari@contoh.test" },
          { name: "sekolah", type: "hidden", value: "sari@contoh.test" }, { name: "alasan", type: "hidden", value: "tulisan orang" },
          { name: "data_orang", type: "hidden", value: "{\"nama\":\"Sari Dewi\",\"surel\":\"sari@contoh.test\"}" }, { name: "soal", type: "hidden", value: "{\"nama\":\"Sari Dewi\"}" }], "orang-1");
        const kunci = Object.keys(simpan.nilai).sort().join(",");
        if (kunci !== "alasan,item") salah.push(`the save keeps «${kunci}», expected only the eligible field and the declared matching id (a hidden field with a name, an address or a typed text is never kept)`);
        // an entry that carries everything: the restore may put back the eligible field only
        const penuh = { pemilik: "orang-1", nilai: { alasan: "dulu", item: "i-1", tidak_digolongkan: "dulu", pin: "999999", konfirmasi: "on", password: "p", berkas: "f" } };
        const bentuk = medan().map((b) => ({ ...b, value: b.type === "checkbox" || b.type === "hidden" ? b.value : "", checked: false }));
        const n = m.pulihkanIsian(bentuk, penuh, "orang-1");
        const per = (nm: string) => bentuk.find((b) => b.name === nm)!;
        if (per("alasan").value !== "dulu") salah.push("the eligible field was not restored");
        for (const nm of ["tidak_digolongkan", "pin", "password", "berkas"]) if (per(nm).value !== "") salah.push(`${nm} was restored`);
        if (per("konfirmasi").checked) salah.push("the confirmation was restored");
        if (n !== 1) salah.push(`the restore reports ${n} fields, expected 1`);
        // a choice from a list comes back only if it is still one of the options the page drew
        const luar = { name: "person", type: "select-one", value: "", options: [{ value: "a" }] };
        m.pulihkanIsian([luar], { pemilik: "orang-1", nilai: { person: "zzz" } }, "orang-1");
        if (luar.value !== "") salah.push("a select was restored to a value that is not one of its options");
        const dalam = { name: "person", type: "select-one", value: "", options: [{ value: "a" }, { value: "zzz" }] };
        m.pulihkanIsian([dalam], { pemilik: "orang-1", nilai: { person: "zzz" } }, "orang-1");
        if (dalam.value !== "zzz") salah.push("a select was not restored to one of its options");
        return salah;
      };
      const nyata = periksa(isian);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, Array<[string, string]>]> = [
        ["the default flipped to eligible", [[": boleh(b.name));", ": true);"]]],
        ["a PIN and a confirmation declared eligible with the never-restore net taken out of the save", [["&& !TIDAK_DIPULIHKAN.test(b.name)\n  && (", "&& ("], [" && !TIDAK_DIPULIHKAN.test(nama)", ""], ['"acak", "alasan"', '"acak", "pin", "konfirmasi", "alasan"']]],
        ["every hidden field kept again", [["ID_PENCOCOK.includes(b.name) && BENTUK_ID.test(b.value)", "true"]]],
        ["a select restored to any value", [["    if (b.options && !Array.from(b.options).some((o) => o.value === v)) continue;\n", ""]]],
        ["a declared hidden name kept whatever its value", [[" && BENTUK_ID.test(b.value)", ""]]],

      ];
      for (const [kata, pasangan] of tanam) {
        let rusak = isian;
        for (const [dari, ke] of pasangan) {
          if (!rusak.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
          rusak = rusak.split(dari).join(ke);
        }
        c.expect(periksa(rusak).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("executes src/lib/isian.ts (compiled in memory) on one form carrying an eligible field, a hidden identity field, a field nobody classified, a PIN, a confirmation box, a password and a file: the save keeps the eligible field and the hidden identity and nothing else, and the restore from an entry that carries everything puts back the eligible field only; five plants (the default flipped to eligible, a PIN and a confirmation declared eligible with the never-restore net taken out, every hidden field kept again, a declared hidden name kept whatever its value) are each red; a hidden field carrying a name, an address or a typed text is never kept, a declared matching id of an id's shape is");
    },
  },
  {
    id: "S2A-B03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = muat(readFileSync(join(repoRoot, "src/lib/isian.ts"), "utf8"));
      const nyata = petaPemasangan(repoRoot, m.PULIH);
      const beda = (a: Record<string, [number, string[]]>): string[] => {
        const salah: string[] = [];
        for (const f of new Set([...Object.keys(a), ...Object.keys(PEMASANGAN)])) {
          const x = JSON.stringify(a[f] ?? null), y = JSON.stringify(PEMASANGAN[f] ?? null);
          if (x !== y) salah.push(`${f}: found ${x}, listed ${y}`);
        }
        return salah;
      };
      const selisih = beda(nyata);
      c.expect(selisih.length === 0, `a SimpanIsian mount or an eligible name is not as listed (Sharon's line is given by listing it): ${selisih.join("; ")}`);
      if (selisih.length > 0) return c.verdict("");
      const acuan = Object.keys(nyata)[0]!;
      c.expect(beda({ ...nyata, "src/app/baru/page.tsx": [1, ["alasan"]] }).length > 0, "plant not caught: a new mount in a file not listed");
      c.expect(beda({ ...nyata, [acuan]: [nyata[acuan]![0] + 1, nyata[acuan]![1]] }).length > 0, "plant not caught: a second mount in a listed file");
      c.expect(beda({ ...nyata, [acuan]: [nyata[acuan]![0], [...nyata[acuan]![1], "catatan_baru"]] }).length > 0, "plant not caught: a new eligible name drawn by a mounting file");
      // Sharon's condition 2: a typed field named person, scope or status in a mounting file turns this red
      const salahKetik: string[] = [];
      for (const f of Object.keys(nyata)) { const x = ketikBernamaPilihan(readFileSync(join(repoRoot, f), "utf8")); if (x.length) salahKetik.push(`${f}: ${x.join(", ")}`); }
      c.expect(salahKetik.length === 0, `a typed field carries the name of a choice: ${salahKetik.join("; ")}`);
      c.expect(ketikBernamaPilihan('<TeksAksi nama="status" label="x" />').length > 0 && ketikBernamaPilihan('<input name="scope" className="x" />').length > 0 && ketikBernamaPilihan('<input type="hidden" name="person" value="1" />').length === 0, "plant not caught: a typed field named after a choice");
      const tanpa = { ...nyata }; delete tanpa[acuan];
      c.expect(beda(tanpa).length > 0, "plant not caught: a listed mount that is gone");
      return c.verdict("reads the source of every .tsx file under src and lists each SimpanIsian mount (the file, the number of mounts, the eligible field names that file draws): it is exactly the list in the test, so a new mount, a second mount, a new eligible name in a mounting file, or a listed mount that is gone is red until it is listed, and a typed field named person, scope or status in a mounting file is red; five plants are each red");
    },
  },
  {
    id: "S2A-B04",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const berkas: Record<string, string> = {};
      const jalan = (d: string) => {
        for (const n of readdirSync(join(repoRoot, d))) {
          const p = `${d}/${n}`;
          if (statSync(join(repoRoot, p)).isDirectory()) jalan(p); else if (n.endsWith(".tsx")) berkas[p] = readFileSync(join(repoRoot, p), "utf8");
        }
      };
      jalan("src");
      const nyata = idGanda(berkas);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const konf = "src/app/konfigurasi/page.tsx";
      const asli = berkas[konf]!;
      const kunci = /<SimpanIsian form=(\{`[^`]*`\})/.exec(asli)?.[1];
      if (!kunci) throw new Error("PLANT_MISSED: no SimpanIsian form key in the Konfigurasi page");
      c.expect(idGanda({ [konf]: `${asli}\n<li id=${kunci}>x</li>` }).length > 0, "plant not caught: a list row with the id of a SimpanIsian form");
      c.expect(idGanda({ [konf]: `${asli}\n<KonfirmasiBahaya id=${kunci} />` }).length === 0, "the control: KonfirmasiBahaya's id is only the base of its question's id");
      return c.verdict("reads the source of every .tsx file under src: no element other than the form itself carries the id that its SimpanIsian is given as the form key (document.getElementById would return the first element, which is not a form, and nothing would be kept or restored); a plant (a list row with a form's key as its id) is red and KonfirmasiBahaya's id, which is only the base of its question's id, is the control");
    },
  },
  {
    id: "S2A-B05",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const sumber = readFileSync(join(repoRoot, "src/app/konfigurasi/page.tsx"), "utf8");
      const biasa = formBiasa(sumber);
      // class P (Sharon's convert rule: a form converts only if its refusal discards typed text): a plain form draws no typed field, except the two named here
      const BERKETIK_P = ["transferMintaAction"]; // «Minta pindah»: its form exists only while the search term is in the address (Bob's ruling A, limit named in the PR)
      const salah = biasa.filter((f) => f.ketik && !BERKETIK_P.includes(f.aksi)).map((f) => f.aksi);
      // L-130/L-150/C-10 by analogy: a plain form that asks for something answers with PINTAR's own line (the server holds the rule: its INPUT_INCOMPLETE codes), never the browser's bubble
      const gelembung = biasa.filter((f) => f.wajib && f.tanpaNoValidate).map((f) => f.aksi);
      c.expect(gelembung.length === 0, `a plain form with a required field is not noValidate, so the browser's bubble answers before PINTAR's line: ${gelembung.join(", ")}`);
      c.expect(biasa.length >= 8, `the read found only ${biasa.length} plain forms`);
      c.expect(salah.length === 0, `a plain form draws a typed field, so a refusal discards what was typed: ${salah.join(", ")}`);
      c.expect(biasa.some((f) => f.aksi === BERKETIK_P[0] && f.ketik), "the named exception no longer draws a typed field: remove it from the list");
      c.expect(formBiasa(sumber.replace('<form action={pindahKelasAction} noValidate className="flex flex-wrap items-center gap-2">', '<form action={pindahKelasAction} noValidate className="flex flex-wrap items-center gap-2"><input name="catatan" />')).filter((f) => f.ketik && !BERKETIK_P.includes(f.aksi)).length > 0, "plant not caught: a typed field added to a plain form");
      c.expect(formBiasa(sumber.replace('<form action={pindahKelasAction} noValidate ', '<form action={pindahKelasAction} ')).some((f) => f.aksi === "pindahKelasAction" && f.wajib && f.tanpaNoValidate), "plant not caught: a form with a required field and no noValidate");
      return c.verdict("reads the source of the Konfigurasi page: every plain form (<form action={…}>) with a required field is noValidate (PINTAR's own line answers, not the browser's bubble), and draws no typed field (a text input, a textarea or a date), except «Minta pindah» (named, ruled class P), so a form whose refusal would discard typed text has to be a FormAksi; a plant (a text input added to the class-move form) is red");
    },
  },
  {
    id: "S2A-B06",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const aksi = readFileSync(join(repoRoot, "src/app/konfigurasi/actions.ts"), "utf8");
      const halaman = readFileSync(join(repoRoot, "src/app/konfigurasi/page.tsx"), "utf8");
      const nyata = nilaiCentang(aksi, halaman);
      c.expect(nyata.length === 0, nyata.join("; "));
      c.expect(/str\(fd, "umumkan"\) === "1"/.test(aksi) && /<CentangAksi\b[^>]*nama="umumkan"/.test(halaman), "the announcement flag is no longer read by value or drawn as a CentangAksi: this check has nothing to hold");
      c.expect(nilaiCentang(aksi, halaman.replace('nilaiKirim="1"', "")).length > 0, "plant not caught: the announcement checkbox submits the default «on»");
      return c.verdict("reads the source of the Konfigurasi actions and page: every checkbox whose action compares its value with a literal (str(fd, name) === value) submits exactly that value (the announcement flag of the maintenance schedule posted «on» while its action read «1», so no notice was made); a plant (the value left to the default) is red");
    },
  },
];
void relative;
