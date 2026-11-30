"use client";

import { useEffect } from "react";

/**
 * AR-A (L-106 × CI-1b L-105): THE PAGE'S ADDRESS NAMES THE CERTIFICATE IT SHOWS.
 *
 * /belajar/{t}/sertifikat opens the chain's current end. «Cetak» re-reads the page before it prints (AksiCetak,
 * router.refresh) and SegarkanKeadaan re-reads it on focus: on the bare address that re-read would resolve to whatever
 * the end is NOW, so a page that showed a certificate replaced since it loaded would print the newer credential, one the
 * reader never saw. Once the page has shown a certificate, its address is pinned to that one (?sertifikat={id}, a
 * replaceState Next's router follows), so every re-read reads the certificate on screen: replaced, it shows the banner and
 * prints the notice (CI-1b), as it did before the chain had an end.
 */
export default function SematkanSertifikat({ id }: { id: string }) {
  useEffect(() => {
    const u = new URL(window.location.href);
    if (u.searchParams.get("sertifikat") === id) return;
    u.searchParams.set("sertifikat", id);
    // null, as Next documents: a call carrying the router's own state is taken as its own and not synced to the router
    window.history.replaceState(null, "", u.toString());
  }, [id]);
  return null;
}
