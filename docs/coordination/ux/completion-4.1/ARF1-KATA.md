# F1: words for the shared form-error line (Daisy, 7 Dec 2026)

**For:** Second Eye (build), Bob copied. **Status:** words complete, 4 keys. Pattern: the sibling forms' own lines, e.g. `studio.soal.v.pertanyaan_kosong` «Pertanyaan masih kosong.», so the same sentence shape and register («Anda» for adults).

| Key | ID | EN |
|---|---|---|
| `form.galat.kosong` | {medan} masih kosong. | {field} is still empty. |
| `form.galat.rentang` | {medan} harus antara {min} dan {maks}. | {field} must be between {min} and {max}. |
| `form.galat.ringkasan.satu` | 1 isian perlu diperbaiki. Yang sudah Anda isi tetap ada. | 1 field needs attention. What you entered is still there. |
| `form.galat.ringkasan.banyak` | {n} isian perlu diperbaiki. Yang sudah Anda isi tetap ada. | {n} fields need attention. What you entered is still there. |

**Rules for the build:** (1) `{medan}` is the field's own visible label, taken from the lookup, never a code or an id. (2) The line sits next to its field and is announced (role alert or live region, the siblings' mechanism); the summary is announced once on submit. (3) A refusal never clears what was typed (L-125), and the summary says so. (4) One line per problem: empty and out of range are the only two shapes in F1; a third shape (format, length) is a new key from me, not an improvised sentence. (5) No exclamation marks, no «Gagal», no «Error».
**Check:** `alat/arf1-harapan.json`, BELUM 4 on main. kata-terlarang v3.3: no rule in scope for these keys.
**Walk (Z-UX):** one form: each field empty and out of range gives its line, announced, and it survives a scroll; what was typed is still there. ID and EN at 1280, 390, 320.
