# E4b3 walk (button #8, Uji Cepat), red first on main 4dc70b3c (ID, 1280; not an acceptance run)

ar-e4b3.mjs, base world, reader Ayu (w10.guru). RED, 2, for the product's reason:
- E4B3-1-kosong: class 8C has no chapter: the page says «Belum ada bab yang disediakan untuk kelas ini…» but NOT the way on («Bab muncul di sini setelah Anda menyediakannya… di «Siapkan».»).
- E4B3-2-gagal: with the questions read failing, class 8A says «Bab ini belum punya soal yang bisa dipakai untuk Uji Cepat.» (false: the chapter has 12) and not «Daftar soal belum bisa dimuat…».
GREEN, must stay: E4B3-3-sehat-ayu (healthy 8A: 12 questions, none of the lines), PRE-E4B3-gagal (the database refuses Ayu while the grant is revoked), PRE-E4B3-pulih and E4B3-4-pulih (the grant restored: 12 questions again), no sideways scroll.
Plant «tambah» (the failure line written on the healthy page): E4B3-3-sehat-ayu turns red. Plant «hapus» acts only where the lines exist: run on the frozen sha.
THE FAULT IS A LOCAL FAULT INJECTION, not a product state: the questions function's execute grant is revoked from the signed-in role for one step and restored in a finally (proacl read back after: authenticated present).
No product state makes a listed chapter's read fail: distributed content is not listed to the school's teachers at all (the chapter list reads modules the school cannot see), so a withdrawn distribution empties the list.

## Bob's four conditions for the fault (06:03Z), now in ar-e4b3.mjs and shown in id-1280-grants-checked/
Case name: «SIMULATED READ FAILURE (local fault injection, not a product state)». Local walk stack only (the script refuses any DB URL but 127.0.0.1:54322/postgres, never staging).
The revoke and the restore sit in one try/finally. PRE-E4B3-hak-sama: proacl read before and after are equal:
{postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres} both times. Same red-first result as before (E4B3-1-kosong, E4B3-2-gagal red; everything else green).
