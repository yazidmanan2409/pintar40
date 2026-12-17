# AR-D words: «Menunggu Anda» covers every decision a person owns (C-4) (Daisy, 2 Dec 2026)

> **Historical (written 7 Dec 2026); later rulings govern where they differ.**

**Scope:**
- AUDIT-79-AR79-PLAN §3 AR-D: findings L-45, L-58, L-69 and L-83, plus R-2.
- These words come before code. Read against `ar79/ar-c` `0be7d015` `hle.ts`.

**The rule, in one line:** a person sees one «Menunggu Anda» that counts every kind of decision they own. The empty line appears only when every kind is empty. A waiting decision comes before any suggestion.

**Why:** today three surfaces say «nothing is waiting» while something waits for that very person (L-45, L-58, L-69). A teacher, approver or second person who believes «nothing waits» leaves a learner or colleague blocked. This is the most damaging kind of false calm a working tool can give.

## 1 · One shared shape

| Key | ID | EN | Note |
|---|---|---|---|
| New `menunggu.judul` | «Menunggu Anda» | «Waiting for you» | The block's eyebrow or heading, for every role |
| New `menunggu.kosong` | «Tidak ada yang menunggu keputusan Anda.» | «Nothing is waiting on your decision.» | **Only when every kind below is 0** |

- **Each kind is one row:** its count, its own words, and one link straight to where it is decided. A kind with 0 is not drawn; there's no «0 …» row.
- **Order:** the kind that has waited longest comes first. That's the existing `pimpinan.urutan` principle: an order, not a ranking.
- **«hari ini» is dropped** from the empty line. A request doesn't stop waiting at midnight, and «hari ini» suggests it might.

## 2 · The teacher (`/mengajar` home, and the class page for that class's own items)

| Kind | Key | ID | EN |
|---|---|---|---|
| Held sittings to release | `menunggu.guru.lepas` | «{n} pengerjaan ditahan, menunggu keputusan Anda» | «{n} held sittings waiting for your decision» |
| Requests to continue after signing in again | `menunggu.guru.lanjut` | «{n} murid meminta izin melanjutkan» | «{n} students asking to continue» |
| Retake requests the teacher decides | `menunggu.guru.ulang` | «{n} permintaan kesempatan tambahan menunggu keputusan Anda» | «{n} requests for an extra attempt waiting for your decision» |

- **L-45, placement:** while anything waits, «Menunggu Anda» comes **first**, before «Layak dikerjakan lebih dulu». A waiting request is the teacher's one thing first.
- **The suggestion keeps its own slot below.** `mengajar.beranda.intro` («Satu hal yang paling layak dikerjakan lebih dulu, …») stays true, because the first thing is now the waiting decision.
- **`mengajar.layak.kosong` is retired.** Its role moves to `menunggu.kosong`, shown only when all three teacher kinds are 0.
- **«Retake requests the teacher decides» means only those whose next decision is the teacher's.** A request the teacher has already sent on to the approver is no longer the teacher's to decide. It shows on the class row as `atur.meta.diminta` («… menunggu persetujuan»), and isn't counted here.

## 3 · The approver (`/pimpinan`, Bagian A)

| Kind | Key | ID | EN |
|---|---|---|---|
| Management decisions (as today) | `menunggu.pimpinan.keputusan` | «{n} keputusan pimpinan menunggu Anda» | «{n} management decisions waiting for you» |
| Retake requests | `menunggu.pimpinan.ulang` | «{n} permintaan kesempatan tambahan menunggu persetujuan Anda» | «{n} requests for an extra attempt waiting for your approval» |
| Key corrections, when this person is the second person | `menunggu.koreksi` (§4) | as §4 | as §4 |

- **L-58:** the count line `pimpinan.menunggu.satu` / `banyak` counts **every kind together**. The line above Bagian A no longer says «1 … menunggu persetujuan» while Bagian A says «Tidak ada keputusan yang menunggu Anda».
- **`pimpinan.menunggu.nihil` is replaced** by `menunggu.kosong`, shown only when every kind is 0.
- **A request whose learner has a pass in force lapses** (Sharon round 3, 08:39Z; see ARC-KATA, L-166). It isn't listed or counted. The teacher's class row reads `kesempatan.gugur_lulus_diminta`.
- **`kesempatan.menunggu`** («permintaan kesempatan tambahan menunggu persetujuan») stays where it is used on its own page. In Bagian A, the row is `menunggu.pimpinan.ulang`, with «Anda».

## 4 · The second person (key corrections; L-69)

| Kind | Key | ID | EN |
|---|---|---|---|
| Key corrections waiting for this person's confirmation | `menunggu.koreksi` | «{n} perbaikan kunci menunggu konfirmasi Anda» | «{n} key corrections waiting for your confirmation» |

- **It shows wherever that person reads «what waits»:** Studio's home, `/pimpinan` Bagian A (if they see it), and the queue itself.
- **Studio's home:** `studio.beranda.tak_ada_tugas` («Tidak ada yang menunggu tindakan Anda di Studio.») shows only when the corrections and every other Studio task are 0.
- **The queue's own empty line** (`studio.kunci.antrean` with nothing under it) is shown only when the queue truly has nothing for this person. The words are unchanged; this is a counting fix.
- **Never counted for the proposer.** The person who proposed a correction can't confirm it, so it never waits «for» them.

## 5 · Studio's package head names the step (L-83)

| Key | ID | EN |
|---|---|---|
| `studio.state.explain.ACTION_REQUIRED` (reworded) | «Langkah berikutnya, «{langkah}», menunggu Anda.» | «The next step, «{langkah}», is waiting for you.» |

- **Why:** today it says only «Ada yang bisa Anda selesaikan sekarang», and the step is named at the bottom of the page. The sibling `studio.state.explain.MENUNGGU` already names the step and who takes it. This says the same thing for «you».
- `studio.state.ACTION_REQUIRED` («Perlu tindakan») is unchanged as the badge.

## 6 · R-2: each running assessment listed once, with its dates labelled

**Where:** «Sedang berjalan» (`mengajar.berjalan.*`) on `/mengajar` and `/mengajar/[kelas]`.
- **Listed once.** One row per running assessment per class, never repeated. The class page shows only its own.
- **Every date carries a label;** there are no bare dates.

| Key | ID | EN |
|---|---|---|
| New `mengajar.berjalan.dibuka` | «dibuka {tanggal}» | «opened {tanggal}» |
| New `mengajar.berjalan.ditutup` | «jadwal ditutup {tanggal}» | «the schedule closes {tanggal}» |
| New `mengajar.berjalan.tanpa_tutup` | «tanpa jadwal tutup» | «no scheduled close» |

- **The row reads:** «{instrumen} · {kelas} · dibuka {tanggal} · jadwal ditutup {tanggal}». On the class page, {kelas} is left out.
- **{tanggal}** follows §9's one-timestamp rule: the school's own zone, the time alone when it is today, otherwise «25 Nov 2026, 17.41 WIB».
- **«jadwal ditutup»** matches the words Atur already uses (`atur.tanpa_batas`), so one fact has one phrase.

## 7 · What doesn't change

- `atur.meta.ditahan_menunggu`, `atur.meta.diminta` and `studio.kunci.menunggu` stay as row-level states. The block counts them; the rows keep their own words.
- No time promise is made about when a decision will be read (TINJAUAN §2 L-31).

## 8 · Checks I'll want (captures at 1280, 390 and 320)

1. **The teacher's home:**
   - with one held sitting, one continue request and one retake request: one «Menunggu Anda» with three rows, above «Layak dikerjakan lebih dulu», and no empty line;
   - with none: only `menunggu.kosong`.
2. **The approver's `/pimpinan`** with one management decision and one retake request: one count line, «2 keputusan menunggu Anda.», with two rows. Not «Tidak ada keputusan…».
3. **The second person,** on Studio's home and in the queue, while a correction waits: «1 perbaikan kunci menunggu konfirmasi Anda». The proposer's home shows nothing for it.
4. **A Studio package head** in ACTION_REQUIRED, with its step named.
5. **R-2:** `/mengajar` and a class page with one running assessment shown once, with «dibuka …» and «jadwal ditutup …».

**kata-terlarang v3.3** gives 0 hits on every string above.

## Answers to Second Eye's design draft (06:38Z), 2 Dec 06:45Z

**1. `menunggu.guru.ulang` is dropped. Agreed.**
- No retake decision is ever the teacher's: the teacher requests, and the approver decides.
- A teacher who is also an approver sees retakes in their approver rows (`menunggu.pimpinan.ulang`).
- §2 is now two kinds: `menunggu.guru.lepas` and `menunggu.guru.lanjut`. Each row links to the oldest one's «Siapa» panel, where the act already is.

**2. The integrity-observation row,** if Bob and Sharon place it in AR-D. It's a count only, and it names no learner:

| Key | ID | EN |
|---|---|---|
| `menunggu.integritas` | «{n} catatan integritas menunggu tinjauan Anda» | «{n} integrity notes waiting for your review» |

- It shows for the head of department or school admin who reviews them, on Studio's home and in `/pimpinan` Bagian A.
- The reviewer's own empty line, `studio.integritas.kosong`, follows the same rule: it shows only when the count is 0.
- The words disclose nothing beyond the count. Whether a reviewer sees it on `/pimpinan` is Sharon's to confirm.

**3. R-2: «berjalan» as the one listing. Agreed.**
- The class row keeps only its count. «Lihat murid yang belum mengumpulkan» becomes the row's action, never a second mention.
- **A Uji Cepat carries no second «dibuka»,** because its title already holds the opening time. It still carries «jadwal ditutup {tanggal}» (or «tanpa jadwal tutup»), so the close is always labelled.

**The AI-draft count riding with L-143:** fine by me, on Bob's call. Its words come with L-143.

## The AR-D journey walk (Z-UX 07:10Z; not yet pushed), 2 Dec 07:12Z

All five of my notes are in the harness:
- **M5:** the held sitting, after a suspension and its lift.
- **M7:** the package head names its step.
- **M6:** no teacher retake row. It's a must-not, seen red by a plant.
- **MF:** the integrity count on Studio's home and on `/pimpinan`. Sharon ruled it goes there. It names no learner, and no teacher line is shown.
- **R-2:** a Uji Cepat carries no «dibuka».

The harness reads the words and Second Eye's hooks (`data-menunggu`, `data-n`) together. I'll judge AR-D's captures against §1–§6 of these words when the walk goes green.
