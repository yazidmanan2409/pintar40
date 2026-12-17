"use client";

import { useEffect } from "react";
import { KUNCI_ISIAN, adaIsianAsing, bacaIsian, hapusSemuaIsian, isianDari, pulihkanIsian, type Bidang } from "@/lib/isian";

/**
 * CR-84 (3): keeps what the person sent in the form named `form`, for one press, and puts it back when the page says
 * that submission was refused (`ditolak`). Draws nothing. The rules are src/lib/isian.ts's.
 */
export default function SimpanIsian({ form, ditolak, pemilik }: { form: string; ditolak: boolean; pemilik: string }) {
  useEffect(() => {
    const f = document.getElementById(form);
    const kunci = KUNCI_ISIAN + form;
    let lalu: string | null = null;
    try {
      // S1: the check of another owner's entry comes FIRST, before anything is read back or drawn: it empties every kept entry of the device
      if (adaIsianAsing(window.sessionStorage, pemilik)) hapusSemuaIsian(window.sessionStorage);
      lalu = window.sessionStorage.getItem(kunci);
      window.sessionStorage.removeItem(kunci);
    } catch { /* storage refused: nothing is kept, nothing restored */ }
    if (!(f instanceof HTMLFormElement)) return;
    const bidang = () => [...f.elements].filter((e): e is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement =>
      e instanceof HTMLInputElement || e instanceof HTMLSelectElement || e instanceof HTMLTextAreaElement) as unknown as Bidang[];
    if (ditolak && pulihkanIsian(bidang(), bacaIsian(lalu), pemilik) > 0) {
      // S2a: a field that shows what it holds in another way (a date with its echo) is told it was filled; it is not a change by the reader
      for (const e of bidang() as unknown as HTMLElement[]) e.dispatchEvent(new Event("pintar:pulih"));
    }
    const simpan = () => {
      try { window.sessionStorage.setItem(kunci, JSON.stringify(isianDari(bidang(), pemilik))); } catch { /* not kept */ }
    };
    f.addEventListener("submit", simpan);
    return () => f.removeEventListener("submit", simpan);
  }, [form, ditolak, pemilik]);
  return null;
}
