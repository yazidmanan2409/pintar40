import type { ReactNode } from "react";

/**
 * Bagian — THE SECTION (D1 · F3; the design rules' one section primitive, R4 / S-2).
 *
 * An eyebrow label, an optional letter badge, and a heading whose LEVEL IS FIXED BY ITS POSITION: `tingkat` is 2 (a section of the page,
 * whose title is the h1) or 3 (a section inside a section), so no section is the exception and a page never skips a level. The badge is
 * decoration (aria-hidden); the heading is what is read, and the section is named by it. THE `id` IS THE HEADING'S, so an in-page anchor (#id) lands ON
 * the heading, which takes focus (tabIndex -1) and clears the sticky header (scroll-margin in globals.css); an id on the section would land the anchor
 * above the eyebrow, under the header, with focus nowhere (the browser layer, D1-B04, found exactly that).
 *
 * It holds no word of its own: the label, the badge letter and the title are what the page passes from its keys. It tracks nothing,
 * fetches nothing, writes nothing. Colours, sizes and spacing are tokens only. D1 lands it unused except on its own static page; its
 * first pages are S2b's.
 *
 * `kataHuruf` (S2b): the word that names a lettered section («Bagian»), from the page's key; given it, the letter is READ ALOUD («Bagian A»)
 * through screen-reader-only text while the badge itself stays decoration (KESETIAAN #4: a lettered section is read with its letter).
 *
 * `className` and `dataAttr` (S2b) pass a page's own layout class and its `data-*` hooks through to the section, so a page that tests and
 * print rules read by those hooks keeps them while it takes the primitive (they hold no word and change nothing about the heading).
 */
export default function Bagian({ id, tingkat, label, huruf, judul, children, className, dataAttr, kataHuruf }: { id: string; tingkat: 2 | 3; label?: ReactNode; huruf?: string; judul: ReactNode; children?: ReactNode; className?: string; dataAttr?: Record<`data-${string}`, string>; kataHuruf?: string }) {
  const Judul = tingkat === 3 ? "h3" : "h2";
  return (
    <section aria-labelledby={id} className={className ? `pin-bagian ${className}` : "pin-bagian"} {...dataAttr}>
      {label || huruf ? (
        <p className="pin-bagian-eyebrow">
          {huruf && kataHuruf ? <span className="pin-sr">{kataHuruf} </span> : null}
          {huruf ? <span className="pin-bagian-huruf" aria-hidden="true">{huruf}</span> : null}
          {huruf && kataHuruf ? <span className="pin-sr">{huruf}</span> : null}
          {label ? <span>{label}</span> : null}
        </p>
      ) : null}
      <Judul id={id} tabIndex={-1} className="pin-bagian-judul">{judul}</Judul>
      {children}
    </section>
  );
}
