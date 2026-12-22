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
- **The home line, PENDING THE OWNER'S WORD** (with the owner since 07:46Z, against «No wider scope expansion»): **cut** `siklus.di.penguasaan_dikumpulkan_arti` to its first sentence, both registers. «Anda tidak perlu melakukan apa pun» contradicts the line above. Words only; `selftest/arc-c3.test.ts:203` holds the old sentence and is restated.
- **The closing button** (`e7e8f6a2f`): «Mengerti» / «Got it», the existing `tur.tip.mengerti`. No new key.

- **Restating the home sentence's test** (Chief Architect): old and new assertion quoted, one red plant.
- **The time-up line while offline, PENDING THE OWNER'S WORD.** `pengerjaan.waktu_habis_kirim` («Jawaban Anda sedang dikirim») is untrue with no network, at the moment answers may be lost; the owner's condition covers disruption and expiry. I withdraw «LATER»: **in this unit** if the owner agrees. Time up and offline: a line saying the answers that have not reached PINTAR are kept on this device, the offline note not drawn beside it, no word on whether they will count. Online is unchanged. Journey: offline at time-up never reads «sedang dikirim»; red on `main`. Words: Daisy.
- **«Beri tahu …» and a Latihan started alone:** it stays everywhere. By reading `main`, every sitting in this player opens from an assignment somebody gave (assignments are written only by the assigning and Uji Cepat functions); there is no learner-started Latihan.
