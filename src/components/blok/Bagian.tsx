import type { ReactNode } from "react";

/**
 * Bagian — THE SECTION (D1 · F3; the design rules' one section primitive, R4 / S-2).
 *
 * An eyebrow label, an optional letter badge, and a heading whose LEVEL IS FIXED BY ITS POSITION: `tingkat` is 2 (a section of the page,
 * whose title is the h1) or 3 (a section inside a section), so no section is the exception and a page never skips a level. The badge is
 * decoration (aria-hidden); the heading is what is read, and the section is named by it. The heading takes focus (tabIndex -1) and clears the
 * sticky header when an in-page anchor lands on it (scroll-margin in globals.css).
 *
 * It holds no word of its own: the label, the badge letter and the title are what the page passes from its keys. It tracks nothing,
 * fetches nothing, writes nothing. Colours, sizes and spacing are tokens only. D1 lands it unused except on its own static page; its
 * first pages are S2b's.
 */
export default function Bagian({ id, tingkat, label, huruf, judul, children }: { id: string; tingkat: 2 | 3; label?: ReactNode; huruf?: string; judul: ReactNode; children?: ReactNode }) {
  const idJudul = `${id}-judul`;
  const Judul = tingkat === 3 ? "h3" : "h2";
  return (
    <section id={id} aria-labelledby={idJudul} className="pin-bagian">
      {label || huruf ? (
        <p className="pin-bagian-eyebrow">
          {huruf ? <span className="pin-bagian-huruf" aria-hidden="true">{huruf}</span> : null}
          {label ? <span>{label}</span> : null}
        </p>
      ) : null}
      <Judul id={idJudul} tabIndex={-1} className="pin-bagian-judul">{judul}</Judul>
      {children}
    </section>
  );
}
