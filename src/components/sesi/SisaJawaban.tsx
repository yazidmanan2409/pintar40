"use client";
/**
 * After a sitting is over, the answers this browser still holds for it are said once per visit until «Mengerti»
 * (SESSION-ENDED-UNIT-SPEC §5a): on every learner page without a player. Only the sitting's own learner is told:
 * `pengerjaan_saya` refuses anyone else. Nothing is sent and nothing is deleted here.
 */
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { t, format, type Locale } from "@/lib/hle";
import { isi } from "@/lib/isi";
import { barisSelesai, bacaDaftar, bacaNilai, kunciDimengerti, kunciDitolak, petiTertahan, tulisNilai } from "@/lib/peti";

type Keadaan = (sesi: string) => Promise<{ ok: true; keadaan: { status: string; di_sesi_ini?: boolean } } | { ok: false }>;
type Baris = { sesi: string; jenis: "terlambat" | "belum_dipastikan"; n: number };

const AWALAN_DITOLAK = kunciDitolak("");

export default function SisaJawaban({ locale, keadaanSesi }: { locale: Locale; keadaanSesi: Keadaan }) {
  const halaman = usePathname();
  const [baris, setBaris] = useState<Baris[]>([]);
  useEffect(() => {
    if (!halaman.startsWith("/belajar")) return;
    let hidup = true;
    let giliran = 0;
    const periksa = async () => {
      const ini = ++giliran;
      let kunci: string[] = [];
      try { kunci = Object.keys(window.localStorage); } catch { /* storage unavailable: nothing was kept */ }
      const tertahan = petiTertahan(kunci);
      const sesi = new Set([...tertahan.keys(), ...kunci.filter((k) => k.startsWith(AWALAN_DITOLAK)).map((k) => k.slice(AWALAN_DITOLAK.length))]);
      const hasil: Baris[] = [];
      // a page with the player says its own
      if (!document.querySelector("[data-pemain]")) {
        for (const s of sesi) {
          if (bacaNilai(kunciDimengerti(s))) continue;
          try {
            const r = await keadaanSesi(s);
            if (!r.ok) continue;
            for (const b of barisSelesai(r.keadaan, tertahan.get(s) ?? [], bacaDaftar(kunciDitolak(s)))) hasil.push({ sesi: s, ...b });
          } catch { /* not asked: nothing is said */ }
        }
      }
      if (hidup && ini === giliran) setBaris(hasil);
    };
    const terlihat = () => { if (document.visibilityState === "visible") void periksa(); };
    const awal = window.setTimeout(() => { void periksa(); }, 0);
    // whose sitting it is, asked again each time this tab is looked at
    window.addEventListener("focus", terlihat);
    document.addEventListener("visibilitychange", terlihat);
    return () => {
      hidup = false;
      window.clearTimeout(awal);
      window.removeEventListener("focus", terlihat);
      document.removeEventListener("visibilitychange", terlihat);
    };
  }, [halaman, keadaanSesi]);

  if (baris.length === 0 || !halaman.startsWith("/belajar")) return null;
  const kata = (k: "pengerjaan.berakhir.terlambat" | "pengerjaan.berakhir.belum_dipastikan" | "pengerjaan.berakhir.beri_tahu" | "tur.tip.mengerti") =>
    t(k, "learner", { locale });
  return (
    <div className="pin-col" data-sisa-jawaban="">
      {baris.map((b) => (
        <div className="pin-pending" role="status" key={`${b.sesi}.${b.jenis}`} data-sisa={b.jenis}>
          <p>{isi(kata(`pengerjaan.berakhir.${b.jenis}`), { n: format.number(b.n, locale) })}</p>
          <p>{kata("pengerjaan.berakhir.beri_tahu")}</p>
          <div className="pin-actions">
            <button type="button" className="pin-btn" onClick={() => {
              tulisNilai(kunciDimengerti(b.sesi), "1");
              setBaris((l) => l.filter((x) => x.sesi !== b.sesi));
            }}>
              {kata("tur.tip.mengerti")}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
