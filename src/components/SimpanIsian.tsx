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
    const isian = bacaIsian(lalu);
    const isi = () => {
      if (pulihkanIsian(bidang(), isian, pemilik) > 0) {
        // S2a: a field that shows what it holds in another way (a date with its echo) is told it was filled; it is not a change by the reader
        for (const e of bidang() as unknown as HTMLElement[]) e.dispatchEvent(new Event("pintar:pulih"));
      }
    };
    const susulan: number[] = [];
    if (ditolak) {
      isi();
      // S2a: React puts a form's fields back to their defaults when its action ends, which can come after this: what is still empty by then is filled once more,
      // never what the reader has typed since (a field with a value is left alone)
      const kosong = () => bidang().filter((b) => b.type === "hidden" || (b.type === "checkbox" || b.type === "radio" ? !b.checked : b.value === ""));
      // the fields below this one in the form mount AFTER this effect: a field that shows its value another way (a date with its echo) listens only once it is mounted,
      // so every pass tells all of them again
      for (const ms of [0, 120, 600]) susulan.push(window.setTimeout(() => {
        pulihkanIsian(kosong(), isian, pemilik);
        for (const e of bidang() as unknown as HTMLElement[]) e.dispatchEvent(new Event("pintar:pulih"));
      }, ms));
    }
    const simpan = () => {
      try { window.sessionStorage.setItem(kunci, JSON.stringify(isianDari(bidang(), pemilik))); } catch { /* not kept */ }
    };
    f.addEventListener("submit", simpan);
    return () => { f.removeEventListener("submit", simpan); for (const t of susulan) window.clearTimeout(t); };
  }, [form, ditolak, pemilik]);
  return null;
}
