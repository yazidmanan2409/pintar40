// E20: «nothing hidden or covered», measured. Sideways scroll, and text printed over other text (two visible text runs
// from different elements whose boxes cross by more than a third of the smaller one). Skips closed or fixed layers.
export async function ukur(p) {
  return p.evaluate(() => {
    const lebih = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const lihat = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0 || s.position === "fixed" || s.position === "sticky") return false; if (x.classList?.contains("pin-sr") || (x.tagName === "DETAILS" && !x.open && !e.closest("summary"))) return false; if (s.position === "absolute" && (x.offsetWidth <= 1 || x.offsetHeight <= 1)) return false; } return true; };
    const kotak = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) { const isi = t.textContent.trim(); const e = t.parentElement; if (!isi || !e || ["SCRIPT", "STYLE", "NOSCRIPT", "OPTION"].includes(e.tagName) || !lihat(e)) continue; const r = document.createRange(); r.selectNodeContents(t); for (const k of r.getClientRects()) if (k.width > 2 && k.height > 2) kotak.push({ k, e, isi }); }
    const tumpuk = [];
    for (let i = 0; i < kotak.length; i++) for (let j = i + 1; j < kotak.length; j++) { const a = kotak[i], b = kotak[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const x = Math.min(a.k.right, b.k.right) - Math.max(a.k.left, b.k.left), y = Math.min(a.k.bottom, b.k.bottom) - Math.max(a.k.top, b.k.top);
      if (x > 6 && y > Math.min(a.k.height, b.k.height) / 3) tumpuk.push(`«${a.isi.slice(0, 30)}» over «${b.isi.slice(0, 30)}»`); }
    // text cut off: a box wider than its own clipping parent
    const terpotong = [...document.querySelectorAll("button, a, td, th, h1, h2, h3, label")].filter((e) => lihat(e) && e.clientWidth > 0 && e.scrollWidth - e.clientWidth > 4 && getComputedStyle(e).overflow !== "visible").map((e) => e.innerText.trim().slice(0, 30)).filter(Boolean);
    return { lebih, tumpuk: tumpuk.slice(0, 4), jumlah: tumpuk.length, terpotong: terpotong.slice(0, 4) };
  });
}
