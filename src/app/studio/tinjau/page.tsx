import { redirect } from "next/navigation";
import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { currentLocale } from "@/lib/locale";
import { t, type HleEvent, type Locale } from "@/lib/hle";
import Kosong from "@/components/Kosong";
import { garisKosong, menungguSaya } from "@/lib/menunggu";
import { studioInstitutions, tabSaya, when, zonaStudio } from "../_lib";
import { judulHalaman } from "@/lib/judul-halaman";
import { KUNCI_SEBAB, KUNCI_STATUS, KUNCI_TUTUP_SEBAB, SEBAB, TUTUP, type Sebab, type StatusLaporan, type Tutup } from "@/lib/laporan-kunci-kontrak";
import BarisHasil from "@/components/BarisHasil";
import TombolKirim from "@/components/TombolKirim";
import SimpanIsian from "@/components/SimpanIsian";
import { tutupLaporanKunciAksi } from "../laporan-kunci-aksi";
import FormStudio, { RadioStudio } from "@/components/studio/FormStudio";
import { isi } from "@/lib/isi";
import { kunciKode } from "@/lib/galat-kontrak";

export const generateMetadata = judulHalaman("/studio/tinjau");

/**
 * Review queue (§4). A reviewer never sees an "approve" affordance for their
 * own draft — but that is presentation. The refusal is the database's: from
 * 0057 the APPROVED transition requires CAN_REVIEW and records the caller as
 * the reviewer, so approving one's own draft is refused whether the button is
 * on the page or not.
 *
 * W1.6 (Batch 3). Each package opens at its «Setujui isi» step, where the reviewer approves it or sends it back to
 * its author with a reason (kembalikan_paket). The queue is Daisy's list (as J1Terbit draws Studio's), in the reader's
 * language (UX-25), and an empty queue is the Empty state.
 */
export default async function Tinjau({ searchParams }: { searchParams: Promise<{ tutup?: string; q?: string; bidang?: string; u?: string }> }) {
  const { tutup, q: soalTutup, bidang, u: tanda } = await searchParams;
  // CR-87: a tab not this person's sends them to Studio's home (src/lib/studio-tab.ts); the database still decides
  if (!(await tabSaya()).includes("tinjau")) redirect("/studio");
  const supabase = await supabaseServer();
  // the owner's ruling (10 Nov): each package's moment on its school's clock (zonaStudio)
  const [institutions, locale, zonaDari] = await Promise.all([studioInstitutions(), currentLocale(), zonaStudio()]);
  const s = (k: HleEvent) => t(k, "staff", { locale });
  const byId = new Map(institutions.map((i) => [i.id, i.name]));

  const [{ data: me }, { data: courses }, tungguAnda] = await Promise.all([
    supabase.rpc("current_person_id"),
    supabase.from("courses")
      .select("id, title, subject, grade_label, institution_id, author_person_id, created_at")
      .eq("status", "IN_REVIEW")
      // L3 (FD-4): read for the working context's place alone, not every school's queue
      .in("institution_id", institutions.map((i) => i.id))
      .order("created_at", { ascending: true }),
    // AR-D (L-69): what waits for this reader beyond the packages in review, the one reading every surface draws
    menungguSaya(),
  ]);

  const rows = (courses ?? []).filter((c) =>
    institutions.some((i) => i.id === c.institution_id && i.capabilities.includes("CAN_REVIEW")));

  // C1w (Daisy Q6): «Perbaikan kunci menunggu konfirmasi», each school's waiting key corrections, by the database's
  // own read (koreksi_kunci_antrean refuses anyone who is neither the owner nor a confirmer there)
  type Antre = { koreksi: string; paket: string | null; kunci_lama: string[]; kunci_baru: string[]; nama_pengaju: string;
    diajukan_pada: string; milik_sendiri: boolean; sekolah: string };
  const antre: Antre[] = (await Promise.all(institutions
    .filter((i) => i.capabilities.includes("CAN_REVIEW") || i.capabilities.includes("CAN_PUBLISH"))
    .map(async (i) => {
      const { data, error } = await supabase.rpc("koreksi_kunci_antrean", { p_institution: i.id });
      return error ? [] : ((data ?? []) as Omit<Antre, "sekolah">[]).map((k) => ({ ...k, sekolah: i.id }));
    }))).flat();

  // E7 (C-8, L-71): wrong-key reports. Only a school's administrator (CAN_PUBLISH) is shown the section; the database's two reads
  // are the authority (the empty answer for anyone else) and do not go through the content tables, so a RECEIVING school's admin
  // reads its own reporters and notes here too. The head of department, a teacher and a learner are shown nothing.
  type Laporan = { laporan: string; angkat: string; sekolah: string; milik: boolean; item: string | null; course: string | null; pelapor: string | null; sebab: Sebab; catatan: string | null;
    status: StatusLaporan; kode: Tutup | null };
  type Masuk = { item: string; course: string; paket: string | null; sekolah: number; laporan: number; sebab: Record<Sebab, number> };
  const adminSekolah = institutions.some((i) => i.capabilities.includes("CAN_PUBLISH"));
  const [laporanSekolah, laporanMasuk] = adminSekolah
    ? await Promise.all([
        supabase.rpc("kunci_laporan_sekolah").then(({ data, error }) => (error ? [] : ((data ?? []) as Laporan[]))),
        supabase.rpc("kunci_laporan_masuk").then(({ data, error }) => (error ? [] : ((data ?? []) as Masuk[]))),
      ])
    : [[] as Laporan[], [] as Masuk[]];

  return (
    <div className="pin-studio-halaman">
      <h2 className="pin-studio-h3">{s("studio.tinjau.judul")}</h2>
      {/* Daisy C6 (amends ARD-KATA §4, accepted by Bob): no «Menunggu Anda» block on this page. Its own list heading and its cards
          say what waits for this reader to confirm; Studio home and /pimpinan carry the block. The empty line below is still
          guarded by the reading, so «nothing waits» is never said over a correction that waits elsewhere. */}
      {antre.length > 0 ? (
        <section className="pin-studio-halaman" aria-labelledby="pin-antre-kunci" data-antre-kunci={antre.length}>
          <h3 id="pin-antre-kunci" className="pin-studio-h3">{s("studio.kunci.antrean")}</h3>
          <div className="pin-list">
            {antre.map((k) => (
              <Link key={k.koreksi} href={`/studio/tinjau/kunci/${k.koreksi}`} className="pin-row" data-koreksi={k.koreksi}>
                <span className="pin-title">{s("studio.kunci.halaman")}</span>
                <span className="pin-rowmeta">
                  <span>{isi(s("studio.kunci.antrean.baris"), {
                    paket: k.paket ?? "—",
                    lama: k.kunci_lama.join(", "),
                    baru: k.kunci_baru.join(", "),
                    nama: k.nama_pengaju,
                    waktu: when(k.diajukan_pada, locale, zonaDari(k.sekolah)),
                  })}</span>
                  {k.milik_sendiri ? <span>{s("studio.kunci.orang_kedua")}</span> : null}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      {adminSekolah ? (
        <section className="pin-studio-halaman" aria-labelledby="pin-laporan-kunci" data-laporan-kunci={laporanSekolah.length + laporanMasuk.length}>
          <h3 id="pin-laporan-kunci" className="pin-studio-h3">{s("studio.tinjau.laporan.judul")}</h3>
          {tutup === "ok" ? <BarisHasil nada="ok">{s("studio.tinjau.laporan.tutup.selesai")}</BarisHasil> : null}
          {/* S1: a refusal that names the reason's field is said by that field alone (FormTutup); the section's generic line is for the failures nobody named */}
          {tutup === "gagal" && bidang !== "sebab" ? <BarisHasil nada="gagal">{s("galat.action_failed")}</BarisHasil> : null}
          {laporanSekolah.length === 0 && laporanMasuk.length === 0 ? (
            <Kosong jenis="belum" kalimat={s("studio.tinjau.laporan.kosong")} />
          ) : (
            <>
              {laporanSekolah.some((l) => l.milik) || laporanMasuk.length > 0 ? <p className="pin-meta">{s("studio.tinjau.laporan.arti.pemilik")}</p> : null}
              {laporanSekolah.some((l) => !l.milik) ? <p className="pin-meta">{s("studio.tinjau.laporan.arti.penerima")}</p> : null}
              <div className="pin-list">
                {laporanSekolah.map((l, i) => (
                  <div key={l.angkat} className="pin-row" data-laporan={l.milik ? "pemilik" : "penerima"} data-laporan-status={l.status}>
                    <span className="pin-title">
                      {isi(s("studio.tinjau.laporan.baris"), { pelapor: l.pelapor ?? "—", sebab: s(KUNCI_SEBAB[l.sebab]) })}
                    </span>
                    <span className="pin-rowmeta">
                      {/* D5B-1: the state is a label beside its line; a closed report says how it was closed */}
                      <strong>{s(KUNCI_STATUS[l.status])}{l.status === "DISMISSED" && l.kode ? ` · ${s(KUNCI_TUTUP_SEBAB[l.kode])}` : ""}</strong>
                      {l.catatan ? <span>{isi(s("studio.tinjau.laporan.catatan"), { catatan: l.catatan })}</span> : null}
                      {l.milik && l.course ? <Link href={`/studio/paket/${l.course}`}>{s("studio.tinjau.laporan.buka")}</Link> : null}
                      {l.milik && l.item && l.status === "OPEN" && laporanSekolah.findIndex((x) => x.item === l.item && x.status === "OPEN") === i
                        ? <FormTutup tanda={tanda} item={l.item} s={s} ditolak={tutup === "gagal" && soalTutup === l.item} bidangTutup={tutup === "gagal" && soalTutup === l.item && bidang === "sebab"} pemilik={me ?? ""} /> : null}
                    </span>
                  </div>
                ))}
                {laporanMasuk.map((m) => (
                  <div key={m.item} id={`laporan-${m.item}`} className="pin-row" data-laporan-masuk={m.item}>
                    <span className="pin-title">{s("studio.kunci.laporan.judul")}</span>
                    <span className="pin-rowmeta">
                      <span>{isi(s(m.laporan === 1 ? "studio.kunci.laporan.jumlah.satu" : "studio.kunci.laporan.jumlah.banyak"), {
                        n: String(m.laporan),
                      })}</span>
                      {SEBAB.filter((k) => (m.sebab[k] ?? 0) > 0).map((k) => <span key={k}>{s(KUNCI_SEBAB[k])}: {m.sebab[k]}</span>)}
                      <Link href={`/studio/paket/${m.course}`}>{s("studio.tinjau.laporan.buka")}</Link>
                      <FormTutup tanda={tanda} item={m.item} s={s} ditolak={tutup === "gagal" && soalTutup === m.item} bidangTutup={tutup === "gagal" && soalTutup === m.item && bidang === "sebab"} pemilik={me ?? ""} />
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      ) : null}
      {rows.length === 0 ? (
        // AR-D (L-69): «nothing is waiting on your review» is said only while no correction waits, in the list above or in
        // the reading: it was said under a waiting correction
        antre.length === 0 && garisKosong(tungguAnda, ["koreksi"]) ? <Kosong jenis="belum" kalimat={s("studio.tinjau.kosong")} /> : null
      ) : (
        <div className="pin-list">
          {rows.map((c) => (
            <Link key={c.id} href={`/studio/paket/${c.id}`} className="pin-row">
              <span className="pin-title">{c.title}</span>
              <span className="pin-rowmeta">
                <span>{c.subject} · {c.grade_label} · {byId.get(c.institution_id) ?? ""} · {when(c.created_at, locale, zonaDari(c.institution_id))}</span>
                {c.author_person_id && c.author_person_id === me ? <span>{s("studio.tinjau.bukan_penulis")}</span> : null}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** E7: the owner's decider closes a question's open reports without changing the key: a required closed reason, the one button. */
function FormTutup({ item, s, ditolak, bidangTutup, tanda, pemilik }: { item: string; s: (k: HleEvent) => string; ditolak: boolean; bidangTutup: boolean; tanda?: string; pemilik: string }) {
  return (
    <FormStudio aksi={tutupLaporanKunciAksi} awalan={`tutup-${item}`} hasil={bidangTutup ? { bidang: "sebab", kalimat: s(kunciKode("ACTION_INPUT_INVALID")), nomor: /^[a-z0-9]{6}$/.test(tanda ?? "") ? tanda : "0" } : null} id={`tutup-${item}`} className="pin-form" data={{ tutup: item }}>
      <SimpanIsian form={`tutup-${item}`} ditolak={ditolak} pemilik={pemilik} />
      <input type="hidden" name="item" value={item} />
      <RadioStudio nama="sebab" legenda={s("studio.tinjau.laporan.tutup.sebab")} kelasPilihan="pin-check" required
        pilihan={TUTUP.map((k) => ({ nilai: k, teks: s(KUNCI_TUTUP_SEBAB[k]) }))} />
      <TombolKirim sibuk={s("tombol.memproses")}>{s("studio.tinjau.laporan.tutup")}</TombolKirim>
    </FormStudio>
  );
}
