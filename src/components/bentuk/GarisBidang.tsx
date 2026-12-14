import type { ReactNode } from "react";
import BarisHasil from "@/components/BarisHasil";
import Ikon from "@/components/Ikon";

/**
 * AR-F (F1) · THE LINE BY A FIELD: the refusal that is about this field, said under it, announced, with the alert icon so it is not told by
 * colour alone. It is the one result line (BarisHasil: role="alert" for a refusal, brought into view when it appears) in the field line's
 * own class. One line per refusal: the caller keys it by the result's number, so the same refusal twice in a row is drawn afresh and
 * announced again. Its id is the one the field names in aria-describedby (`idGalat`).
 */
export default function GarisBidang({ id, children }: { id: string; children: ReactNode }) {
  return (
    <BarisHasil nada="gagal" id={id} kelas="pin-galat-bidang">
      <Ikon nama="circle-alert" />
      <span>{children}</span>
    </BarisHasil>
  );
}
