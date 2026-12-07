# AR-C row 5 captures (code 5d66ba3c), for Daisy

The audit builder's J2/J3 world (claude/audit-79-world, audit/dunia/13-j2-j3.sql), loaded locally with its own loader (muat.sh); nothing of the world is committed on ar79/ar-c. «bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)». ID, 1280/390/320. Each folder: 01 the chapter page, 02 /peta, 03 the result page; langkah.json records, per page, whether each block is drawn, «Sudah kuat» on the page, the data-baca-kode rows and the eyebrow.

| Folder | State | What the pages show |
|---|---|---|
| sinta-belum-* | Sinta, certifying, «Belum lulus.» by the gate; her Pemetaan Awal all right (every card KUAT) | the Uji Penguasaan block «Saran dari Uji Penguasaan, Kesempatan ke-1», Baca lagi CDK8-2, on all three pages; the Pemetaan Awal block not drawn (all KUAT beside a certifying result); the step card has no «Mulailah dari kartu paling atas» (ARC-C507). **Daisy's all-KUAT view.** |
| sinta-ulang-* | the same + fixture w7a: a retake approved, begun and open | the same block, still «Kesempatan ke-1» (the shown sitting, never the open attempt's); step card «Uji Penguasaan sedang berjalan» |
| hana-lulus-* | Hana after j2.mjs to L6, «Lulus.»; her Pemetaan Awal all right | no section to read again and no Pemetaan Awal card shown, so «Peta bacaan Anda» is not drawn |
| dimas-campur-* | the world + fixture j3-pemetaan-campur (claude/audit-79-world 813b2fe2): Dimas, Pemetaan Awal 1 of 3 (CDK8-1 right; CDK8-2, CDK8-3 wrong), Uji Penguasaan 6 of 6, certifying «Lulus.» | chapter page and /peta: «Saran dari Pemetaan Awal» with the two cards that are not KUAT (both «Perlu dibaca»), the KUAT card dropped beside the certifying result, no «Sudah kuat»; no Uji Penguasaan block (nothing to read again at 6 of 6); the step card keeps «Mulailah dari kartu paling atas» because the block draws cards (ARC-C507). Result page: «Lulus.», no recommendation block. Both cards carry the same reason line: that is the fixture's misconception text, not the page. **Daisy's mixed view.** |

~~**Not yet captured:** a Pemetaan Awal with cards that are not KUAT beside a certifying result. The world has no such learner; asked of the audit builder (20:49Z), not invented.~~ Captured as dimas-campur (the audit builder's fixture, 813b2fe2), on code 3b8d047e (row 5's code unchanged since 5d66ba3c).

The harness: row5-layar.mjs (this folder), run from audit/perjalanan with the world's lib.mjs.
