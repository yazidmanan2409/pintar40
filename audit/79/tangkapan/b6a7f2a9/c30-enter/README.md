# Enter on the form that cancels a planned maintenance window

Main `b6a7f2a90`, 22 Dec, local synthetic stack only. Script `audit/perjalanan/c30-enter.mjs`. A PLANNED window three hours ahead; the person opens it by «Batalkan» (to cancel it), types a reason, presses ENTER. Focus is on the reason field when the form opens; the form's buttons are «Mulai sekarang» then «Batalkan».

| Who | Window | Result |
|---|---|---|
| School admin, ID and EN | that school | **Maintenance starts**: the window's start moves from +3 h to now; «Selesai. Pemeliharaan dimulai.» / «Done. Maintenance started.» |
| Platform admin, ID and EN | that school | The same |
| Platform admin, ID | the whole platform | The same |

**The learner with a sitting under way:** the open page saves the next answer as before. After a reload, a banner says maintenance is running and the sitting under way can still be finished (school window: `murid-3-muat-ulang`); they go on. Platform window: the same learner still saves; a learner who is not sitting lands on «PINTAR sedang dalam pemeliharaan» (`platform-murid-lain`). Not walked: handing in during the window; a learner trying to start during a school window.
