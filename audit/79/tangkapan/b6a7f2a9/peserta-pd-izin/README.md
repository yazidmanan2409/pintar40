# A professional-learning participant who signs in again cannot be allowed to continue

Walked on main `b6a7f2a90`, 22 Dec, synthetic world (fixtures `s3b-pd`, `keluar-pd`), Indonesian, 1280. Script: `audit/perjalanan/pdizin.mjs`.

1. The participant starts the Uji Penguasaan and saves one answer.
2. The browser's session is gone; the participant signs in again and opens the sitting. The screen says it needs the teacher's permission, that the request is shown in the teacher's class list, and to choose «Coba lagi» after the teacher allows it.
3. The database records the request (`lanjut_diminta_pada` set). No permission exists.
4. The teacher of that class: nothing waiting on `/mengajar` or the class page; on `/siapa` the row reads «Sudah mulai, belum mengumpulkan», with no «Atur» and no mark that the participant asks to continue.
5. The platform admin: `/siapa` refuses the account.
6. «Coba lagi» draws the same refusal.

From code (not walked): `izinkan_lanjut` asks `boleh_atas_sesi`, which for a professional-learning sitting requires the platform admin; the only screen that calls it is `/siapa`, which draws no control for a professional-learning class. The same scripted permit as the teacher is refused (`SITTING_NOT_CONTROLLER`).
