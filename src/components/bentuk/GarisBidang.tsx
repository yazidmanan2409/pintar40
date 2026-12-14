import type { ReactNode } from "react";
import Ikon from "@/components/Ikon";

/**
 * AR-F (F1) · THE LINE BY A FIELD: the refusal that is about this field, said under it, announced (`role="alert"`), with the alert icon
 * so it is not told by colour alone. One line per refusal: the caller keys it by the result's number, so the same refusal twice in a row is
 * drawn afresh and announced again. Its id is the one the field names in aria-describedby (`idGalat`).
 */
export default function GarisBidang({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className="pin-galat-bidang" id={id} role="alert">
      <Ikon nama="circle-alert" />
      <span>{children}</span>
    </p>
  );
}
