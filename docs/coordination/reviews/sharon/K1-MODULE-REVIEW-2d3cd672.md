# K1 module, affirmative-evidence form (ar79/k1-stage head 2d3cd672; the message named 379b0151, two commits back differ only in the manifest line)

Delta from my MET at 18c4735a: tahap-belajar.ts, k1-tahap.test.ts, manifest. Ran on synthetic names.

**Read narrowed: MET.** Four reads only (own open memberships, the placements' nodes, a Kelas's parent, the institution's name by the id from the learner's own nodes); no other Tingkat of the school, no period test left.

**Daisy's cases: MET.** SD Sintetis + Kelas 5, SDN 1 Merdeka + Kelas 3, MI Nurul Huda + Kelas 2 read SD; Sekolah Cendekia + Kelas 5, SMP Sintetis Rajawali + Kelas 2, SD-SMP Satu Atap, SD Sintetis + Kelas 7, mixed placements, «sd negeri», «Sd Negeri», «Admi Sekolah», «SD smp satu», a Tingkat «Kelas 5 SMP» all read null; Sekolah Cendekia + «Kelas 4 SD» reads SD.

**C4 (reproduced). The institution's name is not checked for ASCII.** The affirmative word is found, and the contrary word is hidden by a look-alike: «SD-ЅMP Satu Atap» (Cyrillic S), «SD СMA Negeri» (Cyrillic S) and «SD ＳMP» (full-width S) all read SD. A non-breaking space happens to refuse (it joins the tokens). This is the condition I set at 01:09Z (ASCII only for the institution's name and every Tingkat name read, over-length too); the placements' names are already protected by the parser, the institution's is not. Fix: `tahapBelajar` returns null for an institution name with any non-ASCII character, and the evidence function applies the same check to the placement names. Plants: the three names above give null; «SD Sintetis» stays SD.

Gate on the new sha: to be quoted from its last line. Verdict: module **not yet MET; one condition (C4)**.
