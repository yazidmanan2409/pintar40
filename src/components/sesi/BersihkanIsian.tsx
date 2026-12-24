"use client";

import { useEffect, useRef } from "react";
import { hapusSemuaIsian } from "@/lib/isian";

/**
 * S1 (the owner's shared-device rule): put inside the sign-out form, it empties what the forms of this device kept (src/lib/isian.ts) when
 * the form is sent. Draws nothing. Without script the form still signs out; what a sign-out that did not run this leaves behind is
 * emptied by the next signed-in form that finds another owner's entry (SimpanIsian).
 */
export default function BersihkanIsian() {
  const tanda = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const f = tanda.current?.closest("form");
    if (!f) return;
    const bersih = () => { try { hapusSemuaIsian(window.sessionStorage); } catch { /* storage refused: nothing was kept */ } };
    f.addEventListener("submit", bersih);
    return () => f.removeEventListener("submit", bersih);
  }, []);
  return <span ref={tanda} hidden />;
}
