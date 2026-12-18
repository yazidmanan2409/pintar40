import { UMPAN_BALIK_TERBUKA } from "@/lib/umpanbalik-kontrak";
import Link from "next/link";
import Bagian from "@/components/blok/Bagian";
import Kosong from "@/components/Kosong";
import { t, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import * as pim from "@/lib/pimpinan";
import { berstruktur, nilaiMetrik } from "@/lib/nilai-metrik";
import NilaiLaporan from "@/components/bukti/NilaiLaporan";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import RingkasKesiapan from "@/components/pimpinan/RingkasKesiapan";
import AngkaTerkelola from "@/components/pimpinan/AngkaTerkelola";
import { BarisLingkup, BelumDapat, KartuKetiadaan, tertahanBelumCukup } from "@/components/bukti";
import { judulHalaman } from "@/lib/judul-halaman";
import { supabaseServer } from "@/lib/supabase/server";
import { isi } from "@/lib/isi";

export const generateMetadata = judulHalaman("/pimpinan/[simpul]");

export const dynamic = "force-dynamic";

/**
 * ONE PART OF THE SCHOOL, LOOKED AT DELIBERATELY.
 *
 * The second step of the journey the WP1 ruling describes: aggregate by default,
 * then a legitimate branch, then a roster, then one named learner. Nothing here
 * is a new kind of reading — it is the home's evidence section at one chosen
 * node, plus the way into the roster beneath it.
 *
 * THE NODE IN THE URL IS NEVER TRUSTED. `simpulDalamLingkup` asks
 * `management_scope_over_node` about it on every request, so a hand-edited
 * segment naming a department in another faculty, or a uuid that is nobody, both
 * arrive at the same refusal page — which has no slot for a reason precisely so
 * one cannot leak.
 *
 * THE BRANCH BELOW IS NAVIGATION AND NOT A CLAIM. `cabang()` filters on `jalur`
 * in Postgres and re-checks here, throwing if anything outside the reader's
 * confirmed scopes survives. What it lists is where this reader may go next, and
 * every one of those places re-decides on arrival.
 */
export default async function SimpulPimpinan({
  params,
}: {
  params: Promise<{ simpul: string }>;
}) {
  const { simpul } = await params;
  const locale = await currentLocale();
  const s = (k: string) => t(k as HleEvent, "staff", { locale });

  const node = await pim.simpulDalamLingkup(simpul);
  if (!node) {
    return (
      <HalamanPenolakan
        messageKey="pimpinan.ditolak"
        persona="staff"
        locale={locale}
        backHref="/pimpinan"
      />
    );
  }

  const [bukti, bawah, soalRingkas] = await Promise.all([
    pim.buktiPimpinan(node.id, node.institusi),
    pim.cabang([node.id]),
    // E7b: the head of department's questions, and how many of the school's reports on them are decided. The database refuses everyone who is
    // not a head of department over this node (a dean, say): the section is then simply not offered, and the refusal tells nothing
    supabaseServer().then((d) => d.rpc("kunci_soal_ringkas", { p_node: node.id })).then((r) => (r.error ? null : (r.data as { dilaporkan: number; diputuskan: number } | null))),
  ]);

  // S2b (Z-UX's S2B-Q2): a leader's class node page draws no class Murid card (class.participants): nobody, one learner and too few read alike; the school total is a whole-school card
  const angka = bukti.filter((e) => e.status === "ok").filter((e) => e.metric_id !== "class.participants");
  const absen = bukti.filter((e) => e.status !== "ok").filter((e) => e.metric_id !== "class.participants");
  // The node itself comes back from its own subtree; it is where the reader
  // already is, not somewhere to go. W11: nor are the hidden Jenjang and Reguler.
  const lain = pim.bagianDiBawah(node.id, bawah);

  return (
    <>
      <CangkangPengalaman locale={locale} kind="pimpinan" current="pimpinan" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href="/pimpinan">
          ← {s("nav.pimpinan")}
        </Link>
        <BarisLingkup scope={{ path: [node.nama] }} locale={locale} />

        <div className="pin-head">
          <p className="pin-eyebrow">{s("pimpinan.eyebrow")}</p>
          <h1 className="pin-h1">{node.nama}</h1>
        </div>

        <Bagian id="pin-bukti" tingkat={2} judul={s("pimpinan.bukti.judul")}>
          {bukti.length === 0 ? (
            <Kosong jenis="belum" kalimat={s("pimpinan.bukti.kosong")} />
          ) : (
            // W3.9 (RV-9): the figures and the absence cards under them are spaced by the layout gap, never touching
            <div className="pin-bukti-tumpuk">
              {angka.length > 0 ? (
                <div className="pin-grid2">
                  {angka.map((e, i) => (
                    <AngkaTerkelola
                      key={e.metric_id ?? `angka-${i}`}
                      entry={e}
                      value={nilaiMetrik(e.metric_id, e.value, locale)}
                      rincian={berstruktur(e.value) ? <NilaiLaporan entry={e} locale={locale} persona="staff" /> : undefined}
                      locale={locale}
                    />
                  ))}
                </div>
              ) : null}
              {/* S2b (spec row 3): withheld for too few: one neutral sentence for the block, each figure its name and the one phrase, no count */}
              <BelumDapat entries={absen.filter((e) => e.metric_id !== "institution.participants")} locale={locale} persona="staff" />
              {absen.filter((e) => e.metric_id === "institution.participants" || !tertahanBelumCukup(e)).map((e, i) => (
                <KartuKetiadaan
                  key={e.metric_id ?? `absen-${i}`}
                  entry={e}
                  locale={locale}
                  persona="staff"
                />
              ))}
            </div>
          )}
        </Bagian>

        <RingkasKesiapan entries={bukti} locale={locale} />

        {/* E7b: the questions of this part of the school, for a head of department; the outcome of a report is read here (no notification) */}
        {soalRingkas ? (
          <Bagian id="pin-soal" tingkat={2} judul={s("pimpinan.soal.bagian")}>
            <p className="pin-mm">{s("pimpinan.soal.bagian.arti")}</p>
            {soalRingkas.diputuskan > 0 ? (
              <p className="pin-meta" data-soal-ringkas="">
                <Link href={`/pimpinan/${encodeURIComponent(node.id)}/soal`}>
                  {isi(s(soalRingkas.diputuskan === 1 ? "pimpinan.soal.diputuskan.satu" : "pimpinan.soal.diputuskan.banyak"), {
                    n: String(soalRingkas.diputuskan),
                  })}
                </Link>
              </p>
            ) : null}
            <Link className="pin-btn" href={`/pimpinan/${encodeURIComponent(node.id)}/soal`}>{s("pimpinan.soal.buka")}</Link>
          </Bagian>
        ) : null}

        {/* WP7C. One more thing this part of the school has, reached the same
            way the roster is. It is a LIST of rounds, one class and one
            educator each: nothing on the other side of this link adds two
            classes together, and nothing compares two educators. */}
        {/* Z D-6: dark while the round is (UMPAN_BALIK_TERBUKA) */}
        {UMPAN_BALIK_TERBUKA ? (
          <Bagian id="pin-ub" tingkat={2} judul={s("umpanbalik.pimpinan.judul")}>
            <p className="pin-mm">{s("umpanbalik.pimpinan.sub")}</p>
            <Link className="pin-btn" href={`/pimpinan/${encodeURIComponent(node.id)}/umpan-balik`}>
              {s("umpanbalik.pimpinan.buka")}
            </Link>
          </Bagian>
        ) : null}

        <Bagian id="pin-murid" tingkat={2} judul={s("pimpinan.murid.judul")}>
          <p className="pin-mm">{s("pimpinan.murid.sub")}</p>
          <Link className="pin-btn" href={`/pimpinan/${encodeURIComponent(node.id)}/murid`}>
            {s("pimpinan.murid.judul")}
          </Link>
        </Bagian>

        {lain.length > 0 ? (
          <Bagian id="pin-bawah" tingkat={2} judul={s("pimpinan.lingkup.judul")}>
            <ul className="pin-list">
              {lain.map((n) => (
                <li key={n.id}>
                  <Link href={`/pimpinan/${encodeURIComponent(n.id)}`}>{n.nama}</Link>
                </li>
              ))}
            </ul>
          </Bagian>
        ) : null}
      </main>
      <KakiPintar className="pin-noprint" />
    </>
  );
}

