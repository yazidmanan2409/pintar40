import type { CSSProperties } from "react";

/**
 * Where a card stands beside a control of the shell (DC-44). «Bantuan» stands top right for a pupil and at the foot of the left column for staff, so the card opens from the edges the control is nearest, towards the
 * middle, and lies wholly inside the window wherever that is. `ruang` is the height left on the side it opens to, for a card that may be taller than that; it is null for a control kept in a closed menu, which has
 * no box to stand beside: the card then waits at the right, at the stylesheet's own height.
 */
export function letakSamping(
  r: { left: number; top: number; right: number; bottom: number; width: number; height: number },
  lebar: number,
  tinggi: number,
): { kotak: CSSProperties; ruang: number | null } {
  if (r.width === 0) return { kotak: { right: 8 }, ruang: null };
  const kiri = r.left + r.width / 2 < lebar / 2;
  const samping = Math.max(8, kiri ? r.left : lebar - r.right);
  const atas = r.top + r.height / 2 <= tinggi / 2;
  return {
    kotak: {
      ...(kiri ? { left: samping } : { right: samping }),
      ...(atas ? { top: r.bottom + 8 } : { top: "auto", bottom: tinggi - r.top + 8 }),
      maxWidth: `calc(100% - ${samping + 8}px)`,
    },
    ruang: (atas ? tinggi - r.bottom : r.top) - 16,
  };
}
