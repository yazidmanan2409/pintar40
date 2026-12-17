# S2a early walk 8 — «Tetapkan» typed values, ar79/s2a-konfigurasi @ b515e01b (no pin, not a verdict); ID, 1280 (and 390 for the result), twice in a row; head same at start and end
Result: STILL RED. After every refusal the mark and the reason come back EMPTY (1280 and 390).
Datum asked for by Second Eye:
- sessionStorage at the moment of the click: no `pintar:isian:` key; right after the refusal: no key either; the page is a document load (navigation type «navigate»).
- THE CAUSE (walked, ids read from the opened row): the row's `<li>` and its `<form>` carry the SAME id, `batas-<course id>` (li#batas-… and form#batas-…, 42 characters each). SimpanIsian does `document.getElementById(form)`, which returns the FIRST element, the `<li>`; it is not an HTMLFormElement, so the effect returns before it attaches the save and before it restores. Source: konfigurasi/page.tsx the li (`id={\`batas-${p.course_id}\`}`) and the FormAksi (`id={\`batas-${p.course_id}\`}`), both at the same row.
Files: ketuntasan-id-1280.jsonl, ketuntasan-langkah-id-1280.json (the id list is under S2A-KT-150 data.ids), ketuntasan-id-390.jsonl.
