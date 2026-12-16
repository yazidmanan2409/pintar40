import Link from "next/link";
import { t, format, type Locale, type Stage } from "@/lib/hle";
import type { Orientation } from "@/lib/assessment-engine/types";
import { tanggal } from "@/lib/tanggal";
import { kalimatDitutupSisa, masihTerbuka } from "@/lib/pengerjaan-kontrak";

/**
 * SCREEN D — ORIENTATION BEFORE COMMITMENT.
 *
 * What a learner may know before the act that starts an assessment: what it
 * is, how many questions, when it closes, what they will be able to do inside
 * it, and how session activity is recorded. Then one button that starts it and
 * one way back out.
 *
 * LOOKING IS NOT COMMITTING (ruled 2026-09-17). Rendering this page reads
 * `assessment_orientation()`, which creates no session, stamps no `started_at`
 * and spends no attempt. The start is a FORM POST rather than a link, on
 * purpose: a link is something a router prefetches, a browser pre-renders and
 * a learner's thumb brushes on a scroll, and any of those would silently spend
 * the single attempt a PAPER assessment allows. The commitment needs a verb.
 *
 * NO DURATION, AND NONE DERIVED (ruled 2026-09-17). The reviewed concept
 * carried an estimated time. No legitimate duration fact exists, and a
 * plausible-looking number is worse than no number: a learner arranges their
 * afternoon around "40 minutes" and the arrangement is the product's fault.
 * `Orientation` has no such field, and this component computes none from item
 * count, hesitation window or anything else.
 *
 * THE CALLER DECIDES WHETHER THIS RENDERS AT ALL. `assessment_orientation()`
 * is gated by `may_start_assessment()` and returns no row when the learner may
 * not begin, so a page that has no orientation shows the refusal — never a
 * disabled version of this screen, which would be an orientation for something
 * that cannot be entered.
 */
export default function OrientasiAsesmen({
  orientasi,
  locale,
  stage,
  mode,
  eyebrow,
  judul,
  mulai,
  kembali,
  zona,
  tidakDihitung = false,
  kini,
}: {
  orientasi: Orientation;
  locale: Locale;
  /** K1: the learner's register for this request (SD, or none): the words of the learner persona only */
  stage?: Stage;
  /** The assessment's school's zone (the owner's ruling, 10 Nov): its closing day on that clock; WIB when none. */
  zona?: string | null;
  /**
   * DAISY-25: which assessment this introduces. The Pemetaan Awal is not a test
   * of the learner, and says so (`pretest.intro`); the Uji Penguasaan has its
   * own line (`posttest.intro`). It used to show the post-test's line for both.
   */
  mode: "PEMETAAN" | "PENGUASAAN";
  /** Course and chapter — where this assessment sits. */
  eyebrow: string;
  /** What this assessment is called to a learner. */
  judul: string;
  /** The form that starts it. A POST, never a link. */
  mulai: React.ReactNode;
  /** The way out, which is always offered. */
  kembali: { href: string; label: string };
  /** AR-C row 4 (ARC-KATA §6): the learner's last sitting here was ended by the teacher and not counted */
  tidakDihitung?: boolean;
  /** AR-C row 4 (Sharon's Q2.1): the request's instant, taken by the server page, for «still open» and the time left;
   *  without it neither is said (a static render) */
  kini?: number;
}) {
  const s = (k: Parameters<typeof t>[0]) => t(k, "learner", { locale, stage });

  // Only affordances that actually exist. Pause is shown when the definition
  // allows it and hidden when it does not, rather than promised and refused.
  const bisa: Array<Parameters<typeof t>[0]> = ["siklus.bisa.tandai"];
  if (orientasi.allows_pause) bisa.push("siklus.bisa.jeda");
  if (orientasi.hesitation_window_seconds != null) bisa.push("siklus.bisa.arah");

  // AR-C row 4 (Sharon's Q2.1): «still open» and the time left are decided here, on the server, from the orientation's
  // own closes_at (the authorised read) at the request's instant; a page served after the close says neither
  const ditutupSisa = kini === undefined ? null : kalimatDitutupSisa(orientasi.closes_at, locale, kini, stage);

  return (
    <>
      <div className="pin-head">
        <p className="pin-eyebrow">{eyebrow}</p>
        <h1 className="pin-h1">{judul}</h1>
        <p className="pin-intro">{s(mode === "PEMETAAN" ? "pretest.intro" : "posttest.intro")}</p>
        {/* D2-R R-d (Daisy §5.1): an Uji Penguasaan says, before it starts, that it offers no help. The database decides
            (the window is withheld on a mode that offers none); this line is drawn on an Uji Penguasaan given no window. A
            certifying Asesmen Mandiri has its own line (Daisy via Bob 02:06Z), drawn when the database says the sitting
            will certify (bersertifikasi, per Sharon), never from the mode name alone */}
        {orientasi.mode === "POST_TEST" && orientasi.hesitation_window_seconds == null ? <p className="pin-sub" data-tanpa-bantuan="">{s("posttest.tanpa_bantuan")}</p> : null}
        {orientasi.mode === "STANDALONE" && orientasi.bersertifikasi === true ? <p className="pin-sub" data-tanpa-bantuan="umum">{s("posttest.tanpa_bantuan_umum")}</p> : null}
      </div>

      {/* ARC-KATA §6: a sitting the teacher ended without counting it is said first (unchanged words); «you can start
          again» follows only while the schedule is still open */}
      {tidakDihitung ? (
        <div className="pin-banner pin-info" role="status" data-tidak-dihitung="">
          <p>{s("sync.diakhiri_guru_tidak_dihitung")}</p>
          {kini !== undefined && masihTerbuka(orientasi.closes_at, kini) ? <p data-mulai-lagi="">{s("siklus.kartu.mulai_lagi")}</p> : null}
        </div>
      ) : null}

      <div className="pin-orient">
        {/* The facts that are true: how many questions, and when it closes.
            Rendered through the same compact fact summary the certificate and
            the commitment shell use, so it stacks on a narrow surface without
            restating the rule. */}
        <dl className="pin-facts">
          <div>
            <dt>{s("siklus.jumlah_soal")}</dt>
            <dd className="pin-num">{format.number(orientasi.item_count, locale)}</dd>
          </div>
          {orientasi.closes_at ? (
            <div>
              <dt>{s("siklus.ditutup")}</dt>
              {/* Daisy R4-C: the close said once, with its hour on the school's clock; the time left quiet under it */}
              <dd className="pin-num">{tanggal(orientasi.closes_at, "hariJam", locale, zona)}</dd>
              {ditutupSisa ? <dd className="pin-meta pin-num" data-ditutup-sisa="">{ditutupSisa}</dd> : null}
            </div>
          ) : null}
        </dl>

        <div>
          <p className="pin-eyebrow">{s("siklus.bisa_lakukan")}</p>
          <ul className="pin-bisa">
            {bisa.map((k) => (
              <li key={k}>{s(k)}</li>
            ))}
          </ul>
        </div>

        {/* Q-15, VERBATIM AS RULED. A quiet paragraph on the well, never an
            alert: the ruling says these records are observation and not
            judgment, and a bordered warning box would say the opposite of the
            words inside it. No category is listed and no device is named. */}
        <div className="pin-catatan">
          <strong>{s("siklus.catatan.judul")}</strong>
          {s("siklus.catatan.isi")}
        </div>

        <div className="pin-actions">
          {mulai}
          <Link className="pin-btn" href={kembali.href}>
            {kembali.label}
          </Link>
        </div>
      </div>
    </>
  );
}
