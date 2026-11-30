"use client";

import { useEffect, useRef, useState } from "react";
import Ikon from "@/components/Ikon";
import { t, type Locale } from "@/lib/hle";
import { BATAS_SESI, COOKIE_JAGA, HALAMAN_TERKUNCI } from "@/lib/penjaga-sesi-kontrak";

/**
 * THE INACTIVITY CLOCK ON A SHARED COMPUTER (BOB-29, Gate 6; IDENTITY-4.0 C4, §7; D-085 T1).
 *
 * On every page (the root layout), for a session the proxy marked SHARED or CARD (the `pintar_jaga` cookie); it
 * does nothing for anybody else. It is the courtesy half: the server locks at 5 minutes whatever this does
 * (sesi_keadaan, and PostgREST's pre-request refuses a locked session's data). What it adds:
 *
 *  - ACTIVITY REACHES THE SERVER, at most once a minute (/api/sesi/detak) and always within the minute after the last
 *    one. AR-B L-112 (Sharon, AUDIT79-L112.md; her answers 1-2): ONLY A PERSON'S REAL INPUT IS ACTIVITY — a key, a
 *    press, a touch, a wheel, or the pointer actually moving (movementX or movementY not 0). Never a scroll (a page,
 *    the tour or the warning itself moves the page with no person there), never a focus or a layout change, and never
 *    an event page code made up (isTrusted false). A video or sound playing on the visible page counts only while a
 *    real input happened within the lock window, so media someone started and left can never hold a shared screen
 *    open by itself.
 *  - ONE CLOCK FOR EVERY TAB: the latest activity is shared through localStorage, so reading in one tab keeps the
 *    others open; a lock in one tab sends every tab to «PINTAR terkunci» (BroadcastChannel).
 *  - A WARNING at 4 minutes, «Saya masih di sini», announced politely.
 *  - THE LOCK at 5 minutes, measured on this computer's clock (so a laptop that slept locks when it wakes): the
 *    session is locked on the server first (/api/sesi/kunci; the server's record can trail by up to the minute),
 *    then the page goes to «PINTAR terkunci» with a full load, so nothing of the person stays on screen.
 *  - BACK AND FORWARD (every computer, CR-90): a page restored from the browser's back-forward cache is reloaded, so
 *    the proxy decides again.
 *
 * Nothing here unlocks; nothing here needs a phone or any other device (owner, 4 Oct).
 */
const KUNCI_AKTIVITAS = "pintar-aktivitas";
const KANAL = "pintar-sesi";
// L-112: the real inputs. `scroll` is not one (Sharon, answer 1: dropped); `pointermove` counts only when it moved.
const PERISTIWA = ["keydown", "pointerdown", "touchstart", "wheel"] as const;

function modeLayar(): "SHARED" | "CARD" | null {
  const m = document.cookie.split("; ").find((k) => k.startsWith(`${COOKIE_JAGA}=`))?.slice(COOKIE_JAGA.length + 1);
  return m === "SHARED" || m === "CARD" ? m : null;
}

export default function PenjagaSesi({ locale }: { locale: Locale }) {
  // the warning, when it shows, carries the session's mode (whose words: a learner's or a staff person's)
  const [peringatan, setPeringatan] = useState<"SHARED" | "CARD" | null>(null);
  const aktifRef = useRef<() => void>(() => undefined);

  // CR-90 (BD-11, J2.9 «the next person never continues as the last»): a page restored from the browser's back-forward
  // cache is reloaded on EVERY computer, whatever its mode, so the proxy decides again with today's cookies. Until 7 Oct
  // only a shared or card session did this, so on a computer declared personal, Back after «Keluar» could show a page
  // of the session that had ended. Every page is sent no-store as well; this does not depend on how a browser honours it.
  useEffect(() => {
    const pulih = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload(); };
    window.addEventListener("pageshow", pulih);
    return () => window.removeEventListener("pageshow", pulih);
  }, []);

  useEffect(() => {
    const m = modeLayar();
    if (!m || window.location.pathname === HALAMAN_TERKUNCI) return;
    const kanal = typeof BroadcastChannel === "function" ? new BroadcastChannel(KANAL) : null;
    let lokal = Date.now();
    let disimpan = 0;
    let terkirim = Date.now(); // the page load itself reached the server as activity (src/proxy.ts)
    let tertunda = false;
    let selesai = false;
    let nyata = Date.now(); // the last REAL input; the page load is one (the person navigated, and the server counted it)

    const baca = () => { try { return Number(window.localStorage.getItem(KUNCI_AKTIVITAS)) || 0; } catch { return 0; } };
    const simpan = (w: number) => { try { window.localStorage.setItem(KUNCI_AKTIVITAS, String(w)); } catch { /* private window */ } disimpan = w; };
    const terakhir = () => Math.max(lokal, baca());

    const keTerkunci = async (kunciDulu: boolean) => {
      if (selesai) return;
      selesai = true;
      if (kunciDulu) {
        try { await fetch("/api/sesi/kunci", { method: "POST", cache: "no-store" }); } catch { /* the server locks by itself */ }
        kanal?.postMessage("kunci");
      }
      const lanjut = `${window.location.pathname}${window.location.search}`;
      window.location.replace(`${HALAMAN_TERKUNCI}?lanjut=${encodeURIComponent(lanjut)}`);
    };

    const kirimDetak = async () => {
      terkirim = Date.now();
      tertunda = false;
      try {
        const r = await fetch("/api/sesi/detak", { method: "POST", cache: "no-store" });
        if (r.status === 423) void keTerkunci(false);
        else if (r.status === 401) window.location.reload();
      } catch { /* offline: the next activity tries again */ }
    };

    const aktif = () => {
      if (selesai) return;
      const kini = Date.now();
      lokal = kini;
      if (kini - disimpan >= 5_000) simpan(kini);
      setPeringatan(null);
      if (kini - terkirim >= BATAS_SESI.detakDetik * 1000) void kirimDetak();
      else tertunda = true;
    };
    // L-112: what reaches `aktif` from the page is a person's own input, never page code's (isTrusted false)
    const masukan = (e: Event) => {
      if (!e.isTrusted) return;
      nyata = Date.now();
      aktif();
    };
    const gerak = (e: PointerEvent) => {
      if (!e.isTrusted || !(e.movementX || e.movementY)) return;
      nyata = Date.now();
      aktif();
    };
    aktifRef.current = () => { nyata = Date.now(); aktif(); };

    const periksa = () => {
      if (selesai) return;
      const kini = Date.now();
      // L-112 (Sharon, answer 2): media counts only alongside a real input within the lock window
      if (document.visibilityState === "visible" && kini - nyata < BATAS_SESI.kunciDetik * 1000
          && Array.from(document.querySelectorAll("video, audio")).some((x) => !(x as HTMLMediaElement).paused && !(x as HTMLMediaElement).ended)) {
        aktif();
      }
      if (tertunda && kini - terkirim >= BATAS_SESI.detakDetik * 1000) void kirimDetak();
      const diam = kini - terakhir();
      if (diam >= BATAS_SESI.kunciDetik * 1000) void keTerkunci(true);
      else setPeringatan(diam >= BATAS_SESI.peringatanDetik * 1000 ? m : null);
    };

    simpan(lokal);
    for (const e of PERISTIWA) window.addEventListener(e, masukan, { passive: true, capture: true });
    window.addEventListener("pointermove", gerak, { passive: true, capture: true });
    const jam = window.setInterval(periksa, 5_000);
    document.addEventListener("visibilitychange", periksa);
    const pesan = (e: MessageEvent) => { if (e.data === "kunci") void keTerkunci(false); };
    kanal?.addEventListener("message", pesan);
    return () => {
      for (const e of PERISTIWA) window.removeEventListener(e, masukan, { capture: true });
      window.removeEventListener("pointermove", gerak, { capture: true });
      window.clearInterval(jam);
      document.removeEventListener("visibilitychange", periksa);
      kanal?.removeEventListener("message", pesan);
      kanal?.close();
    };
  }, []);

  if (!peringatan) return null;
  const persona = peringatan === "CARD" ? "learner" : "staff";
  return (
    // W3.14 (Batch 2; Daisy, components/IdleWarning and J7Kunci): an attention alert at the TOP of the page, in the flow
    // (it never covers the work), with the clock icon and its own heading; heard once (role="alert"), no countdown.
    <div className="pin-jaga" role="alert">
      <Ikon nama="clock" kelas="pin-jaga-ikon" />
      <div className="pin-jaga-isi">
        <h2 className="pin-jaga-judul">{t("jaga.judul", persona, { locale })}</h2>
        <p>{t("jaga.peringatan", persona, { locale })}</p>
        {/* L-112: a press by a person answers it; a click made by page code does not */}
        <button type="button" className="pin-mbtn pin-mbtn-1" onClick={(e) => { if (e.nativeEvent.isTrusted) aktifRef.current(); }}>{t("jaga.masih", persona, { locale })}</button>
      </div>
    </div>
  );
}
