"use client";

import { useEffect, useRef, useState } from "react";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import BarisHasil from "@/components/BarisHasil";
import Kosong from "@/components/Kosong";
import { bacaJawabanKartuUlang, type AlasanKartuUlang, type JawabanKartuUlang } from "@/lib/kartu-ulang-kontrak";
import LembarKartu, { type KartuCetak } from "./LembarKartu";
import { useCariDiAlamat } from "./cari-pemegang";
import { kataAman } from "@/lib/pemegang-kartu";

import { isi } from "@/lib/isi";
export type PemegangKartu = { person_id: string; display_name: string; institutional_id: string; card_last4: string; terkunci?: boolean };

/**
 * «KARTU HILANG ATAU RUSAK» (BOB-28 with DAISY-22; D-088(e), J2.21).
 *
 * The school's administrator finds the learner, says why (hilang or rusak) and
 * confirms that the old card stops working; `/api/akun/kartu-kelas` decides
 * (the database asks the reader's own authority) and answers the new card
 * number and PIN once, shown as one printable card. The learner keeps their
 * account, class and every result. The list is the database's own
 * (card_holders): the schools the reader provisions people in, and only the
 * card number's last four digits.
 *
 * W2.10 (Batch 4; CAP-10): the search is the server's: `pemegang` is at most twenty matches for the words the page was
 * asked with (`dicari`), `ada` whether there is anyone at all; typing changes the words in the address.
 */
export default function KartuUlang({ locale, pemegang, ada, dicari }: { locale: Locale; pemegang: PemegangKartu[]; ada: boolean; dicari: string }) {
  const s = (k: HleEvent) => t(k, "staff", { locale });
  const [cari, setCari] = useCariDiAlamat("cari_kartu");
  const [akhiran, setAkhiran] = useState<Record<string, string>>({});
  const [pilih, setPilih] = useState<{ id: string; alasan: AlasanKartuUlang | null } | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState<{ id: string; jawaban: Extract<JawabanKartuUlang, { ok: false }> } | null>(null);
  const [lembar, setLembar] = useState<KartuCetak | null>(null);
  // Focus (readiness, 8 Nov): choosing a learner takes focus to the first reason; «Batal» returns it to their button.
  const pembuka = useRef<Record<string, HTMLButtonElement | null>>({});
  const kembaliKe = useRef<string | null>(null);
  const dipilihId = pilih?.id ?? null;
  useEffect(() => {
    if (dipilihId) document.querySelector<HTMLInputElement>(`input[name="alasan-${dipilihId}"]`)?.focus();
    else if (kembaliKe.current) { pembuka.current[kembaliKe.current]?.focus(); kembaliKe.current = null; }
  }, [dipilihId]);
  const berjalan = useRef(false);
  const lembarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lembar) lembarRef.current?.focus();
  }, [lembar]);

  const kata = cari.trim().toLowerCase();
  const cocok = kata ? pemegang : [];
  const terjawab = kata !== "" && kataAman(cari).toLowerCase() === dicari.toLowerCase();

  async function terbitkan(p: PemegangKartu, alasan: AlasanKartuUlang) {
    if (berjalan.current) return;
    berjalan.current = true;
    setSibuk(true);
    setGagal(null);
    let jawaban: JawabanKartuUlang;
    try {
      const r = await fetch("/api/akun/kartu-kelas", {
        method: "POST", headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ person_id: p.person_id, alasan }), cache: "no-store", credentials: "same-origin",
      });
      jawaban = bacaJawabanKartuUlang(await r.json().catch(() => null));
    } catch {
      jawaban = { ok: false, code: "LAYANAN_TIDAK_TERSEDIA" };
    } finally {
      berjalan.current = false;
      setSibuk(false);
    }
    if (jawaban.ok) {
      setLembar({ nama: jawaban.kartu.nama || p.display_name, nomorInduk: p.institutional_id, card: jawaban.kartu.card, pin: jawaban.kartu.pin });
      setAkhiran((a) => ({ ...a, [p.person_id]: jawaban.kartu.card.slice(-4) }));
      setPilih(null);
    } else {
      setGagal({ id: p.person_id, jawaban });
    }
  }

  return (
    <section className="pin-sec" aria-labelledby="pin-akt-ulang">
      <h2 id="pin-akt-ulang">{s("aktivasi.ulang.judul")}</h2>
      <p className="pin-meta">{s("aktivasi.ulang.arti")}</p>
      {!ada ? (
        // W3.2 (Batch 2): an empty state, not a result. As BarisHasil it scrolled itself into view on load, which moved the
        // browser's Tab starting point to the foot of the page, so the first Tab skipped «Langsung ke isi» (found on /aktivasi).
        <Kosong jenis="belum" kalimat={s("aktivasi.ulang.kosong")} />
      ) : (
        <>
          <label className="pin-akt-isian">
            <span className="pin-meta">{s("aktivasi.ulang.cari")}</span>
            <input className="pin-input" type="search" value={cari} onChange={(e) => setCari(e.target.value)} autoComplete="off" spellCheck={false} />
          </label>
          {terjawab && cocok.length === 0 ? <p className="pin-meta">{s("aktivasi.ulang.tidak_ketemu")}</p> : null}
          <ul className="pin-lap-baris">
            {cocok.slice(0, 20).map((p) => {
              const dipilih = pilih?.id === p.person_id;
              return (
                <li key={p.person_id}>
                  <span>
                    <strong>{p.display_name}</strong> · <span className="pin-num">{p.institutional_id}</span>
                    {" · "}{s("aktivasi.ulang.akhiran")} <span className="pin-num">{akhiran[p.person_id] ?? p.card_last4}</span>
                  </span>
                  {p.terkunci ? (
                    // CI-2 (Daisy CI2-KATA §6; Bob, principle 3, C-7; Sharon V-1): a locked learner gets one neutral line in place of
                    // the button, naming no reason, so no card is drawn and no PIN that cannot work is shown or printed. The
                    // database decides at the press regardless
                    <span className="pin-meta" data-kartu-terkunci="ya">
                      {isi(s("aktivasi.kartu_ulang.tidak_dapat_dipakai"), { nama: p.display_name })}
                    </span>
                  ) : dipilih ? (
                    <span>
                      <fieldset className="pin-akt-alasan">
                        <legend className="pin-meta">{s("aktivasi.ulang.alasan")}</legend>
                        {(["HILANG", "RUSAK"] as const).map((a) => (
                          <label key={a}>
                            <input type="radio" name={`alasan-${p.person_id}`} checked={pilih.alasan === a} onChange={() => setPilih({ id: p.person_id, alasan: a })} />
                            {" "}{s(a === "HILANG" ? "aktivasi.ulang.hilang" : "aktivasi.ulang.rusak")}
                          </label>
                        ))}
                      </fieldset>
                      <span className="pin-meta">{s("aktivasi.ulang.konfirmasi")}</span>
                      <span className="pin-actions">
                        <button type="button" className="pin-btn pin-primary" disabled={!pilih.alasan || sibuk} aria-busy={sibuk ? "true" : undefined}
                          onClick={() => pilih.alasan && void terbitkan(p, pilih.alasan)}>
                          {sibuk ? s("aktivasi.ulang.sibuk") : s("aktivasi.ulang.ya")}
                        </button>
                        <button type="button" className="pin-btn pin-quiet" disabled={sibuk} onClick={() => { kembaliKe.current = p.person_id; setPilih(null); }}>{s("aktivasi.ulang.batal")}</button>
                      </span>
                    </span>
                  ) : (
                    <button ref={(b) => { pembuka.current[p.person_id] = b; }} type="button" className="pin-btn" disabled={sibuk} onClick={() => { setPilih({ id: p.person_id, alasan: null }); setGagal(null); }}>
                      {s("aktivasi.ulang.pilih")}
                    </button>
                  )}
                  {gagal?.id === p.person_id ? (
                    <BarisHasil nada="gagal">
                      {s(`aktivasi.ulang.gagal.${gagal.jawaban.code}` as HleEvent)}
                      {gagal.jawaban.ref ? <> {s("aktivasi.ulang.rujukan")}: <span className="pin-num">{gagal.jawaban.ref}</span>.</> : null}
                    </BarisHasil>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {lembar ? (
        <div tabIndex={-1} ref={lembarRef}>
          <LembarKartu locale={locale} kelas={s("aktivasi.ulang.lembar")} kartu={[lembar]} gagal={[]} />
        </div>
      ) : null}
    </section>
  );
}
