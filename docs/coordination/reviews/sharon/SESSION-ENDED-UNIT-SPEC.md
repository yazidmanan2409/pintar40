# Unit spec: the assessment page says when its session has ended

Sharon, 22 December. Read on `main` @ `b6a7f2a90`. Own unit, after the pre-run check, before S4. Size S.

**Owner, 22 December (relayed by Bob):** «Approved, fix before closure and accept the remaining limitation». **No migration, no grant, no proxy change, nothing in scoring, late-sync or recovery.** Words are Daisy's.

**The owner's conditions, 22 December, verbatim (relayed by Bob); they bind:** «Approved as a separate, bounded fix before 4.1 closes. The remaining limitation is accepted for 4.1, provided PINTAR communicates it truthfully and never silently represents unsent answers as successfully saved. Test actual session termination, genuine internet disruption, same-device recovery, expiry and continuation on another device. Verify the database records against what the learner sees. No changes to scoring, assessment duration, certification rules or database architecture.» «No wider scope expansion.»

**Accepted limit, a stated limit of I-R1:** held answers are lost if the sitting ends before the learner is back, or if the learner goes on from another device.

## 1. How it knows

- One small `GET` under `/api/`, not public. Without a session the proxy already answers 401; the route itself also answers 401, else 204. No body, `no-store`.
- A pure classifier in `src/lib`: **only a 401 means ended.** A thrown request, 204, 403, 423, 500, 503 do not.
- Asked **only after a server call from the player has failed** (choosing or «Simpan jawaban ini», a resend, the 45-second check, «Kumpulkan»/«Selesaikan», pause, help), and once when the time runs out with answers still held. Never on a timer.
- **The heartbeat (by reading; walk it first).** On a shared computer or a card, `PenjagaSesi.tsx:88-89` reloads the page when its heartbeat gets 401, and a press can set one off. The page would leave before saying anything. With the player open, that 401 must lead to the panel instead. Everywhere else the reload stays.

## 2. What the page then does

- **Terminal for the page:** nothing more is taken, sent, resent, checked or probed, even if someone signs in in another tab. Keys A to E and the arrows do nothing.
- The panel takes the place of the player. **No question, and nothing that names the person, stays visible** (the reload it replaces cleared the screen). Not an error colour; `role="status"`; focus moves to it.
- It says: the session has ended (`masuk.sesi_berakhir` can be reused); **{n}** answers have not reached PINTAR, {n} being the number of *questions* with a held entry, omitted when 0; **{m}** choices made but not saved are not recorded, omitted when 0 (`belumDisimpan` less those held; after «Kumpulkan» they are already held).
- One action, «Masuk lagi», a full load of `/masuk?sesi=berakhir` with **no `lanjut`** (the L3 rule, D-132(e)).
- The held entries stay on the device. The time-up line «sedang dikirim» is not shown.
- A really lost network: today's behaviour. `sync.offline`, both registers, gains «on this device».

## 3. Conditions

(a) one wording and behaviour for every cause; no cause reaches the browser. (b) the route answers only for the caller's own session. (c) only a positive 401 ends the page. (d) no promise that signing in will succeed or that answers will be sent; no «guru», since a participant reads it too. (e) held answers are not deleted.

## 4. Every state and audience

| Case | Result |
|---|---|
| Pemetaan Awal (a choice is sent at once, so {m} is 0), Uji Penguasaan, Uji Cepat, Latihan | the same panel |
| SD (`kamu`), other learners, professional-learning participant; ID and EN | SD forms for every new key; no «murid» or «guru» |
| Own device, shared computer, class card | the panel on all three |
| Session ended (sign out everywhere, suspension, credential replaced, «Keluar» in another tab) | panel |
| Network cut; server fault | today's lines; no panel |
| Locked (423), maintenance (503) | unchanged; **LATER** (they read as «offline», which is the wrong cause) |
| Sitting ended by a teacher or the deadline, held, continued elsewhere | ~~existing notices, unchanged~~ existing notices; once it is over, §5a adds its line where entries are held |

## ~~5. Done when (red first)~~ (replaced by §6, same day)

1. ~~Unit: the classifier, every status above; a plant that treats a thrown request as ended goes red.~~
2. ~~Route: 401 without a session, 204 with one.~~
3. ~~Journeys, session ended from elsewhere mid Uji Penguasaan, then «Simpan jawaban ini»: panel, right {n}, no question, no «Sedang luring»; a letter key adds nothing; entries still on the device. Red on `main`.~~
4. ~~The same on a class card: the panel, not a reload to the sign-in page. Red on `main`.~~
5. ~~Journeys, network cut: the offline line, no panel; restored, the answers arrive.~~
6. ~~Time runs out with the session ended: no «sedang dikirim».~~
7. ~~Z-UX walks: own device, class card, SD, ID and EN, at phone width.~~

## 5a. After the sitting is over («never silently»)

Where the panel cannot reach: the sitting expired while the learner was signed out, or was handed in from another device, and this browser still holds entries.

- One client component in `src/app/belajar/layout.tsx`, so it covers the home, the result page and the screen with nothing to continue. No player needs to be mounted.
- It looks for outbox keys. Only if there are any, it asks the existing `keadaanSesi` (`pengerjaan_saya`: the caller's own sitting only). Status `SUBMITTED`, `EXPIRED`, `FINALIZED` or `TERMINATED`: one line naming the number of questions. Still open, or not the caller's: nothing. No new read, no migration, no grant.
- **Meaning of the line:** PINTAR never confirmed receiving {n} answers from this device. Not «not received»: an acknowledgement can be lost after the server has stored the answer.
- The same line counts an entry the server refuses because the sitting is over (`PR002`, which today drops it). Such an entry is not removed unsaid.
- ~~The line stays while the entries do; no dismiss button in this unit.~~ **When it goes away:** when the learner presses «Mengerti» (the word is Daisy's). That hides the line for that sitting in that browser and **deletes no entry**. Until then it shows on every visit.
- Another person on the same browser sees nothing: `pengerjaan_saya` refuses a sitting that is not the caller's, and only an accepted call draws the line. The entries already stay in the browser today; the unit adds no name to them.
- **Where it stands:** every page under `/belajar` with no player: home, result, the assessment's start and nothing-to-continue screens.

## 6. Done when (red first)

Every journey compares what the screen says with `public.responses`.

1. **Session termination**, mid Uji Penguasaan, then «Simpan jawaban ini»: panel, right {n}, no question, no «Sedang luring», a letter key adds nothing; no row for the held questions; entries still on the device. Again on a class card: the panel, not a reload to sign-in. Red on `main`.
2. **Real internet disruption:** the offline line, «on this device», no panel; no rows while cut; restored, the rows arrive and «Tersimpan» follows them.
3. **Same-device recovery:** sign in, permit, open: the held answers are rows, and the screen's count of answered questions equals them.
4. **Expiry while signed out**, back on the same browser: the §5a line with {n}; rows for the earlier answers only. Red on `main`.
5. **Continued and handed in on another device**, first browser opened again: the result page with the §5a line; rows are the other device's. Red on `main`.
6. Time runs out on the open page with the session ended: panel, no «sedang dikirim».
7. Another learner signs in on that browser: no line.
8. Unit: the classifier, every status in §1; a plant that treats a thrown request as ended goes red. Route: 401 without a session, 204 with one.
9. Z-UX walks: own device, class card, SD, ID and EN, at phone width.

**Limit, to be stated:** the teacher is told nothing; the server never learns of answers that stayed on a device.

## 7. State list and two rulings (22 December, on the Chief Architect's note)

The state list is Z-UX's per-answer table: `claude/audit-79-world` @ `311f9ccea`, `audit/79/tangkapan/0e62d00b/c4g-per-jawaban/README.md`. Saved before: kept, nothing said. Taken after: the panel's {n}, then §5a. Chosen only: the panel's {m}.

- **Home after time-up.** ~~The §5a line shows with «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.»; that sentence stays.~~ See §8.
- **Chosen, not taken.** The {m} line, only when {m} > 0, rather than a standing sentence about «Simpan jawaban ini»: Pemetaan Awal has no such button, and a count says what was actually lost. Daisy may name the button in the line.

The button, the question list and the teacher's screens stay as they are.

## 8. Daisy's words (`87e3d3e90`, `SESI-BERAKHIR-KATA.md`) and three rulings, 22 December

Her words are the words of record for this unit.

- **The permission line** (`pengerjaan.berakhir.izin`): **placed** on the panel, Uji Penguasaan only (mode `POST_TEST`). It is true for every cause of the ending and names nobody.
- **«Beri tahu yang memberikan asesmen ini.»** after the §5a line: **placed.** It promises nothing, and no screen of PINTAR's tells the teacher.
- **The home line**, ~~PENDING THE OWNER'S WORD~~ approved (§9): **cut** `siklus.di.penguasaan_dikumpulkan_arti` to its first sentence, both registers. «Anda tidak perlu melakukan apa pun» contradicts the line above. Words only; `selftest/arc-c3.test.ts:203` holds the old sentence and is restated.
- **The closing button** (`e7e8f6a2f`): «Mengerti» / «Got it», the existing `tur.tip.mengerti`. No new key.

- **Restating the home sentence's test** (Chief Architect): old and new assertion quoted, one red plant.
- ~~**The time-up line while offline, PENDING THE OWNER'S WORD.** `pengerjaan.waktu_habis_kirim` («Jawaban Anda sedang dikirim») is untrue with no network, at the moment answers may be lost; the owner's condition covers disruption and expiry. I withdraw «LATER»: **in this unit** if the owner agrees. Time up and offline: a line saying the answers that have not reached PINTAR are kept on this device, the offline note not drawn beside it, no word on whether they will count. Online is unchanged. Journey: offline at time-up never reads «sedang dikirim»; red on `main`. Words: Daisy.~~ Approved and widened in §9.
- **«Beri tahu …» and a Latihan started alone:** it stays everywhere. By reading `main`, every sitting in this player opens from an assignment somebody gave (assignments are written only by the assigning and Uji Cepat functions); there is no learner-started Latihan.

## 9. The owner's word, 07:56Z: three states

**Verbatim (relayed by Bob); it binds:** «Approved. Correct both sentences as part of the ended-session fix. PINTAR must distinguish between answers received by the server, answers stored locally awaiting transmission, and answers that can no longer be submitted. Wording must reflect the actual state, particularly when an assessment expires. No changes to scoring, time limits or assessment rules.»

| State | How the page knows | What says it |
|---|---|---|
| **Received** | The server acknowledged it; the entry is removed | «Tersimpan», «Sudah dijawab» (unchanged) |
| **Held** (awaiting transmission) | An entry is in the outbox and the sitting is not known to be over | Network lost: `sync.offline`. Session ended: the panel's {n}. Being sent or stuck while online: `sync.pending`. Continued elsewhere: the existing panel. After sign-in, before the sitting is opened again: no line |
| **Too late** (can no longer be submitted) | `keadaanSesi`: ~~`SUBMITTED`,~~ `FINALIZED` or `TERMINATED`; or `SUBMITTED` or `EXPIRED` with `di_sesi_ini` false (that session cannot write, and such a sitting is not recovered). Or the server refuses the entry as over (`PR002`) | The §5a line, **saying both:** these answers can no longer be sent, and PINTAR never confirmed receiving them. On a §5a page, or in the player when the refusal arrives there |
| **Cannot be known** | Time up with no network; or `SUBMITTED` or `EXPIRED`, not yet scored, with this session still the writer (the late window may be open, and the page is not told its length) | The words say it is not yet known, and claim neither. §5a shows only «never confirmed» |

**Rulings on the other lines** (words only, both registers; Daisy):
- `pengerjaan.waktu_habis_kirim`: **misstates** whenever nothing is in flight, online too (a refused send is not retried). One sentence for every case: time is up, some answers have not reached PINTAR, it is not yet known whether they can still be sent; keep the page open. ~~`sync.offline` is **not drawn beside it** (it promises a send): one condition in the player.~~ Withdrawn, §12.
- `sync.belum_terkirim`: **misstates.** When the hand-in request itself fails, every answer has already been received and none is on the device, yet it says they are kept there. New meaning, true in every case: the hand-in is not confirmed; try again once connected. It claims nothing about where answers are.
- `sync.pending` («Mengirim …»): **misstates** after a refused send, when nothing is retrying. New meaning: some answers have not reached PINTAR yet.

**Tests added:** offline at time-up reads ~~neither~~ no «sedang dikirim» ~~nor «dikirim saat tersambung»~~; a hand-in whose request fails after every answer was received claims nothing about the device; a too-late line after a hand-in elsewhere says both things. Red on `main`. No scoring, time-limit or rule change.

## 10. Daisy `e783ca074`, ruled

A sitting that is handed in or expired but not yet scored still takes a late answer from the session that writes it (`record_answer`, `enforce_response_write`; Daisy's reading, checked). §9's table is corrected above.

- **Agreed:** the time-up line (one for online and offline: it says neither sent nor saved, so it is true in both, and while answers are in flight); `sync.offline`; `sync.pending`; the «belum pasti tersimpan» and «tidak bisa dikirim lagi» lines, the second drawn exactly for §9's «too late»; «Beri tahu …».
- **One change:** `sync.belum_terkirim` must say that the hand-in is not confirmed. As drafted it speaks of answers on the device when there may be none, and not of the hand-in.

## 11. Daisy `9b2a82c9c` and the card walk

- Words of record are now `9b2a82c9c` (`alat/sesi-harapan.json`, `sesi-sd-harapan.json`): §10's change is in, «belum pasti tersimpan» replaces «belum sampai» throughout, and «too late» is `pengerjaan.berakhir.terlambat`, saying both things. Agreed.
- Z-UX `f7f5f1e78` (class card and shared computer): the heartbeat reloads to sign-in and says nothing; the held answer stays and arrives after sign-in. §1's heartbeat line is now walked, not read.

## 12. The time-up sentence of record

The owner-approved sentence, as relayed by the Chief Architect: «Waktu sudah habis. PINTAR belum memastikan menerima semua jawaban Anda. Biarkan halaman ini terbuka.» ~~The longer text in `9b2a82c9c`~~ was written afterwards and the owner has not seen it. It meets §9: it claims neither sent nor lost. The primary-school row takes «jawabanmu».

**The offline note at time-up (Daisy's point, `40b13bd72`).** The approved sentence does not say the answers are on the device. The new `sync.offline` does, and says PINTAR *tries* to send them, so it promises nothing. **It stays drawn beside the time-up line** when there is no network: no condition to build. The withdrawal above is this.
