import { t, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import PengalihBahasa from "@/components/PengalihBahasa";
import MerekPintar from "@/components/MerekPintar";
import PanelPernyataan from "@/components/masuk/PanelPernyataan";
import BarisHasil from "@/components/BarisHasil";
import SimpanIsian from "@/components/SimpanIsian";
import TombolKirim from "@/components/TombolKirim";
import GarisBidang from "@/components/bentuk/GarisBidang";
import { judulHalaman } from "@/lib/judul-halaman";

export const generateMetadata = judulHalaman("/masuk/buka-kembali");
export const dynamic = "force-dynamic";

/**
 * OWNER RULING 2 (9 Nov): «MINTA AKUN DIBUKA KEMBALI», signed out, on the sign-in screen's own stage as «Lupa password?»
 * is. One form, posted to /masuk/buka-kembali/kirim (its door). What the person is told is the same whatever they type:
 * the request reaches the Admin PINTAR only if the account was closed, and nothing reopens until an Admin PINTAR has
 * verified who they are.
 */
export default async function BukaKembali({ searchParams }: { searchParams: Promise<{ hasil?: string; kode?: string }> }) {
  const locale = await currentLocale();
  const sp = await searchParams;
  const s = (k: HleEvent) => t(k, "public", { locale });
  // M1-r1 (L-77, L-88c): the door answers the FIELD that fails, from what was typed alone; its line is drawn by that field (the form foundation's GarisBidang),
  // the other codes stay the one top line. No client check and no state: the browser's bubble is off (noValidate), the typed values stay in the tab (SimpanIsian).
  const salahIdentitas = sp.kode === "ISIAN_IDENTITAS", salahPesan = sp.kode === "ISIAN_PESAN";
  const garisAtas = sp.kode && !salahIdentitas && !salahPesan;
  return (
    <main id="isi" tabIndex={-1} className="pin-masuk">
      <div className="pin-panggung">
        <div className="pin-auth">
          <div className="pin-authtop">
            <MerekPintar />
            <PengalihBahasa locale={locale} />
          </div>
          <div className="pin-authbody" data-buka-kembali="">
            {/* AR-B L-115 (Daisy): the page's heading, styled as one */}
            <h1 className="pin-mh1">{s("buka_kembali.judul")}</h1>
            <p className="pin-meta">{s("buka_kembali.arti")}</p>
            {sp.hasil === "terkirim" ? <BarisHasil nada="ok">{s("buka_kembali.terkirim")}</BarisHasil> : null}
            {garisAtas ? <BarisHasil nada="gagal">{s(sp.kode === "ISIAN" ? "buka_kembali.galat.isian" : sp.kode === "TUNGGU" ? "buka_kembali.galat.tunggu" : "buka_kembali.galat.umum")}</BarisHasil> : null}
            {sp.hasil === "terkirim" ? null : (
              <form id="buka-kembali" method="post" action="/masuk/buka-kembali/kirim" className="pin-isian" noValidate>
                <label htmlFor="bk-identitas">{s("buka_kembali.identitas")}</label>
                <input id="bk-identitas" name="identitas" className="pin-input" required maxLength={254} autoComplete="username"
                  aria-invalid={salahIdentitas || undefined} aria-describedby={salahIdentitas ? "bk-identitas-galat" : undefined} autoFocus={salahIdentitas} />
                {salahIdentitas ? <GarisBidang id="bk-identitas-galat">{s("buka_kembali.galat.isian_identitas")}</GarisBidang> : null}
                <label htmlFor="bk-pesan">{s("buka_kembali.pesan")}</label>
                <p className="pin-meta" id="bk-pesan-arti">{s("buka_kembali.pesan_arti")}</p>
                <textarea id="bk-pesan" name="pesan" className="pin-input" rows={4} required minLength={10} maxLength={500}
                  aria-invalid={salahPesan || undefined} aria-describedby={salahPesan ? "bk-pesan-arti bk-pesan-galat" : "bk-pesan-arti"} autoFocus={salahPesan} />
                {salahPesan ? <GarisBidang id="bk-pesan-galat">{s("buka_kembali.galat.isian_pesan")}</GarisBidang> : null}
                {/* R-26 item 1 (ruling 75): says «Mengirim…» at once and posts once on a double press; Back restores it */}
                <TombolKirim asli className="pin-btn pin-primary" sibuk={s("tombol.mengirim")}>{s("buka_kembali.kirim")}</TombolKirim>
                {/* Daisy (bcecb425, B5): a refused request keeps what the person typed (CR-84's one-press keep, this tab only);
                    the page is signed out, so the form is its own owner */}
                <SimpanIsian form="buka-kembali" ditolak={Boolean(sp.kode)} pemilik="buka-kembali" />
              </form>
            )}
            <p className="pin-rute"><a className="pin-tautan" href="/masuk">{s("buka_kembali.ke_masuk")}</a></p>
          </div>
          <p className="pin-berdiri">{t("auth.foot", "public", { locale })}</p>
          <span className="pin-tanda" aria-hidden="true" />
        </div>
        <PanelPernyataan locale={locale} />
      </div>
    </main>
  );
}
