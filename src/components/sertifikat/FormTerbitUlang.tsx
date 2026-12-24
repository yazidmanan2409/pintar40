import { format, t, type HleEvent, type Locale } from "@/lib/hle";
import TombolKirim from "@/components/TombolKirim";
import FormAksi, { TeksAksi, type HasilForm } from "@/components/bentuk/FormAksi";
import { isi } from "@/lib/isi";

/** What sertifikat_koreksi_pratinjau returns, as the panel reads it. */
export type PratinjauGanti = {
  status: string; nomor: string; berubah: boolean;
  nama_tercetak: string | null; nama_kini: string | null;
  sekolah_tercetak: string | null; sekolah_kini: string | null;
  kursus_tercetak: string | null; kursus_kini: string | null;
  pengganti: { id: string; nomor: string; status: string } | null;
  /** AR-A (L-70): when the result in force is not the sealed original; staff read the figures as percent */
  dihitung_ulang?: { asli: number | null; baru: number | null; keadaan: "DITINJAU" | "DIKONFIRMASI" | null } | null;
};

/**
 * W2.22 (owner, 9 Nov): «TERBITKAN ULANG» beside «Cabut» on an issued certificate. What is written on the certificate
 * stands beside what is recorded now, line by line, and only what differs is marked; with nothing different there is no
 * form, only the sentence that says to correct the record first. The reason is required (10–300 characters). The act
 * is /api/sertifikat/ganti's: the database prepares the replacement and the server signs and seals it; the original
 * is kept and its public check says it was replaced.
 *
 * S3b (spec row 9; Sharon's ruling S3B-FORMS-DESIGN-RULING): ON THE SHARED FORM WRAPPER, as a NATIVE post to the same relative address (FormAksi's URL variant: this form is its only user). The same method and target, the
 * same two fields (the hidden certificate id and the reason, 10 to 300) and limits, no field in the address; noValidate, so the server and the database say the refusal by the field (`hasil`).
 */
export default function FormTerbitUlang({ locale, id, pratinjau, hasil = null }: { locale: Locale; id: string; pratinjau: PratinjauGanti; hasil?: HasilForm }) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  const baris: Array<[HleEvent, string | null, string | null]> = [
    ["sertifikat.kelola.kolom.pemegang", pratinjau.nama_tercetak, pratinjau.nama_kini],
    ["sertifikat.kelola.kolom.sekolah", pratinjau.sekolah_tercetak, pratinjau.sekolah_kini],
    // Daisy (bcecb425, B6): one word in this panel, the one its sentences use (X12 ruling 2: «paket» for the package)
    ["sertifikat.ganti.paket", pratinjau.kursus_tercetak, pratinjau.kursus_kini],
  ];
  return (
    <div className="pin-koreksi pin-ganti" data-ganti={id}>
      <h3>{s("sertifikat.ganti.judul")}</h3>
      <p className="pin-sub">{s("sertifikat.ganti.arti")}</p>
      {/* Daisy (TINJAUAN-6faef690 §2): «Data», not «Bagian» (a structure level); each differing row says «berbeda» in words;
          the result last, always «sama», because a replacement never re-derives it */}
      <table className="pin-ganti-banding">
        <thead>
          <tr>
            <th scope="col">{s("sertifikat.ganti.bagian")}</th>
            <th scope="col">{s("sertifikat.ganti.tercetak")}</th>
            <th scope="col">{s("sertifikat.ganti.kini")}</th>
            <th scope="col">{s("sertifikat.ganti.berubah")}</th>
          </tr>
        </thead>
        <tbody>
          {baris.map(([k, lama, kini]) => (
            <tr key={k} data-berubah={lama !== kini ? "ya" : "tidak"}>
              <th scope="row">{s(k)}</th>
              {/* Daisy (bcecb425, B6): on a phone each row is drawn as a block, each value with its own label (data-label) */}
              <td data-label={s("sertifikat.ganti.tercetak")}>{lama ?? "—"}</td>
              <td data-label={s("sertifikat.ganti.kini")}>{kini ?? "—"}</td>
              <td>{lama !== kini ? <span className="pin-pill pin-info">{s("sertifikat.ganti.berbeda")}</span> : null}</td>
            </tr>
          ))}
          <tr data-berubah="tidak" data-ganti-hasil="">
            <th scope="row">{s("sertifikat.ganti.hasil")}</th>
            <td colSpan={2}>
              {s("sertifikat.ganti.hasil_arti")}
              {/* AR-A (L-70; Daisy §5): a reissue never recalculates, and when the result was recalculated the panel says so */}
              {pratinjau.dihitung_ulang?.keadaan ? (
                <span className="pin-meta" data-dihitung-ulang=""> {isi(s("sertifikat.ganti.hasil_dihitung_ulang"), {
                  asli: pratinjau.dihitung_ulang.asli === null ? "—" : format.percent(pratinjau.dihitung_ulang.asli, locale),
                  baru: pratinjau.dihitung_ulang.baru === null ? "—" : format.percent(pratinjau.dihitung_ulang.baru, locale),
                  keadaan: s(`sertifikat.ganti.keadaan.${pratinjau.dihitung_ulang.keadaan}` as HleEvent),
                })}</span>
              ) : null}
            </td>
            <td>{s("sertifikat.ganti.sama_kata")}</td>
          </tr>
        </tbody>
      </table>
      {pratinjau.berubah ? (
        <FormAksi aksi={{ url: "/api/sertifikat/ganti" }} awalan="ganti" id={`ganti-${id}`} data={{ "ganti-form": id }} hasil={hasil}>
          <input type="hidden" name="sertifikat" value={id} />
          <div className="pin-bidang">
            <TeksAksi nama="alasan" textarea required minLength={10} maxLength={300} kelasLabel="pin-bidang-label" kelas="pin-input pin-alasan-isian"
              label={s("sertifikat.ganti.alasan")} hint={{ id: "ganti-alasan-petunjuk", teks: s("sertifikat.ganti.alasan.arti") }} />
          </div>
          <div className="pin-actions">
            <TombolKirim className="pin-btn pin-primary" sibuk={s("tombol.memproses")}>{s("sertifikat.ganti.tombol")}</TombolKirim>
          </div>
        </FormAksi>
      ) : (
        <p className="pin-meta" data-ganti-sama="">{s("sertifikat.ganti.sama")}</p>
      )}
    </div>
  );
}
