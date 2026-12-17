"use client";

import { createContext, useActionState, useContext, useEffect, useRef, useState } from "react";
import { tahunPendek } from "@/lib/kenaikan";
import { useRouter } from "next/navigation";
import TombolKirim from "@/components/TombolKirim";
import BarisHasil from "@/components/BarisHasil";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import type {
  HasilStruktur,
  KodeStruktur,
  SimpulStruktur,
  TingkatanStruktur,
} from "@/lib/struktur-kontrak";
import {
  buatBagianAksi,
  buatKelasAksi,
  buatTingkatAksi,
  nonaktifkanStrukturAksi,
  ubahNamaStrukturAksi,
} from "@/app/konfigurasi/actions";
import {
  bolehDiubah,
  bolehDitambahi,
  jumlahMurid,
  kalimatGagal,
  kalimatGagalBaca,
  KUNCI_CONTOH,
  KUNCI_JENIS,
  KUNCI_TAMBAH,
  pohonStruktur,
} from "./tampilan";

type Aksi = (prev: HasilStruktur | null, fd: FormData) => Promise<HasilStruktur>;
/** What a form remembers of its last press: the answer, and the name it was about. */
type Jejak = { hasil: HasilStruktur; nama: string } | null;
type Apa = "dibuat" | "diubah" | "dinonaktifkan";
/** the one success the panel says (L-90): the last, replaced by the next press; a refusal clears it and is said where its form is */
type Sukses = { apa: Apa; nama: string } | null;
const LaporSukses = createContext<(x: Sukses) => void>(() => undefined);
/** the field of a form a refusal is about (the form's closed list); every other code is about no one field */
const BIDANG_KODE: Partial<Record<KodeStruktur, "nama" | "tahun_ajaran" | "alasan">> = {
  STRUCTURE_NAME_INVALID: "nama", STRUCTURE_NAME_TAKEN: "nama", STRUCTURE_YEAR_INVALID: "tahun_ajaran", STRUCTURE_YEAR_MISMATCH: "tahun_ajaran", STRUCTURE_YEAR_OUT_OF_RANGE: "tahun_ajaran", STRUCTURE_REASON_REQUIRED: "alasan",
};
const tentang = (j: Jejak, bidang: "nama" | "tahun_ajaran" | "alasan") => !!j && !j.hasil.ok && BIDANG_KODE[j.hasil.code] === bidang;
const idPesan = (id: string) => `str-pesan-${id}`;

/**
 * STRUKTUR SEKOLAH (DAISY-05; D-006, D-022, D-027). One school's Bagian,
 * Tingkat and Kelas, and the five acts on them, on BOB-01's contract.
 *
 * THE LIST IS RE-READ AFTER EVERY ANSWER, success or refusal (BOB-08(d)). The
 * list on screen is never patched from a result: a create whose response was
 * lost has still happened, and only the database's list says so. A success
 * comes back with the page already re-read (the action revalidates it); every
 * other answer asks the page to read again here.
 *
 * DEACTIVATING ASKS FIRST (D-022). "Nonaktifkan" only opens a question in the
 * row; the one form that sends the deactivation is inside that question. There
 * is no way back from this screen in sprint 1, and the question says so.
 *
 * Nothing here decides who may do what: every act is decided again in the
 * database, and a refusal comes back as a code with its own sentence.
 */
export default function PanelStruktur({
  locale,
  institusi,
  rows,
  gagalBaca,
  tahunKini,
}: {
  locale: Locale;
  /** The school being built: its id is also the root of its tree. */
  institusi: string;
  /** `bacaStruktur`'s rows, or null when it could not read them. */
  rows: SimpulStruktur[] | null;
  gagalBaca: { code: KodeStruktur; ref?: string } | null;
  /** This school year in Jakarta, worked out on the server for the Tingkat form. */
  tahunKini: string;
}) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  const [sukses, setSukses] = useState<Sukses>(null);

  if (rows === null) {
    return (
      <p className="pin-msg pin-msg-err" role="alert">
        {kalimatGagalBaca(gagalBaca?.code ?? "STRUCTURE_FAILED", gagalBaca?.ref, locale)}
      </p>
    );
  }

  const pohon = pohonStruktur(rows);
  return (
    <LaporSukses.Provider value={setSukses}>
    <div className="pin-str">
      {/* L-90: ONE line says the last success of the panel, wherever it was done; a refusal is said at its own form */}
      {sukses ? <KalimatSukses sukses={sukses} locale={locale} /> : null}
      {/* The order a school is built in, said once: Gladys's sheet reads the
          same way, and a new school sees the path to its first Kelas before
          it has anything to click. */}
      <ol className="pin-str-langkah">
        <li>{s("config.struktur.langkah.bagian")}</li>
        <li>{s("config.struktur.langkah.tingkat")}</li>
        <li>{s("config.struktur.langkah.kelas")}</li>
      </ol>
      {pohon.length === 0 ? (
        <p className="pin-str-kosong">{s("config.struktur.kosong")}</p>
      ) : (
        <ul className="pin-str-pohon">
          {pohon.map((b) => (
            <li key={b.node_id} className="pin-str-simpul">
              <BarisSimpul simpul={b} locale={locale} />
              <ul className="pin-str-anak">
                {b.tingkat.map((tk) => (
                  <li key={tk.node_id} className="pin-str-simpul">
                    <BarisSimpul simpul={tk} locale={locale} />
                    <ul className="pin-str-anak">
                      {tk.kelas.map((k) => (
                        <li key={k.node_id} className="pin-str-simpul">
                          <BarisSimpul simpul={k} locale={locale} />
                        </li>
                      ))}
                      {tk.kelas.length === 0 && <li className="pin-str-kosong">{s("config.struktur.kelas_kosong")}</li>}
                    </ul>
                    {bolehDitambahi(tk) && (
                      <FormTambah
                        locale={locale}
                        tingkatan="KELAS"
                        aksi={buatKelasAksi}
                        induk={{ nama: "tingkat", id: tk.node_id }}
                        tahunIkut={tk.academic_year}
                      />
                    )}
                  </li>
                ))}
                {b.tingkat.length === 0 && <li className="pin-str-kosong">{s("config.struktur.tingkat_kosong")}</li>}
              </ul>
              {bolehDitambahi(b) && (
                <FormTambah
                  locale={locale}
                  tingkatan="TINGKAT"
                  aksi={buatTingkatAksi}
                  induk={{ nama: "bagian", id: b.node_id }}
                  tahunBawaan={tahunKini}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      <FormTambah locale={locale} tingkatan="BAGIAN" aksi={buatBagianAksi} induk={{ nama: "institusi", id: institusi }} />
    </div>
    </LaporSukses.Provider>
  );
}

/** the panel's one success line */
function KalimatSukses({ sukses, locale }: { sukses: NonNullable<Sukses>; locale: Locale }) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  return (
    <BarisHasil nada="ok">
      {sukses.apa === "diubah" ? (
        <>{s("config.struktur.ok.diubah")} <strong>{sukses.nama}</strong>.</>
      ) : (
        <><strong>{sukses.nama}</strong> {s(sukses.apa === "dibuat" ? "config.struktur.ok.dibuat" : "config.struktur.ok.dinonaktifkan")}</>
      )}
    </BarisHasil>
  );
}

/**
 * One form's press, and the re-read after it. Returns the last answer and the
 * name it was about. A thrown action (the network dropped) is an answer too:
 * "not saved", and the list is read again all the same.
 */
function useAksi(aksi: Aksi, apa: Apa, setelah?: (h: HasilStruktur) => void) {
  const router = useRouter();
  const lapor = useContext(LaporSukses);
  return useActionState(async (_prev: Jejak, fd: FormData): Promise<Jejak> => {
    const nama = String(fd.get("nama") ?? "").trim();
    let hasil: HasilStruktur;
    lapor(null);
    try {
      hasil = await aksi(null, fd);
    } catch {
      hasil = { ok: false, code: "STRUCTURE_FAILED" };
    }
    setelah?.(hasil);
    if (hasil.ok) lapor({ apa, nama });
    // BOB-08(d): the list is read again after EVERY answer. A success is
    // re-read by the action itself (`revalidatePath` sends the fresh page back
    // with the answer); anything else -- a refusal, a failure, a dropped
    // connection -- is re-read here. Exactly one read per press, either way.
    if (!hasil.ok) router.refresh();
    return { hasil, nama };
  }, null);
}

/** The line under a form: a refusal's own sentence (a success is the panel's one line). */
function Pesan({ jejak, id, locale }: { jejak: Jejak; id: string; locale: Locale }) {
  if (!jejak || jejak.hasil.ok) return null;
  return <BarisHasil nada="gagal" id={idPesan(id)}>{kalimatGagal(jejak.hasil.code, jejak.hasil.ref, locale)}</BarisHasil>;
}

/** "Tambah Bagian / Tingkat / Kelas" under its parent. The name field stays filled after a refusal. */
function FormTambah({
  locale,
  tingkatan,
  aksi,
  induk,
  tahunBawaan,
  tahunIkut,
}: {
  locale: Locale;
  tingkatan: TingkatanStruktur;
  aksi: Aksi;
  induk: { nama: "institusi" | "bagian" | "tingkat"; id: string };
  /** A Tingkat asks for its school year, starting from this one. */
  tahunBawaan?: string;
  /** A Kelas takes its Tingkat's school year; it is shown, not asked. */
  tahunIkut?: string | null;
}) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  // Controlled, both: React resets an uncontrolled field after every form
  // action, and a refusal must not wipe what was typed.
  const [nama, setNama] = useState("");
  const [tahun, setTahun] = useState(tahunBawaan ?? "");
  const [untuk, setUntuk] = useState<"murid" | "guru">("murid");
  const [jejak, kirim, sibuk] = useAksi(aksi, "dibuat", (h) => {
    if (h.ok) { setNama(""); setUntuk("murid"); }
  });
  // the focus goes where the next keystroke belongs: the name field after a success (its text is selected on focus), the refused field after a refusal
  const isianNama = useRef<HTMLInputElement>(null);
  const isianTahun = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!jejak) return;
    if (jejak.hasil.ok) isianNama.current?.focus();
    else if (tentang(jejak, "tahun_ajaran")) isianTahun.current?.focus();
    else if (tentang(jejak, "nama")) isianNama.current?.focus();
  }, [jejak]);
  const idNama = `str-nama-${tingkatan}-${induk.id}`;
  const idTahun = `str-tahun-${induk.id}`;
  return (
    <div className={`pin-str-tambah pin-str-tambah-${tingkatan.toLowerCase()}`}>
      <form action={kirim} noValidate className="pin-str-tambah-form">
        <input type="hidden" name={induk.nama} value={induk.id} />
        <div className="pin-str-isian">
          <label htmlFor={idNama}>{s(KUNCI_JENIS[tingkatan])}</label>
          <input
            ref={isianNama}
            id={idNama}
            name="nama"
            className="pin-input"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            placeholder={s(KUNCI_CONTOH[tingkatan])}
            maxLength={80}
            required
            autoComplete="off"
            aria-invalid={tentang(jejak, "nama") ? true : undefined}
            aria-describedby={tentang(jejak, "nama") ? idPesan(idNama) : undefined}
          />
        </div>
        {/* BOB-43 / DAISY-32 (D-069(d)): what a new Bagian is for, asked once; its Tingkat and Kelas follow it */}
        {tingkatan === "BAGIAN" && (
          <fieldset className="pin-str-untuk">
            <legend>{s("config.struktur.untuk")}</legend>
            <label className="pin-str-pilih">
              <input type="radio" name="untuk" value="murid" checked={untuk === "murid"} onChange={() => setUntuk("murid")} />
              {s("config.struktur.untuk.murid")}
            </label>
            <label className="pin-str-pilih">
              <input type="radio" name="untuk" value="guru" checked={untuk === "guru"} onChange={() => setUntuk("guru")} />
              {s("config.struktur.untuk.guru")}
            </label>
            <p className="pin-hint">{s("config.struktur.untuk.arti")}</p>
          </fieldset>
        )}
        {tahunBawaan !== undefined && (
          <div className="pin-str-isian pin-str-isian-tahun">
            <label htmlFor={idTahun}>{s("config.struktur.tahun")}</label>
            <input
              ref={isianTahun}
              id={idTahun}
              name="tahun_ajaran"
              className="pin-input"
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
              inputMode="numeric"
              required
              autoComplete="off"
              aria-invalid={tentang(jejak, "tahun_ajaran") ? true : undefined}
              aria-describedby={tentang(jejak, "tahun_ajaran") ? idPesan(idNama) : undefined}
            />
          </div>
        )}
        <TombolKirim className="pin-btn pin-primary" disabled={sibuk} sibuk={s("config.struktur.sibuk")}>
          {s(KUNCI_TAMBAH[tingkatan])}
        </TombolKirim>
      </form>
      {tahunIkut ? (
        <p className="pin-hint">
          {s("config.struktur.tahun_ikut")} <span className="pin-num">{tahunPendek(tahunIkut)}</span>
        </p>
      ) : null}
      <div>
        <Pesan jejak={jejak} id={idNama} locale={locale} />
      </div>
    </div>
  );
}

/**
 * One place: its level, name, school year and students, and -- while it is
 * active -- rename and deactivate. Only one of those is open at a time.
 */
function BarisSimpul({ simpul, locale }: { simpul: SimpulStruktur; locale: Locale }) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  const [mode, setMode] = useState<"lihat" | "ubah" | "tanya">("lihat");
  const [namaBaru, setNamaBaru] = useState(simpul.name);
  // Focus (readiness, 8 Nov): opening a row's rename or deactivation takes focus to its field; leaving it returns
  // focus to the button that opened it, so a keyboard reader keeps their place in the list.
  const isianUbah = useRef<HTMLInputElement>(null);
  const tombolUbah = useRef<HTMLButtonElement>(null);
  const tombolNonaktif = useRef<HTMLButtonElement>(null);
  const asal = useRef<"ubah" | "tanya" | null>(null);
  useEffect(() => {
    if (mode === "ubah") { asal.current = "ubah"; isianUbah.current?.focus(); }
    else if (mode === "tanya") asal.current = "tanya";
    else if (asal.current) {
      const ke = asal.current === "ubah" ? tombolUbah.current : tombolNonaktif.current;
      asal.current = null;
      ke?.focus();
    }
  }, [mode]);
  const [terakhir, setTerakhir] = useState<Apa>("diubah");
  const [jejakUbah, kirimUbah, sibukUbah] = useAksi(ubahNamaStrukturAksi, "diubah", (h) => {
    setTerakhir("diubah");
    if (h.ok) setMode("lihat");
  });
  const [jejakNonaktif, kirimNonaktif, sibukNonaktif] = useAksi(nonaktifkanStrukturAksi, "dinonaktifkan", (h) => {
    setTerakhir("dinonaktifkan");
    if (h.ok) setMode("lihat");
  });
  const murid = jumlahMurid(simpul.active_members, locale, simpul.member_kind);
  const jejak = terakhir === "diubah" ? jejakUbah : jejakNonaktif;

  return (
    <div className={`pin-str-baris${simpul.is_active ? "" : " pin-str-nonaktif"}`}>
      <div className="pin-str-kepala">
        <span className="pin-str-jenis">{s(KUNCI_JENIS[simpul.level])}</span>
        {mode === "ubah" ? (
          <form action={kirimUbah} noValidate className="pin-str-ubah">
            <input type="hidden" name="simpul" value={simpul.node_id} />
            <label className="pin-sr" htmlFor={`str-ubah-${simpul.node_id}`}>{s("config.struktur.nama_baru")}</label>
            <input
              ref={isianUbah}
              id={`str-ubah-${simpul.node_id}`}
              name="nama"
              className="pin-input"
              value={namaBaru}
              onChange={(e) => setNamaBaru(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              maxLength={80}
              required
              autoComplete="off"
              aria-invalid={terakhir === "diubah" && tentang(jejakUbah, "nama") ? true : undefined}
              aria-describedby={terakhir === "diubah" && tentang(jejakUbah, "nama") ? idPesan(simpul.node_id) : undefined}
            />
            <TombolKirim className="pin-btn pin-primary" disabled={sibukUbah} sibuk={s("config.struktur.sibuk")}>
              {s("config.struktur.simpan")}
            </TombolKirim>
            <button type="button" className="pin-btn pin-quiet" onClick={() => setMode("lihat")}>
              {s("config.struktur.batal")}
            </button>
          </form>
        ) : (
          <strong className="pin-str-nama">{simpul.name}</strong>
        )}
        {/* Daisy (bcecb425, B8.4): one year format, «2027/28», as typed «2027/2028» or not */}
        {simpul.academic_year && <span className="pin-num pin-str-tahun">{tahunPendek(simpul.academic_year)}</span>}
        {murid && <span className="pin-str-murid">{murid}</span>}
        {/* DAISY-32: shown, never changed, on the Bagian and every Tingkat and Kelas under it */}
        {simpul.member_kind === "PARTICIPANT" && <span className="pin-str-tanda">{s("config.struktur.untuk_guru")}</span>}
        {!simpul.is_active && <span className="pin-str-tanda">{s("config.struktur.nonaktif")}</span>}
        {bolehDiubah(simpul) && mode === "lihat" && (
          <span className="pin-str-aksi">
            <button ref={tombolUbah} type="button" className="pin-btn pin-quiet" onClick={() => { setNamaBaru(simpul.name); setMode("ubah"); }}>
              {s("config.struktur.ubah_nama")}
            </button>
            <button ref={tombolNonaktif} type="button" className="pin-btn pin-bahaya" onClick={() => setMode("tanya")}>
              {s("config.struktur.nonaktifkan")}
            </button>
          </span>
        )}
      </div>
      {mode === "tanya" && (
        <KonfirmasiNonaktif
          simpul={simpul}
          locale={locale}
          kirim={kirimNonaktif}
          sibuk={sibukNonaktif}
          galat={terakhir === "dinonaktifkan" && tentang(jejakNonaktif, "alasan")}
          batal={() => setMode("lihat")}
        />
      )}
      <div>
        <Pesan jejak={jejak} id={simpul.node_id} locale={locale} />
      </div>
    </div>
  );
}

/** The question before a deactivation (D-022), and the only form that sends one. */
export function KonfirmasiNonaktif({
  simpul,
  locale,
  kirim,
  sibuk,
  batal,
  galat = false,
}: {
  simpul: SimpulStruktur;
  locale: Locale;
  kirim: (fd: FormData) => void;
  sibuk: boolean;
  batal: () => void;
  /** the last refusal is about the reason */
  galat?: boolean;
}) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  const idTanya = `str-tanya-${simpul.node_id}`;
  const alasan = useRef<HTMLInputElement>(null);
  useEffect(() => { alasan.current?.focus(); }, []);
  return (
    <form action={kirim} noValidate className="pin-str-tanya" role="group" aria-labelledby={idTanya}>
      <input type="hidden" name="simpul" value={simpul.node_id} />
      <input type="hidden" name="nama" value={simpul.name} />
      <p id={idTanya} className="pin-str-tanya-judul">
        {s("config.struktur.konfirmasi.tanya")} {s(KUNCI_JENIS[simpul.level])} <strong>{simpul.name}</strong>?
      </p>
      <p className="pin-hint">{s("config.struktur.konfirmasi.arti")}</p>
      {/* D-097(a): a deactivation states why; it is kept with the record of what was closed */}
      <div className="pin-str-isian">
        <label htmlFor={`str-alasan-${simpul.node_id}`}>{s("config.label.reason")}</label>
        <input
          ref={alasan}
          id={`str-alasan-${simpul.node_id}`}
          name="alasan"
          className="pin-input"
          maxLength={300}
          required
          autoComplete="off"
          aria-invalid={galat ? true : undefined}
          aria-describedby={galat ? idPesan(simpul.node_id) : undefined}
        />
      </div>
      <div className="pin-str-tanya-aksi">
        <TombolKirim className="pin-btn pin-str-bahaya" disabled={sibuk} sibuk={s("config.struktur.sibuk")}>
          {s("config.struktur.konfirmasi.ya")}
        </TombolKirim>
        <button type="button" className="pin-btn pin-quiet" onClick={batal}>
          {s("config.struktur.batal")}
        </button>
      </div>
    </form>
  );
}
