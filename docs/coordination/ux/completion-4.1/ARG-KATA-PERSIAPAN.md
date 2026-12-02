# AR-G preparation: kata-terlarang's AR-G hits today, with their replacements (Daisy, 2 Dec 2026)

**Status:** preparation, not yet the AR-G word record. Read against `ar79/ar-c` `0be7d015` `hle.ts`. Each rule and its reason is in `kata-terlarang.json`. Each replacement follows the rule's `ganti` and the glossary (H-KOSAKATA). The full ARG-KATA (with the «kamu» variant) follows when AR-G starts.

| Rule | Key | Today | Replacement |
|---|---|---|---|
| `kartu-pintar-huruf-kecil` | `lupa.pin.lede` | «… yang ada di kartu PINTAR Anda …» | «… yang ada di Kartu PINTAR Anda …» |
| | `idpage.lede` | «… dari sebuah kartu PINTAR.» | «… dari sebuah Kartu PINTAR.» |
| `peserta-di-halaman-pimpinan` | `metrik.peserta.label`, `metrik.peserta_institusi.label`, `laporan.komposisi.tertahan_judul` | «Peserta» | «Murid» (EN «Students») |
| `percobaan-untuk-kesempatan` | `studio.definisi.unit.percobaan` | «percobaan paling banyak» | «kesempatan paling banyak» |
| | `studio.definisi.f.percobaan` | «Batas percobaan» | «Batas kesempatan» |
| `learner-en` (EN only) | `pengerjaan.galat.sitting_not_allowed`, `…sitting_learner_suspended`, `…attempt_sitting_open`, `…attempt_not_needed`, `…attempt_request_open`, `atur.izinkan.tidak_ada`, `studio.soal.galat.release_state_not_visible`, `studio.catatan.petunjuk`, `masuk.dibuka_kembali_baru`, `galat.ai_data_pribadi`, `studio.ai.teks_petunjuk` | «learner(s)» | «student(s)», wording otherwise unchanged. «Learners never see this note» becomes «Students never see this note» |
| | `mengajar.murid1.tujuan_arti_dihitung` | «this learner's» | **corrected now, in AR-C** (ARC-KATA, 2 Dec 06:40Z) |
| `surel` | `orang.email.ok.aktif` | «… PINTAR mengirim surel keamanan …» | «… PINTAR mengirim email keamanan …» |
| `academic-year` (EN only) | `config.pindah.arti`, `config.pindah.tanpa_tujuan`, `config.label.period_from`, `config.label.period_to`, `config.struktur.galat.tahun_di_luar`, `galat.rollover_input_incomplete`, `galat.move_other_year`, `galat.rollover_done`, `mengajar.sedia.kode.assign_class_invalid` | «academic year» | «school year»; «the academic-year rollover» becomes «the school-year rollover» |
| `demonstrasi` | `mengajar.instrumen.PUBLIC_DEMO` | «Demonstrasi» | «Peragaan publik» (EN «Public Demonstration») |

**Still to write for AR-G:**
- the `id-SD` «kamu» variant set (KEPUTUSAN-KAMU-SD);
- the carried notes (Pindah, «2026/27»);
- R-3 (/pimpinan empty sections);
- L-97 and L-98 marks;
- L-138.
