# Unit spec: the assessment page says when its session has ended

Sharon, 22 December. Read on `main` @ `b6a7f2a90`. Own unit, after the pre-run check, before S4. Size S.

**Owner, 22 December (relayed by Bob):** «Approved, fix before closure and accept the remaining limitation». **No migration, no grant, no proxy change, nothing in scoring, late-sync or recovery.** Words are Daisy's.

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
| Sitting ended by a teacher or the deadline, held, continued elsewhere | existing notices, unchanged |

## 5. Done when (red first)

1. Unit: the classifier, every status above; a plant that treats a thrown request as ended goes red.
2. Route: 401 without a session, 204 with one.
3. Journeys, session ended from elsewhere mid Uji Penguasaan, then «Simpan jawaban ini»: panel, right {n}, no question, no «Sedang luring»; a letter key adds nothing; entries still on the device. Red on `main`.
4. The same on a class card: the panel, not a reload to the sign-in page. Red on `main`.
5. Journeys, network cut: the offline line, no panel; restored, the answers arrive.
6. Time runs out with the session ended: no «sedang dikirim».
7. Z-UX walks: own device, class card, SD, ID and EN, at phone width.
