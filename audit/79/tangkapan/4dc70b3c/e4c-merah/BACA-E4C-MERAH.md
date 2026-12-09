# E4c walk (button #7, certificate review), red first on main 4dc70b3c (ID, 1280; not an acceptance run)

ar-e4c.mjs: the base world (W14), certificates issued through the product (terbitkan.mjs), then the key correction by the two-person path (ajukan by w14.admin, tegaskan by w14.kaprodi).
PRE green: the database's own rule (sertifikat_hasil_lulus) says Ratih's result still passes and Citra's does not; both have an open review on /konfigurasi/sertifikat.
RED, 2, for the product's reason: E4C-1-garis (Citra's row carries no line) and E4C-1-konfirmasi («Konfirmasi berlaku» is ENABLED, no aria-describedby), though her result no longer passes.
GREEN, must stay: E4C-1-cabut («Cabut» present and enabled), E4C-2-sepi (Ratih's row: no line, confirm enabled), E4C-2-konfirmasi (pressing confirm on Ratih's row decides it CONFIRMED), no sideways scroll.
Plant «tambah» (the line written and the button disabled on Ratih's row): E4C-2-sepi turns red. Plant «hapus» (line removed, button enabled on Citra's row) acts only where the line exists: run on the frozen sha.
Limits: the correction is made by the product's own calls as SQL (J7 walks it through the screens); «Cabut» is read, not pressed (J7 L4 does); the reader is the school admin.
