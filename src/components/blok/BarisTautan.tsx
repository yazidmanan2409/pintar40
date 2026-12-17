import type { ReactNode } from "react";
import Link from "next/link";
import Ikon from "@/components/Ikon";
import TandaTautan from "@/components/TandaTautan";
import { tujuanInternal } from "@/lib/tujuan";

/**
 * BarisTautan — THE ROW THAT IS A LINK (D1 · F2; the design rules' row-link).
 *
 * The whole row is the target, at least 44 px tall (--control-md), the chevron sits at the row's right edge and is hidden from assistive
 * technology (the words are what is read), the focus ring is drawn INSIDE the row (so no ancestor can clip it), and a row with no
 * route is plain text with no chevron and no link.
 *
 * It takes ONLY a root-relative path: `tujuanInternal` (the one destination contract, L-1) refuses `//host`, a full URL, `javascript:`,
 * a backslash spelling and a control character; a refused path makes the row plain text, so a bad path is never a link. A path built
 * from free text is the CALLER's to encode (encodeURIComponent), and a test reads the callers for it.
 *
 * It holds no word of its own: the text is the children the page passes (from its keys), and it tracks nothing, fetches nothing and
 * writes nothing. Colours, sizes and spacing are tokens only.
 */
export default function BarisTautan({ href, children, dataAttr }: { href: string | null; children: ReactNode; dataAttr?: Record<`data-${string}`, string> }) {
  const aman = href === null ? null : tujuanInternal(href, "");
  if (!aman) return <span className="pin-baris-tautan pin-baris-tautan-teks" {...dataAttr}>{children}</span>;
  return (
    <Link href={aman} className="pin-baris-tautan pin-baris-tautan-tautan" {...dataAttr}>
      <span className="pin-baris-tautan-isi">{children}</span>
      <Ikon nama="chevron-right" />
      <TandaTautan />
    </Link>
  );
}
