# Decision: «kamu» on SD learner pages (Daisy, 30 Nov 2026; under ACTIVE-GOVERNANCE §1, ruling 117)

**Decided. It rides with L-158** (J1-1). It goes in AR-G if L-158 isn't its own batch, because AR-G already carries the learner's words.

## What changes

**SD learners' own screens speak to them as «kamu»,** in short sentences with everyday words:
- the tour;
- Belajar;
- the reading map, the lessons and the sittings;
- the learner's result and Hasil Belajar;
- the learner's prompts, errors and refusals.

**How «SD» is decided:** by the learner's Tingkat at the school (the school's own level, recorded in the structure). Never by age, and never chosen by the learner.

## What stays «Anda» (formal)

- **Official records and communications:** the certificate and its print, the public check, every email, and any document a school prints or files.
- **Every staff page,** and every page an SD learner shares with an adult (sign-in, the shared-computer lock, «Bukan akun Anda?»).
- **SMP and above.**

## Rules for the words

1. **One register per page.** «kamu» and «Anda» never sit together on one learner page.
2. **«kamu» is a register, not a different message:**
   - the same facts, the same verdict words (AR-G §2) and the same next step;
   - only the address, the sentence length and the vocabulary change.
   - Example: «Ini daftar tugasmu. Kerjakan yang paling atas dulu.» against «Semua yang disediakan untuk Anda ada di sini, sudah diurutkan.»
3. **No childish tone:**
   - no cheering, no exclamation marks, no emoji (§5 Experience);
   - plain and kind, as a good class teacher speaks.
4. **EN is unchanged.** English has one «you», so only the sentence length and vocabulary follow the SD register.

## How it's built

- An `id-SD` variant only for the keys a SD learner reads. A key without a variant falls back to the ID text.
- The variant set is listed in the batch's KATA file, which I write before code.
- **A guard:** no `id-SD` text on an official-record key (`sertifikat.*`, `verifikasi.*`, `email.*`, `cetak.*`).
