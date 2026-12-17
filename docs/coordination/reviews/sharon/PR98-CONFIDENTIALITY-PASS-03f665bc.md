# PR #98 (the design text): confidentiality PASS @ 03f665bc5, with two wording corrections; D1 spec section 7a read

Given 07:58Z 17 Dec 2026. Head 03f665bc561bfcd32cdb2a2dcb42e0f0fecb8110, base main f66752ac (no base move). Supersedes the PASS at 691d0e494 (lapsed with the head move). Read: only the diff 691d0e494..03f665bc5: 9 docs files, 32 insertions, 9 deletions; no product, workflow, supabase or guidance path; no image.

## Confidentiality: PASS
Identifier scan (session, cse, trig, env, ccpool, agent prefixes), emails, URLs, credentials, AI identifiers: none in the added lines. The README names the three-case record by branch and sha, not copied text. Nothing restricted.

## The README's two privacy rulings match what Bob and I ruled
«On a leader's class view, the Dekan's included, no class count is shown in 4.1; a subgroup figure (Kenaikan, Soal wajib, Capaian) is the phrase alone and only the school's own total keeps its count; the nobody line only at whole-school level and in the educator's own class report»: this is F4 (Bob, 07:49Z, with 1edea684 item 2 taking precedence) and F3 (Bob, 07:44Z). Matches. The build notes for S2b match mine (no cut at eight rows or «dan N tujuan lain» counting objectives; no learner count on a withheld row; one response for another school's, out-of-scope and nonexistent class ids).

## Two corrections requested (wording, not confidentiality; a one-line re-read each)
- **W98-1:** block 03's new section carries Daisy's FIRST neutral line, «…hasil perorangan tidak dapat dibaca darinya» / «…no individual's result can be worked out from it», and its «Read aloud» sentence. I asked her to reword it («individual» is untrue for the class cause and points at one person for the moved cause): «Angka ini tidak ditampilkan agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» / «This figure is not shown so that the result of a smaller part cannot be worked out from it.» Replace both occurrences once her reworded key arrives (lane-daisy §I).
- **W98-2:** the README says the three cases are recorded at 4e52f3e55, a head I have not passed (it carries the same «perorangan» line). My PASS of the three cases is at bb0bcacff; name the sha that carries the PASS and the reworded line.

Not a merge approval; Bob merges after a fresh check; lapses on any head or base move. Merge after W98-1 and W98-2 (I re-read only that diff).

## D1 spec, section 7a (head 7d896e349; the owner's five conditions as acceptance criteria)
Acceptable. Three precisions to write in, small:
1. **Condition 2 (annotations): the scan is case-sensitive and keyed to the markers, not to the bare word.** «Baru» is ordinary product copy («Baru 1 dari 1 murid mengerjakan…»); scan for the annotation component or class marker and the upper-case «CATATAN» / «BARU» badge strings, plus «Dijawab …» notes, mock names of the review pages, reader-pair labels and any import from docs/design, in src AND in the built output; one plant each.
2. **Condition 3 (journeys unchanged):** where a ruling removes text a journey asserts (for example a class count on a leader's page), the journey change is itself named and reviewed, not silently relaxed.
3. **Condition 4:** add the Check P render test per cause (the moved and class reasons byte-identical) and that the reason line is drawn only for a reader who is an audience of the figure.
