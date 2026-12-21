import PeranSayaBerakhir from "@/components/peran/PeranSayaBerakhir";
import Link from "next/link";
import Kosong from "@/components/Kosong";
import { t, format, type HleEvent } from "@/lib/hle";
import { currentLocale } from "@/lib/locale";
import * as ajar from "@/lib/pengajar";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import { namaSapaan } from "@/components/sesi";
import KakiPintar from "@/components/KakiPintar";
import { BarisLingkup } from "@/components/bukti";
import Tur from "@/components/tur/Tur";
import { PARAM_BANTUAN } from "@/components/tur/TombolBantuan";
import { bolehTampilOtomatis, turPengajarBerlaku, TUR_PENGAJAR } from "@/lib/tur";
import { keadaanTur, peranSaya } from "@/lib/tur-negara";
import { kataAnggota } from "@/lib/mengajar";
import { kataMenunggu } from "@/components/mengajar/menunggu";
import MenungguAnda from "@/components/menunggu/MenungguAnda";
import { belumMengumpulkan, hitungMenunggu, menungguSaya, rute, urutMenunggu } from "@/lib/menunggu";
import { daftarPengerjaan } from "@/lib/pengerjaan";
import { tempatSaya } from "@/lib/konteks-server";
import { judulHalaman } from "@/lib/judul-halaman";
import { tanggal } from "@/lib/tanggal";
import { zonaSekolahBanyak } from "@/lib/zona-sekolah";
import { judulAsesmen } from "@/lib/judul-asesmen";
import { labelTanggal } from "@/lib/berjalan-tampil";
import { supabaseServer } from "@/lib/supabase/server";

import { isi } from "@/lib/isi";
import Bagian from "@/components/blok/Bagian";
import BarisTautan from "@/components/blok/BarisTautan";
export const generateMetadata = judulHalaman("/mengajar");

export const dynamic = "force-dynamic";

/**
 * SCREEN A — the educator's home.
 *
 * ONE DECISION, THEN CONTEXT. The same shape the learner's home took in Slice
 * 2, for the same reason: a home that lists everything is a home that makes
 * somebody choose, and the whole point of knowing the state is that PINTAR can
 * choose first. So there is one panel on the primary ground — the single most
 * appropriate next act, derived from what is published and what this class does
 * not have — and everything below it is context, not competition.
 *
 * THE CLASS LIST IS A TEACHING CONTEXT, NOT A PERMISSION. `org_nodes_select` is
 * `is_member_of_institution`, so the database would hand this page every class
 * in the school. The list below is derived instead from the reader's OWN role
 * grants and the heading says exactly that — "classes in your teaching scope"
 * — because a heading reading "classes you may see" would be claiming a
 * boundary the database does not draw. Nothing on this page is protected BY
 * that derivation: every action it offers is authorized again server-side.
 *
 * THE COUNTS ARE COUNTS. "18 of 24 submitted" is a row count next to a roster
 * size. It is not a measure of a class and never carries a status colour, and
 * the sections that show it say so where an educator would otherwise assume.
 */

/** The greeting, from the hour the server read for this request. */
function sapaan(jam: number): HleEvent {
  if (jam < 11) return "mengajar.sapa.pagi";
  if (jam < 15) return "mengajar.sapa.siang";
  if (jam < 18) return "mengajar.sapa.sore";
  return "mengajar.sapa.malam";
}

export default async function BerandaPengajar({
  searchParams,
}: {
  searchParams: Promise<{ lanjut?: string; [k: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const locale = await currentLocale();
  const s = (k: HleEvent) => t(k, "educator", { locale });

  const konteks = await ajar.konteks();
  // AR-D (C-4): what waits for THIS reader to decide, from the one reading every surface draws (menunggu_saya)
  const [aku, ringkas, satu, buka, tungguAnda, tempat, tertahan] = await Promise.all([
    ajar.saya(),
    ajar.ringkasKelas(konteks.kelas.map((k) => k.id)),
    ajar.satuHal(konteks.kelas),
    ajar.berjalan(konteks.kelas.map((k) => k.id)),
    menungguSaya(),
    tempatSaya(),
    // AR-D (Sharon 02:55Z, Q1): a sitting held by a lifted suspension outlives its window, so the assignments that hold one
    // are listed beside the running ones, each opening its «Siapa» where the teacher resumes or ends it
    ajar.berjalanTertahan(konteks.kelas.map((k) => k.id)),
  ]);

  // UX-37: what waits in each class, as /langkah decides it (menungguKelas), batched over the classes; asked now,
  // so it is read beside the line below rather than after it
  const menungguDibaca = ajar.menungguBeranda(konteks.kelas, buka, ringkas);
  // W16: with no suggestion, a class that has no material at all while the school has published some
  const baru = satu ? null : await ajar.kelasTanpaMateri(konteks.kelas);
  const menunggu = await menungguDibaca;
  // the owner's ruling (10 Nov): today and the greeting on the school's clock, and each class's dates on its own school's
  const zonaDari = await zonaSekolahBanyak(await supabaseServer(), [konteks.institusi?.id, ...konteks.kelas.map((k) => k.institusi)]);
  const zona = zonaDari(konteks.institusi?.id);
  const sekarang = ajar.waktu(zona);
  // AR-D (Daisy 03:00Z): what waits on each running assessment, from the list «Siapa» draws for it (a number only), and those
  // rows first. The count above stays the one reading's (menunggu_saya); this only says WHICH row to open.
  const baruBerjalan = [...buka.map((b) => ({ b, ditahan: false })), ...tertahan.map((b) => ({ b, ditahan: true }))];
  const menungguBaris = new Map(await Promise.all(baruBerjalan.map(async ({ b }) =>
    [b.id, hitungMenunggu(await daftarPengerjaan(b.nodeId, b.id))] as const)));
  const berjalanUrut = urutMenunggu(baruBerjalan, ({ b }) => menungguBaris.get(b.id) ?? 0);
  const nama = new Map(konteks.kelas.map((k) => [k.id, k.nama]));
  const jenisKelas = new Map(konteks.kelas.map((k) => [k.id, k.jenis]));
  const sekolahKelas = new Map(konteks.kelas.map((k) => [k.id, k.institusi]));

  // ───────────────────────────────────────────────── the first-login tour (UX-1)
  //
  // WHOSE TOUR THIS IS. Seniority does not accumulate tours (§H-3): a Head of
  // Department standing on this page is not shown the educator's seven steps,
  // because their week includes review work this page does not carry and a
  // confident map of somebody else's page is worse than none. They get no
  // automatic tour and Help offers them none, until their own is designed.
  //
  // Nothing about this decides what anybody may do. Every act this page offers
  // is authorized again in the database from the caller's own session; this
  // only decides which map is drawn.
  const [keadaan, peran] = await Promise.all([keadaanTur(TUR_PENGAJAR), peranSaya()]);
  const turBerlaku = turPengajarBerlaku(peran ?? []);
  const sapa = aku ? namaSapaan(aku.nama, peran) : null;
  const bolehTur = bolehTampilOtomatis(keadaan, {
    tautanLangsung: typeof sp.lanjut === "string" && sp.lanjut.length > 0,
    // The Quick Assessment exclusion is the LEARNER's (§J-10): it protects a
    // class waiting to start. An educator's own landing has nothing to hold up.
    ujiCepatBerjalan: false,
  });

  return (
    <>
      <CangkangPengalaman locale={locale} kind="pengajar" current="kelas" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <BarisLingkup
          scope={{ institution: konteks.institusi?.nama ?? null, period: konteks.periode }}
          locale={locale}
        />

        <div className="pin-head">
          <p className="pin-eyebrow">{tanggal(sekarang.iso, "hari", locale, zona)}</p>
          {/* NO HONORIFIC, AND NONE INFERRED. `persons` carries `display_name`
              and nothing else — no title, no salutation, no gender — so "Bu"
              or "Pak" here could only come from guessing at a name, which the
              ruling forbids and which would be wrong about real people. The
              name is greeted as the school stored it -- in full for staff, and
              by first name for anybody else who reaches this page (D-020): a
              student who types /mengajar on a shared tablet must not see their
              full name printed here any more than in the session strip. */}
          <h1 className="pin-h1">
            {s(sapaan(sekarang.jam))}
            {sapa ? `, ${sapa}` : ""}
          </h1>
          <p className="pin-intro">{s("mengajar.beranda.intro")}</p>
        </div>
        {/* B0: the teacher's own role ending within seven days (nothing when none) */}
        <PeranSayaBerakhir locale={locale} persona="educator" />

        {/* Step 1's target, on both branches: the card when there is one thing
            worth doing, and the line that says there is not. §J-1 — the
            spotlight goes to the area where the thing will appear, and nothing
            is ever invented to give the tour something to point at. */}
        {/* AR-D (L-45): what waits for this reader to decide, and when nothing does, the one line that says so; before the
            suggestion, which never stands in for it */}
        <MenungguAnda baris={tungguAnda} locale={locale} persona="educator" tautan={rute(tempat)} />

        {satu ? (
          <div className="pin-lanjut" data-tur="layak">
            <p className="pin-where">{s("mengajar.layak.eyebrow")}</p>
            <h2>
              {satu.kursus} {s("mengajar.layak.terbit")} {satu.kelasNama}
            </h2>
            <p className="pin-sub">{s("mengajar.layak.sebab")}</p>
            <div className="pin-aksi-kelas">
              <Link
                className="pin-btn pin-primary"
                href={`/mengajar/${satu.kelasId}/siapkan?terbitan=${satu.terbitanId}`}
              >
                {s("mengajar.aksi.siapkan")} {satu.kursus} {s("mengajar.untuk")} {satu.kelasNama}
              </Link>
              <ul className="pin-list pin-aksi-tenang">
                <li><BarisTautan href={`/mengajar/${encodeURIComponent(satu.kelasId)}`}>{s("mengajar.aksi.lihat")} {satu.kelasNama}</BarisTautan></li>
              </ul>
            </div>
          </div>
        ) : baru ? (
          <div className="pin-lanjut" data-tur="layak">
            <p className="pin-where">{s("mengajar.layak.eyebrow")}</p>
            <h2>
              {s("mengajar.layak.kelas_baru")} {baru.kelasNama}
            </h2>
            <div className="pin-aksi-kelas">
              <Link className="pin-btn pin-primary" href={`/mengajar/${baru.kelasId}/siapkan`}>
                {s("mengajar.siap.eyebrow")}
              </Link>
              <ul className="pin-list pin-aksi-tenang">
                <li><BarisTautan href={`/mengajar/${encodeURIComponent(baru.kelasId)}`}>{s("mengajar.aksi.lihat")} {baru.kelasNama}</BarisTautan></li>
              </ul>
            </div>
          </div>
        ) : null}

        <Bagian id="pin-kelas" tingkat={2} dataAttr={{ "data-tur": "kelas" }} judul={s("mengajar.kelas.judul")}>
          <p className="pin-sub">{s("mengajar.kelas.sub")}</p>
          {konteks.kelas.length === 0 ? (
            <Kosong jenis="belum" kalimat={s("mengajar.kelas.kosong")} />
          ) : (
            <div className="pin-list">
              {konteks.kelas.map((k) => {
                const r = ringkas[k.id];
                const meta = [
                  r?.mapel,
                  `${format.number(r?.murid ?? 0, locale)} ${format.satuan(r?.murid ?? 0, s(kataAnggota("mengajar.bukti.murid", k.jenis)), locale)}`,
                  // AR-D (R-2, Daisy M4): the class card keeps no running assessment at all: each is named, dated and counted once, below
                ].filter(Boolean);
                // AR-D (Daisy 03:51Z, M4): «Lihat murid yang belum mengumpulkan» (f1) is the action of each running row below, never
                // a second mention here; the class card keeps the other act that waits on the class (material it may be given)
                const tunggu = (menunggu[k.id] ?? []).filter((m) => m.key !== "f1");
                return (
                  <BarisTautan key={k.id} href={`/mengajar/${encodeURIComponent(k.id)}`}>
                    <span className="pin-title">{k.nama}</span>
                    <span className="pin-rowmeta">
                      {meta.map((m, i) => (
                        <span key={i}>{m}</span>
                      ))}
                    </span>
                    {/* UX-37: the class's waiting work, in /langkah's own words; the row opens the class */}
                    {tunggu.length > 0 ? (
                      <span className="pin-rowmeta" data-menunggu={k.id}>
                        {tunggu.map((m) => (
                          <span key={m.key}>{kataMenunggu(m, s, locale, kataAnggota("mengajar.bukti.murid", k.jenis)).judul}</span>
                        ))}
                      </span>
                    ) : null}
                  </BarisTautan>
                );
              })}
            </div>
          )}
        </Bagian>

        <Bagian id="berjalan" tingkat={2} dataAttr={{ "data-tur": "berjalan" }} judul={s("mengajar.berjalan.judul")}>
          {buka.length === 0 && tertahan.length === 0 ? (
            <Kosong jenis="belum" kalimat={s("mengajar.berjalan.kosong")} />
          ) : (
            <div className="pin-list">
              {/* AR-D (Q1): the running assessments, then the closed ones that still hold a sitting a lifted suspension held,
                  the same row with the held wording «Siapa» uses */}
              {berjalanUrut.map(({ b, ditahan }) => (
                // UX-37: a running assessment opens who has submitted it, as «Lihat bukti» and /langkah lead there
                <BarisTautan key={b.id} href={`/mengajar/${encodeURIComponent(b.nodeId)}/siapa?penugasan=${encodeURIComponent(b.id)}`}>
                  <span className="pin-title">
                    {judulAsesmen(b, locale, zonaDari(sekolahKelas.get(b.nodeId)))} · {nama.get(b.nodeId) ?? ""}
                  </span>
                  <span className="pin-rowmeta">
                    {/* R-2: every date with its label, none bare */}
                    {labelTanggal(b, s, locale, zonaDari(sekolahKelas.get(b.nodeId))).map((x) => <span key={x}>{x}</span>)}
                    {ditahan ? null : (
                      <span>
                        {format.number(b.mengumpulkan, locale)}/
                        {format.number(ringkas[b.nodeId]?.murid ?? 0, locale)}{" "}
                        {s("mengajar.bukti.kumpul").toLowerCase()}
                      </span>
                    )}
                    {ditahan || belumMengumpulkan(b, ringkas[b.nodeId]?.murid ?? 0) === 0 ? null : (
                      // the row is already the link to this assessment's «Siapa»: the act is said on it, with its own number
                      <span data-belum-baris={belumMengumpulkan(b, ringkas[b.nodeId]?.murid ?? 0)}>
                        {kataMenunggu({ key: "f1", belum: belumMengumpulkan(b, ringkas[b.nodeId]?.murid ?? 0), href: "" }, s, locale,
                          kataAnggota("mengajar.bukti.murid", jenisKelas.get(b.nodeId) ?? "LEARNER")).judul}
                      </span>
                    )}
                    {(menungguBaris.get(b.id) ?? 0) > 0 ? (
                      <span data-menunggu-baris={menungguBaris.get(b.id)}>
                        {format.tunggal(isi(s("mengajar.berjalan.menunggu"), { n: format.number(menungguBaris.get(b.id) ?? 0, locale) }), locale)}
                      </span>
                    ) : null}
                  </span>
                  {ditahan
                    ? <span className="pin-pill pin-attention">{s("atur.meta.ditahan_menunggu")}</span>
                    : <span className="pin-pill pin-neutral">{s("mengajar.status.berjalan")}</span>}
                </BarisTautan>
              ))}
            </div>
          )}
        </Bagian>

        <KakiPintar />
      </main>

      {/* A SIBLING OF THE PAGE, NOT A CHILD OF IT: while a step is open the
          tour makes every sibling inert, and a tour mounted inside `main`
          would be making itself inert along with the page. */}
      <Tur
        kunci={TUR_PENGAJAR}
        varian="pengajar"
        locale={locale}
        persona="educator"
        keadaan={keadaan}
        otomatis={bolehTur.boleh}
        tersedia={turBerlaku}
        bantuanAwal={sp[PARAM_BANTUAN] === "1"}
        kosong={[
          ...(satu ? [] : ["layak"]),
          ...(konteks.kelas.length === 0 ? ["kelas"] : []),
          ...(buka.length === 0 ? ["berjalan"] : []),
        ]}
      />
    </>
  );
}
