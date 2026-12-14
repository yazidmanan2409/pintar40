import { t, type HleEvent, type Locale } from "@/lib/hle";
import { tanggal } from "@/lib/tanggal";
import TombolKirim from "@/components/TombolKirim";
import BarisHasil from "@/components/BarisHasil";
import Kosong from "@/components/Kosong";
import { aktifkanKembaliAksi, bukaKembaliAksi, tangguhkanAkunAksi } from "@/app/konfigurasi/keamanan/actions";
import { KATEGORI_TANGGUH, type KodeAkun } from "@/lib/akun-kontrak";
import { isi, tanpaCelah, tanpaCentang } from "@/lib/isi";

export type KeadaanAkun = {
  person_id: string; nama: string | null; pintar_id: string | null; anonim: boolean;
  /** CI-2: the person holds a class card (akun_keadaan), so a reinstatement's fresh credential is the school's new PIN */
  kartu?: boolean;
  tangguh: { kategori: string; sejak: string; catatan: string | null } | null;
};
export type BarisPermintaan = { id: string; person_id: string; nama: string; pintar_id: string; kind: string; status: string; created_at: string; ditutup: boolean; pesan: string | null };

/**
 * §5b and L2–L4 (owner, 9 Nov), the PINTAR Administrator's part of Keamanan akun: one identity found by its PINTAR ID,
 * suspended with a category and a note or reactivated with a reason; and the queue of the people's own requests, where
 * a closed account's request to delete personal data is carried out. A closure at the person's request reads as a
 * closure, never as a suspension.
 */
export default function AkunPlatform({ locale, pid, pidKetik, pidSalah = false, akun, antrean, hasil, apa, kode, ulang }: {
  locale: Locale; pid: string; akun: KeadaanAkun | null; antrean: BarisPermintaan[];
  /** S-11: what was typed, kept in the field when it is not a PINTAR ID, and whether it is not */
  pidKetik?: string; pidSalah?: boolean;
  hasil: string | undefined; apa: string | undefined; kode: KodeAkun | null; ulang?: string;
}) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  // Daisy (TINJAUAN-6faef690 §5.1): «already suspended» says which of the two states the account is in, and since when,
  // because restoring a suspension and reopening a closure are different acts
  const galat = () => {
    if (kode === "ACCOUNT_ALREADY_SUSPENDED" && akun?.tangguh) {
      return isi(s(akun.tangguh.kategori === "CLOSED_AT_REQUEST" ? "akun.tinggal.galat.account_already_closed" : "akun.tinggal.galat.account_already_suspended"), {
        tanggal: tanggal(akun.tangguh.sejak, "baca", locale),
      });
    }
    return tanpaCelah(s(`akun.tinggal.galat.${(kode ?? "ACCOUNT_FAILED").toLowerCase()}` as HleEvent), "tanggal", " sejak ");
  };
  return (
    <section className="pin-sec" id="akun-platform" aria-labelledby="pin-akun-platform">
      <h2 id="pin-akun-platform">{s("keamanan.akun.judul")}</h2>
      <p className="pin-sub">{s("keamanan.akun.arti")}</p>
      {hasil === "ok" && (apa === "aktif" || apa === "buka") && akun && !akun.tangguh ? (
        // CI-2 (ruling 100; Daisy CI2-KATA §1 and §2): the decider learns, before the person's first attempt, that the old
        // credential no longer works and what the fresh one is. A learner's comes from the school's re-issue (Sharon (b))
        <BarisHasil nada="ok">
          <span data-kredensial-baru={akun.kartu ? "murid" : "staf"}>
            {/* Daisy's «✓ » is the result line's own tick (BarisHasil draws it) */}
            {isi(tanpaCentang(s(akun.kartu ? "akun.dibuka.kredensial_murid" : "akun.dibuka.kredensial_staf")), { nama: akun.nama ?? "—" })}
          </span>
          {akun.kartu ? (
            <>{" "}<a className="pin-tautan" href={`/aktivasi?cari_kartu=${encodeURIComponent(akun.nama ?? "")}#pin-akt-ulang`}>
              {isi(s("akun.dibuka.kredensial_murid_tautan"), { nama: akun.nama ?? "—" })}
            </a></>
          ) : null}
        </BarisHasil>
      ) : hasil === "ok" ? <BarisHasil nada="ok">{s(`keamanan.akun.ok.${apa === "aktif" ? "aktif" : apa === "hapus" ? "hapus" : apa === "buka" ? "buka" : "tangguh"}` as HleEvent)}</BarisHasil> : null}
      {hasil === "gagal" ? <BarisHasil nada="gagal">{galat()}</BarisHasil> : null}
      {/* Sharon §16 finding 2: the data is deleted and a photo file is not yet; one press finishes it */}
      {hasil === "gagal" && kode === "ACCOUNT_PHOTO_PENDING" && ulang ? (
        <form action="/api/akun/hapus-data" method="post" data-hapus-foto-ulang={ulang}>
          <input type="hidden" name="permintaan" value={ulang} />
          <TombolKirim className="pin-btn" sibuk={s("tombol.memproses")}>{s("keamanan.permintaan.hapus_foto_ulang")}</TombolKirim>
        </form>
      ) : null}
      <form method="get" action="/konfigurasi/keamanan" className="pin-isian" data-cari-akun="">
        <label htmlFor="akun-pid">{s("keamanan.akun.cari")}</label>
        {/* S-11: 12 characters, so «A14C D7ST» or «A14C-D7ST» pasted whole is read (kanonikPintarId) */}
        <input id="akun-pid" name="pid" className="pin-input" defaultValue={pidKetik ?? pid} maxLength={12} autoComplete="off" spellCheck={false}
          aria-invalid={pidSalah ? "true" : undefined} aria-describedby={pidSalah ? "akun-pid-salah" : undefined} />
        {pidSalah ? <BarisHasil nada="gagal" id="akun-pid-salah">{t("lupa.pin.id_salah", "public", { locale })}</BarisHasil> : null}
        <button type="submit" className="pin-btn">{s("keamanan.akun.cari_tombol")}</button>
      </form>
      {pid && !akun ? <p className="pin-meta">{s("keamanan.akun.tidak_ada")}</p> : null}
      {akun ? (
        <div className="pin-koreksi" data-akun-platform={akun.person_id}>
          <h3>{akun.nama ?? "—"} · <span className="pin-num">{akun.pintar_id}</span></h3>
          {akun.tangguh ? (
            <>
              <p className="pin-meta" data-akun-keadaan={akun.tangguh.kategori}>
                {s(akun.tangguh.kategori === "CLOSED_AT_REQUEST" ? "keamanan.akun.ditutup" : "keamanan.akun.ditangguhkan")}
                {" "}{tanggal(akun.tangguh.sejak, "baca", locale)}
                {akun.tangguh.kategori !== "CLOSED_AT_REQUEST" ? ` · ${s(`keamanan.akun.kategori.${akun.tangguh.kategori.toLowerCase()}` as HleEvent)}` : ""}
              </p>
              {/* owner ruling 2 (9 Nov): a closure is undone only from the person's own request, after identity verification */}
              {akun.tangguh.kategori === "CLOSED_AT_REQUEST" ? <p className="pin-meta">{s("keamanan.akun.tutup_lewat_permintaan")}</p> : (
                <form action={aktifkanKembaliAksi} data-aktifkan-akun="">
                  <input type="hidden" name="orang" value={akun.person_id} />
                  <input type="hidden" name="pid" value={pid} />
                  <div className="pin-isian">
                    <label htmlFor="akun-aktif-alasan">{s("keamanan.akun.alasan")}</label>
                    <textarea id="akun-aktif-alasan" name="alasan" className="pin-input" rows={2} minLength={10} maxLength={300} required />
                  </div>
                  <TombolKirim className="pin-btn" sibuk={s("tombol.memproses")}>{s("keamanan.akun.aktifkan")}</TombolKirim>
                </form>
              )}
            </>
          ) : (
            <form action={tangguhkanAkunAksi} data-tangguhkan-akun="">
              <input type="hidden" name="orang" value={akun.person_id} />
              <input type="hidden" name="pid" value={pid} />
              <p className="pin-meta">{s("keamanan.akun.akibat")}</p>
              <div className="pin-isian">
                <label htmlFor="akun-kategori">{s("keamanan.akun.kategori")}</label>
                <select id="akun-kategori" name="kategori" className="pin-input" required defaultValue="">
                  <option value="" disabled>—</option>
                  {KATEGORI_TANGGUH.map((k) => <option key={k} value={k}>{s(`keamanan.akun.kategori.${k.toLowerCase()}` as HleEvent)}</option>)}
                </select>
              </div>
              <div className="pin-isian">
                <label htmlFor="akun-catatan">{s("keamanan.akun.catatan")}</label>
                <textarea id="akun-catatan" name="catatan" className="pin-input" rows={2} maxLength={300} />
              </div>
              <TombolKirim className="pin-btn pin-bahaya" sibuk={s("tombol.memproses")}>{s("keamanan.akun.tangguhkan")}</TombolKirim>
            </form>
          )}
        </div>
      ) : null}

      <h3>{s("keamanan.permintaan.judul")}</h3>
      {antrean.length === 0 ? <Kosong jenis="belum" kalimat={s("keamanan.permintaan.kosong")} /> : (
        <ul className="pin-list" data-antrean-akun={antrean.length}>
          {antrean.map((r) => (
            <li key={r.id} className="pin-row" data-permintaan={r.id}>
              <span className="pin-title">{r.nama} · <span className="pin-num">{r.pintar_id}</span></span>
              <span className="pin-rowmeta">{s(`akun.tinggal.jenis.${r.kind.toLowerCase()}` as HleEvent)} · {tanggal(r.created_at, "baca", locale)}</span>
              {r.kind === "REOPEN" && r.ditutup ? (
                // owner ruling 2: reopened only here, by an Admin PINTAR, saying how identity was confirmed
                <form action={bukaKembaliAksi} data-buka-kembali={r.id}>
                  <input type="hidden" name="permintaan" value={r.id} />
                  <input type="hidden" name="pid" value={r.pintar_id} />
                  {r.pesan ? <p className="pin-meta" data-pesan="">{s("keamanan.permintaan.pesan")}: {r.pesan}</p> : null}
                  <div className="pin-isian">
                    <label htmlFor={`bk-${r.id}`}>{s("keamanan.permintaan.cara_verifikasi")}</label>
                    <p className="pin-meta" id={`bk-arti-${r.id}`}>{s("keamanan.permintaan.cara_verifikasi_arti")}</p>
                    <textarea id={`bk-${r.id}`} name="cara" className="pin-input" rows={2} minLength={10} maxLength={300} required aria-describedby={`bk-arti-${r.id}`} />
                  </div>
                  <label className="pin-cepat-centang">
                    <input type="checkbox" name="diverifikasi" value="ya" required />
                    <span>{s("keamanan.permintaan.verifikasi_centang")}</span>
                  </label>
                  <TombolKirim className="pin-btn" sibuk={s("tombol.memproses")}>{s("keamanan.permintaan.buka_kembali")}<span className="pin-sr"> · {r.nama}</span></TombolKirim>
                </form>
              ) : r.kind === "DELETE_PERSONAL_DATA" && r.ditutup ? (
                // Sharon §16 finding 2: a route, so the photo files go with the data (src/app/api/akun/hapus-data)
                <form action="/api/akun/hapus-data" method="post" data-hapus-data={r.id}>
                  <input type="hidden" name="permintaan" value={r.id} />
                  <TombolKirim className="pin-btn pin-bahaya" sibuk={s("tombol.memproses")}>{s("keamanan.permintaan.hapus")}</TombolKirim>
                </form>
              ) : <span className="pin-meta">{s("keamanan.permintaan.belum_ditutup")}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
