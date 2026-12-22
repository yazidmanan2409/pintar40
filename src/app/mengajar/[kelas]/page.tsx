import { UMPAN_BALIK_TERBUKA } from "@/lib/umpanbalik-kontrak";
import Link from "next/link";
import { t, format, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import * as ajar from "@/lib/pengajar";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import BarisHasil from "@/components/BarisHasil";
import Kosong from "@/components/Kosong";
import HalamanPenolakan from "@/components/HalamanPenolakan";
import { BarisLingkup } from "@/components/bukti";
import PemilihKelas from "@/components/mengajar/PemilihKelas";
import AkhiriPenugasan from "@/components/mengajar/AkhiriPenugasan";
import UbahJadwal from "@/components/mengajar/UbahJadwal";
import { kodePenugasanDari } from "@/lib/penugasan-kontrak";
import Koleksi from "@/components/koleksi/Koleksi";
import { halamanKoleksi, kueriDiminta, susunKoleksi } from "@/components/koleksi/aturan";
import { adaBuktiSoal, kataAnggota } from "@/lib/mengajar";
import { alamatCatatan } from "@/lib/pengembangan-kontrak";
import { judulHalaman } from "@/lib/judul-halaman";
import { tanggal } from "@/lib/tanggal";
import { zonaSekolah } from "@/lib/zona-sekolah";
import { judulAsesmen } from "@/lib/judul-asesmen";
import { labelTanggal } from "@/lib/berjalan-tampil";
import { supabaseServer } from "@/lib/supabase/server";
import Ikon from "@/components/Ikon";
import MenungguAnda from "@/components/menunggu/MenungguAnda";
import { menungguSaya, rute } from "@/lib/menunggu";
import { tempatSaya } from "@/lib/konteks-server";
import { isi, tanpaCelah } from "@/lib/isi";
import Bagian from "@/components/blok/Bagian";
import BarisTautan from "@/components/blok/BarisTautan";
import { kepalaKelas, aksiUtama, teksKepala, kemajuanKepala } from "@/lib/kepala-kelas";

export const generateMetadata = judulHalaman("/mengajar/[kelas]");

export const dynamic = "force-dynamic";

/**
 * SCREEN B — one class, as a teaching context.
 *
 * THE TITLE NAMES WHAT IS BEING LOOKED AT, NOT WHO OWNS IT. "Anda sedang
 * melihat" over the class name, and an intro that says why this class appears
 * at all: the school assigned this reader to a scope that contains it. PINTAR
 * has no concept of a class belonging to a teacher and this screen does not
 * invent one — which is also the honest thing to say, because the authority
 * behind most of what follows is institution-wide rather than class-bound.
 *
 * MAKING AVAILABLE IS NOT PUBLISHING, said where an educator would ask. An
 * EDUCATOR holds CAN_DRAFT and CAN_ASSIGN_LEARNING and does not hold
 * CAN_PUBLISH; the sentence under the material list says so in the product's
 * own words rather than leaving a teacher to discover it at a refusal.
 *
 * MATERIAL IS LISTED AS THE SCHOOL PUBLISHES IT. The reviewed concept listed
 * chapters with their own availability. PINTAR publishes a `plp_releases` row
 * per COURSE and the chapters are `modules` inside it, so a per-chapter window
 * would be a fact no row carries. The rows are therefore the material the
 * school actually released, with the window the assignment actually holds.
 */
export default async function Kelas({
  params,
  searchParams,
}: {
  params: Promise<{ kelas: string }>;
  searchParams: Promise<{ sedia?: string; cari?: string | string[]; hal?: string | string[]; akhiri?: string; kode?: string; diakhiri?: string; jadwal?: string; jadwal_diubah?: string }>;
}) {
  const { kelas: id } = await params;
  const sp = await searchParams;
  const { sedia } = sp;
  const locale = await currentLocale();
  const s = (k: HleEvent) => t(k, "educator", { locale });

  const ctx = await ajar.kelas(id);
  if (!ctx) {
    return (
      <HalamanPenolakan
        locale={locale}
        persona="educator"
        backHref="/mengajar"
        backKey="mengajar.kembali"
      />
    );
  }

  const [fakta, tugas, semuaAsesmen, terbit, riwayat, zona, tungguAnda, tempat] = await Promise.all([
    ajar.faktaKelas(id),
    ajar.penugasan(id),
    // S3a: the headline also speaks of a closed and of a scheduled assessment (an existing read with its effective states asked for; the sections below keep the open ones)
    ajar.berjalan([id], ["OPEN", "CLOSED", "SCHEDULED"]),
    ajar.terbitan(ctx.ini.institusi, id),
    ajar.riwayatPenugasan(id),
    supabaseServer().then((c) => zonaSekolah(c, ctx.ini.institusi)),
    // AR-D (C-4): what waits for this reader to decide, the one reading every surface draws
    menungguSaya(),
    tempatSaya(),
  ]);
  const buka = semuaAsesmen.filter((b) => b.keadaan === "OPEN");
  const pd = ctx.ini.jenis === "PARTICIPANT";
  // S3a (R1): the headline and the one primary action come from the readings already held; the page decides nothing of its own
  const kepala = kepalaKelas({ pd, murid: fakta.murid.length, tugas: semuaAsesmen });
  const kemajuan = kepala.length > 0 ? kemajuanKepala({ pd, murid: fakta.murid.length, tugas: semuaAsesmen }) : null;
  const utama = aksiUtama({ pd, tugas: semuaAsesmen });
  // W3.5 (Daisy, J2Kelas): the roster searched and paged (alphabetical, 50 a page, the total kept)
  const rosterHalaman = susunKoleksi(fakta.murid, { nama: (m) => m.nama, kueri: kueriDiminta(sp.cari), halaman: halamanKoleksi(sp.hal), ukuran: 50 });

  // W2.21: only an assignment still in force holds the class's place for its release; one ended or withdrawn stays
  // listed as history and its release is offered again («Siap disediakan»)
  const punya = new Set(tugas.filter(ajar.masihBerlaku).map((x) => x.releaseId));
  const diakhiri = tugas.find((x) => x.id === sp.akhiri && x.status === "ACTIVE") ?? null;
  const pratinjau = diakhiri ? await ajar.pratinjauAkhiri(diakhiri.id) : null;
  // A1: «Ubah jadwal», one lesson in force at a time (never a professional-learning class's here: the database refuses it)
  const dijadwal = adaBuktiSoal(ctx.ini.jenis) ? tugas.find((x) => x.id === sp.jadwal && x.status === "ACTIVE") ?? null : null;
  const aktif = tugas.filter((x) => x.status === "ACTIVE" && !x.berakhir);
  // Daisy (435a2856, §1.1): the working list holds what a teacher can act on; what has ended or been withdrawn moves to
  // one closed disclosure below it, newest first, so a lesson withdrawn and offered again appears once up there
  const kerja = tugas.filter((x) => x.status !== "ENDED" && x.status !== "WITHDRAWN");
  const selesaiTugas = tugas.filter((x) => x.status === "ENDED" || x.status === "WITHDRAWN")
    .sort((p, q) => (riwayat.get(q.id)?.pada ?? "").localeCompare(riwayat.get(p.id)?.pada ?? ""));
  const judulMateri = (k: string) => k || s("mengajar.materi.tanpa_judul");
  // C1w (Daisy C1-B2, C1-R2): a release the publisher stopped or replaced says so on its row, never «Ditarik»
  const keadaanRilis = await ajar.keadaanTerbitanKelas(kerja);

  return (
    <>
      <CangkangPengalaman locale={locale} kind="pengajar" current="kelas" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href="/mengajar">
          ← {s("mengajar.kembali")}
        </Link>
        <BarisLingkup
          scope={{
            institution: ctx.konteks.institusi?.nama ?? null,
            path: [ctx.ini.nama],
            period: ctx.konteks.periode,
          }}
          locale={locale}
        />

        <div className="pin-head">
          <p className="pin-eyebrow">{s("mengajar.melihat")}</p>
          <h1 className="pin-h1">{ctx.ini.nama}</h1>
          {/* S3a (R1), block 02: ONE sentence about the state of the class, directly under the title, before everything else; a professional-learning class has none.
              The bar is decoration (the sentence carries every number), so it is hidden from assistive technology and has no role. */}
          {kepala.length > 0 ? (
            <div className="pin-kepala-blok">
              <p className="pin-kepala" data-kepala="">{teksKepala(kepala, locale, zona)}</p>
              {kemajuan !== null ? <div className="pin-kepala-bar" data-tally="" aria-hidden="true"><span style={{ width: `${Math.round(kemajuan * 100)}%` }} /></div> : null}
            </div>
          ) : null}
          <p className="pin-intro">{s("mengajar.kelas.intro")}</p>
        </div>

        <PemilihKelas kelas={ctx.konteks.kelas} terpilih={id} locale={locale} />

        {/* AR-D (L-45): what waits for this reader to decide, wherever it is; nothing → the one empty line */}
        <MenungguAnda baris={tungguAnda} locale={locale} persona="educator" tautan={rute(tempat)} />

        {/* S3a (R1): ONE primary action, chosen by the state of the class (aksiUtama), and the rest as quiet row-links to the same places under the same conditions as before */}
        <div className="pin-aksi-kelas">
          {utama === "bukti" ? (
            <Link className="pin-btn pin-primary" href={`/mengajar/${id}/bukti`} data-aksi-utama="bukti">{s("mengajar.aksi.bukti")}</Link>
          ) : (
            <Link className="pin-btn pin-primary" href={`/mengajar/${id}/siapkan`} data-aksi-utama="siapkan">{s("mengajar.aksi.siapkan")}</Link>
          )}
          <ul className="pin-list pin-aksi-tenang">
            {utama === "bukti" ? <li><BarisTautan href={`/mengajar/${encodeURIComponent(id)}/siapkan`} dataAttr={{ "data-aksi-tenang": "siapkan" }}>{s("mengajar.aksi.siapkan")}</BarisTautan></li> : null}
            <li><BarisTautan href={`/mengajar/${encodeURIComponent(id)}/uji-cepat`} dataAttr={{ "data-aksi-tenang": "uji-cepat" }}>{s("mengajar.aksi.uji_cepat")}</BarisTautan></li>
            {utama === "siapkan" ? <li><BarisTautan href={`/mengajar/${encodeURIComponent(id)}/bukti`} dataAttr={{ "data-aksi-tenang": "bukti" }}>{s("mengajar.aksi.bukti")}</BarisTautan></li> : null}
            {/* Readiness A2 (Daisy, 8 Nov): the teacher's own Ringkasan Kelas (CONTOH LAPORAN 2-guru) is reached from the class */}
            {ctx.ini.jenis !== "PARTICIPANT" ? (
              <li><BarisTautan href={`/edukator/ringkasan?kelas=${encodeURIComponent(id)}&dari=kelas`} dataAttr={{ "data-aksi-tenang": "ringkasan" }}>{s("laporan.kelas.judul")}</BarisTautan></li>
            ) : null}
            {/* DAISY-34 (D-070(a)): a professional-learning Kelas's record, for its facilitator; the database decides again */}
            {ctx.ini.jenis === "PARTICIPANT" ? (
              <li><BarisTautan href={alamatCatatan(id)} dataAttr={{ "data-aksi-tenang": "catatan" }}>{s("mengajar.kelas.catatan_pengembangan")}</BarisTautan></li>
            ) : null}
            <li><BarisTautan href={`/mengajar/${encodeURIComponent(id)}/langkah`} dataAttr={{ "data-aksi-tenang": "langkah" }}>{s("mengajar.aksi.langkah")}</BarisTautan></li>
            {/* WP7C. The class's own feedback, beside the class's own evidence: a reading rather than an act, which is what `bukti` is too. Always offered,
                because whether a round has been held is a fact the subject of one is entitled to, and the page behind it says plainly when there has not been one.
                Z D-6: dark while the round is (UMPAN_BALIK_TERBUKA) */}
            {UMPAN_BALIK_TERBUKA ? (
              <li><BarisTautan href={`/mengajar/${encodeURIComponent(id)}/umpan-balik`} dataAttr={{ "data-aksi-tenang": "umpan-balik" }}>{s("umpanbalik.guru.judul")}</BarisTautan></li>
            ) : null}
          </ul>
        </div>

        <dl className="pin-facts">
          <div>
            <dt>{s("mengajar.fakta.mapel")}</dt>
            <dd>{fakta.mapel ?? "—"}</dd>
          </div>
          <div>
            <dt>{s(kataAnggota("mengajar.fakta.murid", ctx.ini.jenis))}</dt>
            <dd className="pin-num">{format.number(fakta.murid.length, locale)}</dd>
          </div>
          <div>
            <dt>{s("mengajar.fakta.materi")}</dt>
            <dd>
              {aktif.length > 0
                ? format.number(aktif.length, locale)
                : s("mengajar.fakta.materi.kosong")}
            </dd>
          </div>
        </dl>

        <Bagian id="pin-berjalan" tingkat={2} judul={s("mengajar.berjalan.kelas")}>
          {buka.length === 0 ? (
            <Kosong jenis="belum" kalimat={s("mengajar.berjalan.kosong")} />
          ) : (
            <div className="pin-list">
              {buka.map((b) => (
                <div key={b.id} className="pin-row">
                  <span className="pin-title">{judulAsesmen(b, locale, zona)}</span>
                  <span className="pin-rowmeta">
                    {/* AR-D (R-2): every date with its label, none bare */}
                    {labelTanggal(b, s, locale, zona).map((x) => <span key={x}>{x}</span>)}
                    <span>
                      {format.number(b.mengumpulkan, locale)}/
                      {format.number(fakta.murid.length, locale)}{" "}
                      {s("mengajar.bukti.kumpul").toLowerCase()}
                    </span>
                  </span>
                  <span className="pin-pill pin-neutral">{s("mengajar.status.berjalan")}</span>
                </div>
              ))}
            </div>
          )}
        </Bagian>

        <Bagian id="materi" tingkat={2} judul={s("mengajar.materi.judul")}>
          <p className="pin-sub">{s("mengajar.materi.sub")}</p>
          {/* DAISY-18: "Sediakan" lands here, beside the material it made available */}
          {sedia === "ok" ? <BarisHasil nada="ok">{s("mengajar.sedia.ok")}</BarisHasil> : null}
          {sp.jadwal_diubah === "ok" ? <BarisHasil nada="ok">{s("jadwal.ok")}</BarisHasil> : null}
          {sp.diakhiri === "ok" || sp.diakhiri === "ditarik" ? <BarisHasil nada="ok">{s(sp.diakhiri === "ditarik" ? "mengajar.akhiri.ok_tarik" : "mengajar.akhiri.ok")}</BarisHasil> : null}
          {kerja.length === 0 && terbit.filter((r) => !punya.has(r.id)).length === 0 ? (
            <Kosong jenis="belum" kalimat={s("mengajar.materi.kosong")} />
          ) : (
            <div className="pin-list">
              {kerja.map((x) => (
                <div key={x.id} className="pin-row">
                  <span className="pin-title">{judulMateri(x.kursus)}</span>
                  {/* Batch 3 closure (Daisy, J1Terbit step 7): the window in words, «Mulai … · Sampai …» or «Tanpa batas
                      akhir», and «Tersedia» as the done Badge (✓); a scheduled or finished material stays neutral */}
                  <span className="pin-rowmeta">
                    {x.mulai ? <span>{s("mengajar.siap.mulai")} {tanggal(x.mulai, "hari", locale, zona)}</span> : null}
                    <span>{x.sampai ? `${s("mengajar.siap.sampai")} ${tanggal(x.sampai, "hari", locale, zona)}` : s("mengajar.siap.sampai.kosong")}</span>
                  </span>
                  {/* a release the publisher stopped is not «Tersedia»: its row says what holds instead, neutral */}
                  {keadaanRilis.get(x.id)?.keadaan === "DIHENTIKAN_PENERBIT" ? (
                    <span className="pin-pill pin-neutral" data-rilis-dihentikan="">{s("mengajar.materi.dihentikan_penerbit")}</span>
                  ) : <span className={`pin-pill ${ajar.nadaMateri(ajar.statusMateri(x))}`}>{s(ajar.statusMateri(x))}</span>}
                  {keadaanRilis.get(x.id)?.keadaan === "DIGANTIKAN" ? (
                    <span className="pin-meta" data-rilis-diperbaiki="">
                      {isi(s("mengajar.materi.ada_perbaikan"), {
                        tanggal: tanggal(keadaanRilis.get(x.id)!.penggantiTerbit ?? keadaanRilis.get(x.id)!.sejak, "hari", locale, zona),
                      })}
                      {keadaanRilis.get(x.id)!.tempat === "PUSTAKA" || keadaanRilis.get(x.id)!.kursusKepala ? (
                        <> · <Link className="pin-tautan" href={keadaanRilis.get(x.id)!.tempat === "PUSTAKA" ? "/studio/kanonik#koreksi" : `/studio/paket/${keadaanRilis.get(x.id)!.kursusKepala}#koreksi`}>
                          {s("mengajar.materi.pindahkan")}<span className="pin-sr"> · {judulMateri(x.kursus)}</span>
                        </Link></>
                      ) : null}
                    </span>
                  ) : null}
                  {/* W2.21: an assignment in force can be ended or withdrawn, on the record, from its own row */}
                  <span className="pin-baris-tindakan">
                  {x.status === "ACTIVE" ? (
                    <Link className="pin-tautan" href={`/mengajar/${id}?akhiri=${x.id}#akhiri`} data-akhiri-buka={x.id}>
                      {s("mengajar.akhiri.buka")}<span className="pin-sr"> · {judulMateri(x.kursus)}</span>
                    </Link>
                  ) : null}
                  {/* A1: its window can be changed, on the record, from the same row */}
                  {x.status === "ACTIVE" && adaBuktiSoal(ctx.ini.jenis) ? (
                    <Link className="pin-tautan" href={`/mengajar/${id}?jadwal=${x.id}#jadwal`} data-jadwal-buka={x.id}>
                      {s("jadwal.buka")}<span className="pin-sr"> · {judulMateri(x.kursus)}</span>
                    </Link>
                  ) : null}
                  </span>
                </div>
              ))}
              {terbit
                .filter((r) => !punya.has(r.id))
                .map((r) => (
                  <BarisTautan key={r.id} href={`/mengajar/${encodeURIComponent(id)}/siapkan?terbitan=${encodeURIComponent(r.id)}`}>
                    <span className="pin-title">{judulMateri(r.kursus)}</span>
                    {/* DAISY-26 (UX-20): the date says which release; its version number means nothing to a teacher */}
                    <span className="pin-rowmeta">
                      {r.terbitPada ? (
                        <span>
                          {s(r.asal === "PINTAR" ? "mengajar.siap.diterbitkan.pintar" : "mengajar.siap.diterbitkan")} {tanggal(r.terbitPada, "baca", locale, zona)}
                        </span>
                      ) : null}
                    </span>
                    <span className="pin-pill pin-info">{s("mengajar.status.siap")}</span>
                  </BarisTautan>
                ))}
            </div>
          )}
          {selesaiTugas.length > 0 ? (
            <details className="pin-disclosure pin-materi-berakhir" data-materi-berakhir={selesaiTugas.length}>
              <summary>{isi(s("mengajar.materi.berakhir"), { n: format.number(selesaiTugas.length, locale) })}<Ikon nama="chevron-down" kelas="pin-chevron" /></summary>
              <div className="pin-list">
                {selesaiTugas.map((x) => {
                  const r = riwayat.get(x.id);
                  const ditarik = x.status === "WITHDRAWN";
                  const kapan = r?.pada ? tanggal(r.pada, "baca", locale, zona) : "";
                  const garis = s(ditarik ? "mengajar.materi.ditarik_pada" : "mengajar.materi.diakhiri_pada");
                  return (
                    <div key={x.id} className="pin-row" data-materi-riwayat={x.id} data-materi-jenis={x.status}>
                      <span className="pin-title">{judulMateri(x.kursus)}</span>
                      <span className="pin-rowmeta">
                        <span>{kapan ? isi(garis, { tanggal: kapan }) : tanpaCelah(garis, "tanggal", " ")}</span>
                        {r?.alasan ? <span>{isi(s("mengajar.materi.alasan"), { alasan: r.alasan })}</span> : null}
                      </span>
                      {/* Daisy (bcecb425, B1): no pill in a folded row; its meta already begins «Ditarik …» / «Diakhiri …» */}
                    </div>
                  );
                })}
              </div>
              {/* the evidence stays reachable: the class's evidence page has no per-assignment filter, so the sentence
                  says where each result is rather than promising a view that does not exist */}
              <p className="pin-sub">{s("mengajar.materi.hasil_murid")}</p>
            </details>
          ) : null}
        </Bagian>

        {dijadwal ? <UbahJadwal kelasId={id} kelasNama={ctx.ini.nama} tugas={dijadwal} zona={zona} locale={locale} /> : null}

        {diakhiri && pratinjau ? (
          <AkhiriPenugasan kelasId={id} tugas={diakhiri} pratinjau={pratinjau} kode={kodePenugasanDari(sp.kode)} locale={locale} />
        ) : null}

        <Bagian id="pin-murid" tingkat={2} judul={s(kataAnggota("mengajar.murid.judul", ctx.ini.jenis))}>
          <p className="pin-sub">
            {format.number(fakta.murid.length, locale)} {s(kataAnggota("mengajar.fakta.murid", ctx.ini.jenis)).toLowerCase()}.{" "}
            {s("mengajar.murid.sub")}
            {fakta.rosterBerubah
              ? ` ${s("mengajar.fakta.berubah")} ${tanggal(fakta.rosterBerubah, "baca", locale, zona)}.`
              : ""}
          </p>
          {/* W3.5 (Batch 4; Daisy, J2Kelas): the class's learners as a Table: alphabetical, searchable, paged with the
              total; each name opens that learner's record (M4) and nothing stands beside it (no status, no colour) */}
          {fakta.murid.length === 0 ? (
            <Kosong jenis="belum" kalimat={s(kataAnggota("mengajar.murid.kosong", ctx.ini.jenis))} />
          ) : (
            <Koleksi
              id="pin-kelas-murid"
              nama={`${s(kataAnggota("mengajar.murid.judul", ctx.ini.jenis))} · ${ctx.ini.nama}`}
              benda={s(kataAnggota("mengajar.bukti.murid", ctx.ini.jenis))}
              kolom={[{ judul: s("mengajar.cepat.hasil.kolom.nama") }]}
              baris={rosterHalaman.isi.map((m) => ({ kunci: m.id, nama: adaBuktiSoal(ctx.ini.jenis) ? <Link href={`/mengajar/${id}/murid/${m.id}`}>{m.nama}</Link> : m.nama, sel: [] }))}
              posisi={rosterHalaman.posisi}
              totalSemua={rosterHalaman.totalSemua}
              kosong={<Kosong jenis="belum" kalimat={s(kataAnggota("mengajar.murid.kosong", ctx.ini.jenis))} />}
              jalan={`/mengajar/${id}`}
              cari={kueriDiminta(sp.cari)}
              locale={locale}
              untuk="educator"
            />
          )}
        </Bagian>

        <KakiPintar />
      </main>
    </>
  );
}
