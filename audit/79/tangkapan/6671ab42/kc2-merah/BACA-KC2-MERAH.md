# AR-KC2 check, red first on main 6671ab42 (ID, 1280; not an acceptance run)

ar-kc2.mjs; world ard2-kisi + kc1 + kc2 + kc3 (kc3.koreksi_menunggu PENDING, proposed by kc3.admin2). FAILED, 2 MERAH, for the product's reason:
- KC2-w14.kaprodi-sampai and KC2-w18.kaprodi-sampai: both heads are admitted by the product's own rule (koreksi_penegas = true, PRE-KC2-kepala),
  yet /studio/tinjau/kunci/<id> sends them to the role chooser «/», with no confirm control (form[data-kunci-tegaskan]).
Green and must stay: KC2-kontrol-admin (w14.admin reaches the page, the control is there); KC2-guru-tidak (w18.guru) and KC2-murid-tidak (kc3.n1)
find no confirm control. Plant «sampai» turns both must-nots red (tanam-sampai/). «Can confirm» = the control on the page; pressing is not walked.
