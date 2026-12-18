/**
 * AR-79 · AR-B L-154 / L-155, THE SCREEN HALF (Daisy's ARB-KATA §L-154/L-155, final at ux-1 a55b1642; Sharon's B7). The
 * database half records staff-ness (person_kind_records), decides a card with one helper and lists the staff waiting
 * for a role (staf_menunggu_peran). The screens now say it, red first:
 *
 *   L155-S02  the intake's tick «Ini daftar guru atau staf» reaches import_open as p_staf (BacaDanPetakan posts it;
 *             bukaPendataanAksi passes it), never dropped between the tick and the server
 *   L155-S03  the words: every changed and new key in ARB-KATA's L-154/L-155 table, ID and EN, exactly
 *   L155-S04  the preview and the end of a staff intake: the server's choice (import_preview 'staf') shows
 *             «Guru atau staf (tanpa kelas) · {n}» in place of the role summary (never «Murid»), the line
 *             pendataan.staf.sebelum above «Ya, catat orang-orang ini», and pendataan.staf.selesai when it is done
 *   L155-S05  Aktivasi: the page reads staf_menunggu_peran and each such person's row says why, aktivasi.staf.tanpa_peran
 *             (with «Aktifkan dengan email» and «Buka Peran & akses») or aktivasi.staf.peran_berakhir with its date (and
 *             «Perpanjang peran»); the class card is offered only where the server says boleh_kartu
 *   L155-S06  Konfigurasi's readiness: «Guru dan staf yang belum punya peran · {n}» from staf_menunggu_peran, with
 *             «Berikan peran di Peran & akses» to the roles section
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, f: string) => readFileSync(join(root, f), "utf8");
const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "staff", { locale });

/** ARB-KATA §L-154/L-155, as Daisy wrote them */
const KATA: Array<[string, string, string]> = [
  ["aktivasi.dengan_kartu", "Buat kartu kelas", "Make a class card"],
  // Daisy's word check (ux-1 20050901; Bob 10:46Z): two more EN texts said «classroom card»; aktivasi.intro's EN lacked the
  // ID's staff sentence
  ["aktivasi.intro", "Orang yang sudah didata sekolah Anda tetapi belum bisa masuk. Pilih caranya untuk masing-masing: dengan email, atau dengan kartu kelas dan PIN. Untuk guru dan staf, berikan perannya di Peran & akses lebih dulu, lalu aktifkan dengan email. PINTAR tidak mengirim email atau pesan apa pun saat akun dibuat.",
    "People your school has recorded who cannot sign in yet. Choose how each one signs in: with email, or with a class card and PIN. For teachers and staff, give their role in Roles & access first, then activate them with email. PINTAR sends no email or message of any kind when the account is made."],
  ["aktivasi.kelas.arti", "Buat kartu kelas untuk semua murid di satu kelas yang belum punya akun, dengan sekali tekan. Setiap kartu tetap dibuat dan dicatat untuk muridnya masing-masing.",
    "Make class cards for every student in one class who has no account yet, with one press. Each card is still made and recorded for its own student."],
  // RESTATED, S2b (Daisy's S2B-KATA-TABEL.md section A, 18 Dec): the English count reads agreement-free, the number after its label. Old EN: «{n} teachers or staff». The Indonesian is unchanged.
  ["aktivasi.kelas.banyak.staf", "{n} guru atau staf", "teachers or staff ({n})"],
  ["config.menunggu.alasan.kartu", "murid: buat kartu kelas di Aktivasi, untuk satu kelas atau beberapa kelas sekaligus.",
    "students: make class cards in Aktivasi, for one class or several at once."],
  ["config.menunggu.alasan.email", "guru dan staf: aktifkan dengan email di Aktivasi; kartu kelas hanya untuk murid. Orangnya lalu meminta sendiri kode aktivasinya.",
    "teachers and staff: activate them with email in Aktivasi; class cards are for students only. The person then asks for their own activation code."],
  ["pendataan.peta.tanpa_kelas_ya", "Ini daftar guru atau staf: catat tanpa kelas. Perannya diberikan sesudahnya di Peran & akses.",
    "This is a list of teachers or staff: record them without a class. Their role is given afterwards in Roles & access."],
  ["pendataan.pratinjau.staf", "Guru atau staf (tanpa kelas) · {n}", "Teacher or staff (no class) · {n}"],
  ["pendataan.pratinjau.staf_satu", "Guru atau staf", "Teacher or staff"],
  // RESTATED, Daisy's answers (10:30Z, ux-1 55556619): the intake never speaks of activation (UX1-DATA-JUJUR-01), option (a)
  ["pendataan.staf.sebelum", "Orang-orang ini dicatat tanpa kelas dan tanpa peran. Perannya Anda berikan sesudahnya di Peran & akses.",
    "These people are recorded without a class and without a role. You give their role afterwards in Roles & access."],
  ["pendataan.staf.selesai", "✓ {n} guru atau staf tercatat di sekolah ini. Langkah berikutnya: berikan perannya di Peran & akses.",
  // RESTATED, S2b (Daisy's S2B-KATA-TABEL.md section A, 18 Dec): the English count reads agreement-free, the number after its label. Old EN: «✓ {n} teachers or staff recorded at this school. Next: give their role in Roles & access.». The Indonesian is unchanged.
    "✓ Teachers or staff recorded at this school: {n}. Next: give their role in Roles & access."],
  ["aktivasi.staf.tanpa_peran", "{nama} · guru atau staf · belum punya peran. Akunnya dapat diaktifkan dengan email sekarang; perannya diberikan di Peran & akses.",
    "{nama} · teacher or staff · no role yet. The account can be activated with email now; the role is given in Roles & access."],
  // RESTATED, Daisy (10:30Z): the staff row reuses aktivasi.dengan_surel («Activate with email»); no aktivasi.staf.aktifkan
  ["aktivasi.dengan_surel", "Aktifkan dengan email", "Activate with email"],
  ["aktivasi.kelas.banyak.dikecualikan", "Tidak dihitung: murid yang sudah punya kartu atau akun, guru atau staf, dan murid yang datanya masih menunggu di Pendataan.",
    "Not counted: students who already have a card or an account, teachers or staff, and students whose data still waits in Pendataan."],
  ["aktivasi.staf.buka_peran", "Buka Peran & akses", "Open Roles & access"],
  ["aktivasi.staf.peran_berakhir", "{nama} · guru atau staf · perannya berakhir {tanggal}. Perpanjang perannya di Peran & akses.",
    "{nama} · teacher or staff · their role ended on {tanggal}. Renew it in Roles & access."],
  ["aktivasi.staf.perpanjang", "Perpanjang peran", "Renew the role"],
  ["config.persiapan.staf_tanpa_peran", "Guru dan staf yang belum punya peran · {n}", "Teachers and staff without a role · {n}"],
  ["config.persiapan.staf_tanpa_peran.cara", "Berikan peran di Peran & akses", "Give roles in Roles & access"],
];

export const arbL155LayarTests: SelfTest[] = [
  {
    id: "L155-S02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const form = baca(repoRoot, "src/components/pendataan/BacaDanPetakan.tsx");
      const aksi = baca(repoRoot, "src/app/pendataan/actions.ts");
      const isian = form.slice(form.indexOf("<form action={aksi}>"), form.indexOf("</form>", form.indexOf("<form action={aksi}>")));
      c.expect(/name="staf"\s+value=\{tanpaKelas \? "1" : "0"\}/.test(isian), "BacaDanPetakan's form posts the tick as staf (1 or 0)");
      const buka = aksi.slice(aksi.indexOf("export async function bukaPendataanAksi"), aksi.indexOf("export type HasilPeriksa"));
      c.expect(/formData\.get\("staf"\)/.test(buka) && /p_staf:\s*staf/.test(buka), "bukaPendataanAksi passes the tick to import_open as p_staf");
      return c.verdict("reads the source: the tick «Ini daftar guru atau staf» is posted as staf and reaches import_open as p_staf");
    },
  },
  {
    id: "L155-S03",
    run: async () => {
      const c = new Checks();
      for (const [k, id, en] of KATA) {
        c.expect(kata(k, "id") === id, `${k} (ID): «${kata(k, "id")}» (ARB-KATA «${id}»)`);
        c.expect(kata(k, "en") === en, `${k} (EN): «${kata(k, "en")}» (ARB-KATA «${en}»)`);
      }
      return c.verdict(`reads the copy table: the ${KATA.length} changed and new L-154/L-155 keys say Daisy's ARB-KATA words, ID and EN`);
    },
  },
  {
    id: "L155-S04",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = baca(repoRoot, "src/app/pendataan/[pekerjaan]/page.tsx");
      c.expect(/pratinjau\.staf\s*===\s*true/.test(hal) && /"pendataan\.pratinjau\.staf"/.test(hal),
        "the preview reads the server's staff choice (import_preview 'staf') and says «Guru atau staf (tanpa kelas) · {n}»");
      const peran = hal.slice(hal.indexOf('"pendataan.pratinjau.peran"') - 400, hal.indexOf('"pendataan.pratinjau.peran"') + 900);
      c.expect(/pratinjau\.staf\s*===\s*true\s*\?/.test(peran), "the role summary (role.STUDENT, «Murid») is replaced by the staff line under the tick");
      const setuju = hal.indexOf('"pendataan.pratinjau.setuju"');
      const sebelum = hal.lastIndexOf('"pendataan.staf.sebelum"', setuju);
      c.expect(sebelum > 0 && setuju - sebelum < 1500, "pendataan.staf.sebelum stands above «Ya, catat orang-orang ini»");
      const usai = hal.slice(hal.indexOf('fase === "selesai"'));
      c.expect(/"pendataan\.staf\.selesai"/.test(usai), "the end of a staff intake says pendataan.staf.selesai");
      return c.verdict("reads the source: a staff intake's preview shows the staff line in place of the role summary, the line above the approval, and its own end");
    },
  },
  {
    id: "L155-S05",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = baca(repoRoot, "src/app/aktivasi/page.tsx");
      const form = baca(repoRoot, "src/components/aktivasi/FormAktivasi.tsx");
      c.expect(/rpc\("staf_menunggu_peran"/.test(hal) && /stafMenunggu=\{/.test(hal), "Aktivasi reads staf_menunggu_peran and hands it to the form");
      c.expect(/"aktivasi\.staf\.tanpa_peran"/.test(form) && /"aktivasi\.staf\.peran_berakhir"/.test(form)
        && /"aktivasi\.staf\.buka_peran"/.test(form) && /"aktivasi\.staf\.perpanjang"/.test(form) && /\/konfigurasi\/roles/.test(form),
        "each staff row says why (no role yet, or the role ended on its date) and links to Roles & access");
      c.expect(/\{bolehKartu\(o\)\s*\?/.test(form), "the class card is offered only where the server says boleh_kartu");
      // Daisy's verdict (75f58d31): a lapsed role keeps email activation; «Perpanjang peran» is the second action
      c.expect(!/staf\?\.keadaan === "BERAKHIR" \? \(/.test(form), "a lapsed role's row drops the email activation");
      return c.verdict("reads the source: Aktivasi reads staf_menunggu_peran, each staff row says no role yet or the role's end with its way to Roles & access, and a card only where boleh_kartu");
    },
  },
  {
    id: "L155-S06",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = baca(repoRoot, "src/app/konfigurasi/page.tsx");
      c.expect(/rpc\("staf_menunggu_peran"/.test(hal), "Konfigurasi reads staf_menunggu_peran");
      c.expect(/"config\.persiapan\.staf_tanpa_peran"/.test(hal) && /"config\.persiapan\.staf_tanpa_peran\.cara"/.test(hal),
        "readiness says «Guru dan staf yang belum punya peran · {n}» with «Berikan peran di Peran & akses»");
      // Daisy's verdict (75f58d31): a readiness row like the others, with its «Belum» chip
      c.expect(/data-langkah="staf_tanpa_peran" data-selesai="belum"/.test(hal), "the staff line is a readiness row (data-langkah, «Belum»), not a loose line");
      return c.verdict("reads the source: Konfigurasi's readiness counts the staff with no role from staf_menunggu_peran and links to Roles & access");
    },
  },
];
