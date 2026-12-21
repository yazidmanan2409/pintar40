import { UMPAN_BALIK_TERBUKA } from "@/lib/umpanbalik-kontrak";
import Link from "next/link";
import { detikTersisa } from "@/lib/pengerjaan-tampil";
import Kosong from "@/components/Kosong";
import { redirect } from "next/navigation";
import Ikon from "@/components/Ikon";
import { t, format, type HleEvent, type Persona } from "@/lib/hle";
import { tahapSaya } from "@/lib/tahap-saya";
import { supabaseServer } from "@/lib/supabase/server";
import { currentViewer } from "@/lib/auth";
import { currentLocale } from "@/lib/locale";
import * as engine from "@/lib/assessment-engine";
import type { JenisAnggota } from "@/lib/mengajar";
import { barisHabisBeranda, belumLulus, posisi, peringkat, utamaDenganTanpaPutusan, catatanTampil, kalimatKesempatan, teksKesempatan, lessonRead, putusan, tanpaPemetaan, sesiTerbuka, perluCekTawaran, tanpaMulai, type Kandidat, type Putusan } from "@/lib/siklus";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import Bagian from "@/components/blok/Bagian";
import Tur from "@/components/tur/Tur";
import { PARAM_BANTUAN } from "@/components/tur/TombolBantuan";
import { bolehTampilOtomatis, varianBelajar, TUR_BELAJAR } from "@/lib/tur";
import { keadaanTur, peranSaya } from "@/lib/tur-negara";
import { konteksPembelajaran } from "@/lib/pembelajaran";
import * as ub from "@/lib/umpanbalik";
import { namaSapaan } from "@/components/sesi";
import KartuTugas from "@/components/siklus/KartuTugas";
import PanelLanjut from "@/components/siklus/PanelLanjut";
import { labelTujuan } from "@/components/siklus/aksi";
import { judulHalaman } from "@/lib/judul-halaman";
import { judulAsesmen } from "@/lib/judul-asesmen";
import { tanggal } from "@/lib/tanggal";
import { zonaSimpulBanyak } from "@/lib/zona-sekolah";
import { adaHasilTertutup } from "@/lib/hasil-belajar";
import { catatanBab, ulangDalamBatas, type Kesempatan } from "@/lib/pengerjaan";
import type { CatatanBab } from "@/lib/pengerjaan-kontrak";
import { isi } from "@/lib/isi";

export const generateMetadata = judulHalaman("/belajar");

export const dynamic = "force-dynamic";

/**
 * SCREEN A — THE PERSONAL-LEARNING HOME, AND IT IS NOT A DASHBOARD.
 *
 * ═══ WP6B: ONE SURFACE, BECAUSE THERE IS ONLY ONE KIND OF OWN LEARNING ═══
 *
 * An educator opening their own professional development is doing what a
 * fifteen-year-old does at the same address, through the same engine, over a
 * course the school enrolled them in. So this page serves both rather than
 * being copied — a second landing would be a second answer to "what should I do
 * next", and the two would drift by the second sprint.
 *
 * NOTHING ABOUT ENTITLEMENT CHANGES, AND NOTHING HERE DECIDES IT.
 * `my_learning_assignments()` selects on an ACTIVE enrolment, an open
 * membership and node containment, and reads no role at all. This page asks it
 * the same question for everybody and renders the answer. An educator with no
 * enrolment gets nothing, exactly as a person with no enrolment always did; an
 * educator with one gets that one. Holding EDUCATOR neither adds nor removes a
 * row, and this file could not make it do so — the read happens before anything
 * below is known.
 *
 * WHAT DOES CHANGE IS WHO IS BEING SPOKEN TO. Somebody who also teaches is told
 * whose learning this is and that it stands apart from their classes, is kept
 * one press from Kelas by the shell, and is never handed the first-login tour
 * written for a child arriving at school. That is the whole difference, and it
 * is framing: the assignments, the ranking, the cards and every route out of
 * here are identical, because the learning is identical.
 *
 * AND IT IS NOT A ROLE SWITCH. Nobody becomes a Student to read this. There is
 * no mode, no second account, no `display_role` anywhere in this file, and no
 * control that changes who the person is — the only thing that changed between
 * Mengajar and here is which of their two contexts they are looking at.
 *
 * The primary Slice-2 problem: a learner arriving here should not have to
 * choose. One panel carries the single most appropriate next action, decided
 * in `src/lib/siklus.ts` from cycle state and lesson progress rather than from
 * list position, and everything below it is quiet.
 *
 * FOUR SECTIONS, AND TWO OF THEM VANISH. "Siap untuk Uji Penguasaan" and "Bisa
 * dikerjakan sekarang" are absent entirely when there is nothing in them —
 * honest absence, never an empty container explaining that it is empty. The
 * home of a learner with nothing to do is short, and that is the correct
 * shape for it.
 */
export default async function Belajar({
  searchParams,
}: {
  searchParams: Promise<{ lanjut?: string; [k: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const viewer = await currentViewer();
  if (!viewer) redirect("/masuk?lanjut=/belajar");
  const locale = await currentLocale();
  const db = (await supabaseServer()) as unknown as engine.EngineClient;

  // WP6B. Which of their contexts this person is reading from — asked of the
  // roles they hold, answered before any copy is chosen, and used for nothing
  // else. The persona it selects changes no existing sentence on this page: the
  // copy table carries no `learner:` override anywhere, so every `siklus.*` key
  // tells an educator precisely what it tells a learner. UX1-AJAR-KATA-01
  // asserts that rather than trusting it.
  const peran = await peranSaya();
  const konteks = konteksPembelajaran(peran);
  const persona: Persona = konteks.mengajar ? "educator" : "learner";
  // K1: the learner's register for this request («kamu» in an SD school, otherwise «Anda»); the lookup gives it to the learner persona only
  const stage = persona === "learner" ? await tahapSaya() : undefined; // a teacher who also holds a learner placement is read as a teacher: no stage
  const s = (k: HleEvent) => t(k, persona, { locale, stage });
  // DAISY-10 (D-020). A learner is greeted by first name only, so the next
  // child on a shared tablet does not read a full name; somebody who also holds
  // a staff role may be greeted in full, as on the home page. The same rule as
  // /, from the same roles, and never the raw display name.
  const sapa = namaSapaan(viewer.displayName, peran);

  const tugas = await engine.myAssignments(db);
  // 4.0 completion (owner decision 1): a learner recorded without a class is told why nothing is here, and who can help;
  // their own open placements, read under their own row security
  const { count: nTempat } = tugas.length === 0
    ? await (db as unknown as Awaited<ReturnType<typeof supabaseServer>>).from("memberships")
        .select("id", { count: "exact", head: true }).is("valid_to", null)
    : { count: 1 };

  // DAISY-26 (UX-21): the next unread lesson of each assignment, in the order
  // the reading map set, so «Lanjutkan pelajaran» opens that lesson rather than
  // the page a second button also opens.
  const berikutnya = new Map<string, string>();
  // D-085 M3: a finished chapter's own verdict, so its card says whether the target was met, not only «Selesai»; AR-C:
  // in the one word its own bersertifikasi takes (putusan())
  const capaian = new Map<string, Putusan | null>();
  // A1 (Daisy, Q5 and §A1·N1): what a chapter's sitting adds to its card: held, resumed, not counted, ended at its
  // deadline, or one more attempt granted. Never a reason, and nothing while a request waits or after a decline.
  const catatan = new Map<string, CatatanBab>();
  // AR-C, L-166 (Daisy, ARC-KATA): the attempt left under the limit, numbered for the card's line
  const kesempatan = new Map<string, Kesempatan>();

  // One round of reads per assignment, then the ranking. The cycle state says
  // where the learner is; the lessons say how far through the reading they
  // are. Both are needed before anything can be called "next".
  const kandidat: Kandidat[] = await Promise.all(
    tugas.map(async (a): Promise<Kandidat> => {
      const [state, lessons] = await Promise.all([
        engine.cycleState(db, a.learning_assignment_id),
        engine.lessons(db, a.learning_assignment_id),
      ]);
      const belum = lessons.find((l) => !lessonRead(l));
      if (belum) berikutnya.set(a.learning_assignment_id, belum.lesson_id);
      const cat = await catatanBab(state).catch(() => null);
      if (cat) catatan.set(a.learning_assignment_id, cat);
      if (state.post_in_force) {
        capaian.set(a.learning_assignment_id, putusan(await engine.outcome(db, state.post_in_force).catch(() => null)));
      }
      // AR-C row 3 (C-2): the approved retake read above (catatanBab asks percobaan_saya only once the latest sitting
      // has ended) is the step, so it leads and siklus.habis never shows beside it; rule 5's «on offer» is
      // assessment_orientation, asked only in its own state (Sharon 08:59Z)
      const sekaliLagi = cat?.jenis === "sekali_lagi" && cat.instrumen === "POST_TEST";
      const ditawarkan = perluCekTawaran(state, { sekaliLagi }) ? (await engine.orientation(db, state.post_assignment as string).catch(() => null)) !== null : undefined;
      // AR-C, L-166 (Sharon (A)): an attempt left under the limit, offered only on the database's own answer
      const k = await ulangDalamBatas(state, { sekaliLagi, putusan: capaian.get(a.learning_assignment_id) ?? null }).catch(() => null);
      if (k) kesempatan.set(a.learning_assignment_id, k);
      const ulang = k !== null;
      return {
        tugas: a,
        // Sharon 10:57Z: a timed open sitting past its deadline, not yet closed, is said as time up with no «Lanjutkan»
        posisi: posisi(state, lessons, { sekaliLagi, ditawarkan, ulang, lewatTenggat: cat?.jenis === "lewat_tenggat" && cat.instrumen === "POST_TEST" }),
        // A session already open or paused is the one obvious next action, whatever step it belongs to: the database's
        // own open set (sesiTerbuka; Sharon 08:44Z), never «not finalised»
        berjalan: Boolean((state.post_session && sesiTerbuka(state.post_status)) || (state.pre_session && sesiTerbuka(state.pre_status))),
      };
    }),
  );
  // UX-40: a result the learner has not opened yet is the next step. A failed read offers nothing new rather than an error.
  const baru = await engine.newResults(db).catch(() => new Set<string>());
  for (const k of kandidat) k.hasilBaru = k.posisi.selesai && baru.has(k.tugas.learning_assignment_id);
  // AR-C row 5b, Daisy R5-D: a finished chapter not counted leads when nothing else does (never «nothing waiting» beside it)
  // S3b (owner decision 21 Dec): the home's honest end tells a PARTICIPANT that no extra attempt is on offer, and asks no one: the participant form is drawn when every chapter not passed is a professional-learning one
  const belumIds = [...capaian].filter(([, p]) => belumLulus(p)).map(([id]) => id);
  const jenisBeranda: JenisAnggota = belumIds.length > 0 && (await Promise.all(belumIds.map((id) => engine.isProfessionalLearning(db, id).catch(() => null)))).every((x) => x === true) ? "PARTICIPANT" : "LEARNER";
  const { utama, sisa, tanpaPutusan } = utamaDenganTanpaPutusan(peringkat(kandidat), (k) => capaian.get(k.tugas.learning_assignment_id));
  // Daisy (bcecb425, B3): the way to Hasil Belajar stays once every lesson has closed. Its results are read from the
  // learner's history (the closed lessons), asked only when no assigned lesson has one
  const adaHasil = capaian.size > 0
    || await adaHasilTertutup(db, new Set(tugas.map((a) => a.learning_assignment_id))).catch(() => false);

  // Q-12: what a learner may start that no learning assignment names. The RPC
  // returns exactly what `may_start_assessment()` accepts, so this list adds
  // no authority — everything in it is genuinely startable right now.
  const terbuka = await engine.openAssessments(db);
  // A2a, Daisy (A2A-DITUTUP-BERJALAN.md §3; Sharon's shape): the learner's own open sitting of a standalone assignment
  // whose closes_at passed while a stop (or A1's hold) kept it, by its own read: the row stays, and opens the sitting
  const { data: berjalanData } = await (db as unknown as { rpc: (f: string) => Promise<{ data: unknown }> }).rpc("pengerjaan_terbuka_saya");
  const berjalan = (Array.isArray(berjalanData) ? berjalanData : [] as unknown[])
    .map((r) => r as engine.OpenAssessment & { sesi_id: string; tenggat: string })
    .filter((r) => r && typeof r.assessment_assignment_id === "string" && typeof r.tenggat === "string"
      && !terbuka.some((a) => a.assessment_assignment_id === r.assessment_assignment_id));
  // the owner's ruling (10 Nov): each open assessment on its own school's clock (the row names its class, not its school)
  const zonaDari = terbuka.length + berjalan.length > 0 ? await zonaSimpulBanyak(db, [...terbuka, ...berjalan].map((a) => a.node_id)) : () => "Asia/Jakarta";

  // D-085 M3 (J5.12): what a teacher has asked this learner to read again. Its own section after the next step, so
  // the home's order (W18, D-088(d)) is unchanged; a failed read shows nothing rather than an error.
  const diminta = await engine.lessonReviews(db).catch(() => [] as engine.PermintaanUlang[]);

  // WP7C. THE FEEDBACK THIS PERSON WAS ASKED FOR, and nothing about anybody
  // else's. `my_feedback_cycles` takes no person because the person is the
  // session, and it returns no peer, no participation and no count of any
  // kind — so there is nothing here to derive who has answered from, which is
  // the whole reason the endpoint has that shape.
  //
  // Not a tab and not a centre. One quiet section on the home a learner
  // already has, present only when somebody has actually been asked.
  // Z D-6: dark (UMPAN_BALIK_TERBUKA): no read, so no section
  const umpanBalik = UMPAN_BALIK_TERBUKA ? ((await ub.siklusSaya()) ?? []) : [];

  // ───────────────────────────────────────────────── the first-login tour (UX-1)
  //
  // WHICH VARIANT. AR-79 K1 (ruling 117): `varianBelajar` is handed the learner's own derived stage, and nothing else: «sd» only when
  // tahapSaya() has affirmative evidence (the school name and every placement's Tingkat, src/lib/tahap-belajar.ts), otherwise null, the
  // stage-neutral variant. `courses.stage` and the session's assessment stage are properties of a course and of a session, not of a
  // learner, and are never used: guessing from either would tell a fifteen-year-old that PINTAR thinks they are eight (§L-1, Sauron
  // 2026-09-18, which is why a doubt is always null).
  //
  // WHETHER IT OPENS BY ITSELF. Two exclusions on top of what the database
  // says, both of them about not interrupting work, and neither of them spends
  // a presentation:
  //   · a deep link — the person was going somewhere (§J-9);
  //   · a teacher's Quick Assessment window standing open on this very page —
  //     a class waiting for a quick check is never held up by onboarding
  //     (§J-10). `my_open_assessments` carries the mode, so this is the page's
  //     own information rather than a second question asked of the database.
  //
  // WHOSE TOUR IT IS (WP6B). The learner's first login belongs to somebody
  // holding no role assignment — `role_assignments` forbids STUDENT, so that is
  // exactly the set of people who are here as learners and nothing else. An
  // educator is not one of them, and presenting them a child's onboarding would
  // be PINTAR announcing that it had mistaken them for a student. So the state
  // is not even read for them: an unread tour cannot be presented, and no
  // presentation is spent.
  const keadaan = konteks.turBelajar ? await keadaanTur(TUR_BELAJAR) : null;
  const bolehTur = bolehTampilOtomatis(keadaan, {
    tautanLangsung: typeof sp.lanjut === "string" && sp.lanjut.length > 0,
    ujiCepatBerjalan: terbuka.some((a) => a.mode === "QUICK"),
  });

  /**
   * Where a step actually leads, and what the button for it says: the step by
   * name (`labelTujuan`, DAISY-26 UX-21). Lessons open at the next unread one.
   */
  function aksi(k: Kandidat): { href: string; labelKey: HleEvent; label?: string } | null {
    const id = k.tugas.learning_assignment_id;
    const label = labelTujuan(k.posisi.langkah, { berjalan: k.berjalan });
    // A1: a held sitting offers nothing (its teacher decides); a resumed one says how long is left; a granted attempt
    // and a sitting ended at its deadline lead where their sentence says
    const cat = catatan.get(id);
    const instrumen = cat?.instrumen === "PRE_TEST" ? "pemetaan" : "penguasaan";
    if (cat?.jenis === "ditahan") return null;
    // (the step's own name stays the button's key; the A1 state gives the words it is drawn with)
    if (cat?.jenis === "lanjut") {
      return denganKata(`/belajar/${id}/${instrumen}`, label,
        cat.sisaMenit === null ? s("sync.lanjut_polos") : isi(s("sync.lanjut_sisa"), { durasi: format.sisa(cat.sisaMenit * 60, locale) }));
    }
    // an approval offers its instrument's own action, never a bare «Mulai» (Daisy 49c0c4b2)
    if (cat?.jenis === "sekali_lagi") return { href: `/belajar/${id}/${instrumen}`, labelKey: labelTujuan(cat.instrumen === "PRE_TEST" ? "PEMETAAN" : "PENGUASAAN") };
    if (cat?.jenis === "waktu_habis" && cat.instrumen === "POST_TEST") return denganKata(`/belajar/${id}/hasil`, label, s("sync.lihat_hasil"));
    switch (k.posisi.langkah) {
      // W2.12 (RV-7): never offer a Pemetaan Awal the chapter does not have (the offer led to a refusal page)
      case "PEMETAAN": return tanpaPemetaan(k.posisi) ? null : { href: `/belajar/${id}/pemetaan`, labelKey: label };
      case "PETA": return { href: `/belajar/${id}/peta`, labelKey: label };
      case "PELAJARAN": {
        const l = berikutnya.get(id);
        return { href: l ? `/belajar/${id}/pelajaran/${l}` : `/belajar/${id}`, labelKey: label };
      }
      // AR-C row 3 (Sharon 08:44Z): handed in (its result being prepared) or ended and no longer offered: no start
      case "PENGUASAAN": return tanpaMulai(k.posisi) ? null : { href: `/belajar/${id}/penguasaan`, labelKey: label };
      case "HASIL": return { href: `/belajar/${id}/hasil`, labelKey: label };
    }
  }

  /** A1: a step's button drawn with the words its sitting's state gives it. */
  function denganKata(href: string, kunci: HleEvent, kata: string): { href: string; labelKey: HleEvent; label: string } {
    return { href, labelKey: kunci, label: kata };
  }

  /**
   * AR-C, L-166 (Daisy, ARC-KATA): the card's line for an attempt left under the limit, «Kesempatan ke-{n} dari {batas}
   * dapat dikerjakan.», in place of the chapter's note; otherwise the note's own sentence.
   */
  function barisKartu(k: Kandidat, cat: CatatanBab | undefined): string | null {
    if (k.posisi.penguasaan === "ulang") {
      return kalimatKesempatan(teksKesempatan(s), kesempatan.get(k.tugas.learning_assignment_id), (x) => format.number(x, locale));
    }
    return kalimatCatatan(cat);
  }

  /** A1: the card's sentence for a chapter's note, in the learner's register («Anda», «Guru Anda»). */
  function kalimatCatatan(cat: CatatanBab | undefined): string | null {
    if (!cat) return null;
    switch (cat.jenis) {
      case "ditahan": return s("siklus.kartu.ditahan");
      case "tidak_dihitung": return s("siklus.kartu.tidak_dihitung");
      case "waktu_habis": return s("sync.waktu_habis");
      case "lewat_tenggat": return null;   // said by the step's own heading and line (Sharon 10:57Z)
      case "sekali_lagi": return isi(s("siklus.kartu.sekali_lagi"), { instrumen: s(`jenis.mode.${cat.instrumen}` as HleEvent) });
      default: return null;
    }
  }

  // "Siap untuk Uji Penguasaan": a cycle whose Mastery Check is the next thing
  // and whose reading is already done. It is not a deadline warning — PINTAR
  // does not have the learner's calendar — it is "this one is ready for you".
  // DAISY-26 (UX-22): it was headed «Perlu perhatian», which read as a problem.
  const perhatian = sisa.filter(
    (k) => k.posisi.langkah === "PENGUASAAN" && !k.berjalan && k.posisi.pelajaranTotal > 0,
  );

  // D-084 J6.13 (STU-18): WHETHER ANYTHING IS WAITING. A learner whose every chapter is finished, with no open
  // assessment, no lesson a teacher asked to be read again and no feedback still owed, is told so in so many words
  // where the next step would stand, and is not told that something is under way today.
  // (the intro «Ini yang sedang berjalan hari ini.» is not said for a chapter that leads only because it is not counted)
  const menunggu = Boolean(utama && !(tanpaPutusan && utama.posisi.selesai && !utama.hasilBaru)) || [...catatan.values()].some((c) => c.jenis === "sekali_lagi") || terbuka.length > 0 || berjalan.length > 0 || diminta.length > 0 || umpanBalik.some((u) => !u.sudahDijawab);

  return (
    <>
      <CangkangPengalaman locale={locale} current="belajar" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <div className="pin-head">
          <p className="pin-eyebrow">
            {konteks.mengajar ? s("pembelajaran.eyebrow") : s("siklus.beranda")}
          </p>
          <h1 className="pin-h1">
            {sapa ? `${s("siklus.halo")}, ${sapa}` : s("siklus.halo")}
          </h1>
          {/* The sentence that does the work for somebody who also teaches, and
              it is shown whether or not they have anything to do: the thing
              they most need to know is that this is theirs and that it is not
              about their teaching. A learner is told what is under way today,
              because for them there is no second context to be told apart. */}
          {konteks.mengajar ? (
            <p className="pin-intro">{s("pembelajaran.milik")}</p>
          ) : tugas.length > 0 && menunggu ? (
            <p className="pin-intro">{s("siklus.hari_ini")}</p>
          ) : null}
        </div>

        {/* THE ONE THING. The only element on this page standing on the primary
            ground, because there is only ever one of it. */}
        {utama ? (
          <PanelLanjut
            subjek={utama.tugas.subject}
            judul={utama.tugas.title}
            posisi={utama.posisi}
            aksi={aksi(utama)}
            ringkasan={`/belajar/${utama.tugas.learning_assignment_id}`}
            locale={locale}
            persona={persona}
            catatan={tanpaPutusan ? null : barisKartu(utama, catatanTampil(utama.posisi, catatan.get(utama.tugas.learning_assignment_id)))}
            tanpaPutusan={tanpaPutusan}
            target={capaian.get(utama.tugas.learning_assignment_id) ?? null}
          />
        ) : tugas.length > 0 && !menunggu ? (
          /* THE HONEST END (J6.13), on the home as on «Apa berikutnya»: the same words, standing where the next step would. */
          <Bagian id="pin-habis-judul" tingkat={2} judul={s("siklus.habis.judul")} dataAttr={{ "data-beranda-habis": "" }}>
            <div className="pin-tugas">
              <span className="pin-tstatus">{s(barisHabisBeranda(capaian.values(), jenisBeranda) as HleEvent)}</span>
            </div>
          </Bagian>
        ) : null}

        {diminta.length > 0 ? (
          <Bagian id="pin-diminta-judul" tingkat={2} judul={s("siklus.diminta.judul")} dataAttr={{ "data-beranda-diminta": "" }}>
            {diminta.map((r) => (
              <div className="pin-perhatian" key={r.request_id} data-permintaan={r.request_id}>
                <Ikon nama="triangle-alert" kelas="pin-perhatian-ikon" />
                <span className="pin-what">{r.course_title}</span>
                <span className="pin-why">
                  {r.requested_by ? `${r.requested_by} ${s("siklus.diminta.meminta")}` : s("siklus.diminta.arti")}
                </span>
                <ul className="pin-diminta-pelajaran">
                  {(r.lessons ?? []).map((l) => (
                    <li key={l.lesson_id} data-dibaca={l.read ? "ya" : "belum"}>
                      {l.read ? (
                        <span>{l.title} · {s("siklus.diminta.sudah")}</span>
                      ) : (
                        <Link href={`/belajar/${r.learning_assignment_id}/pelajaran/${l.lesson_id}?ulang=${r.request_id}`}>{l.title}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Bagian>
        ) : null}

        {perhatian.length > 0 ? (
          <Bagian id="pin-siap" tingkat={2} judul={s("siklus.siap.judul")}>
            {perhatian.map((k) => (
              <div className="pin-perhatian" key={k.tugas.learning_assignment_id}>
                <Ikon nama="triangle-alert" kelas="pin-perhatian-ikon" />
                <span className="pin-what">{k.tugas.title}</span>
                <span className="pin-why">{s("siklus.siap.arti")}</span>
                <div className="pin-actions">
                  <Link className="pin-btn" href={`/belajar/${k.tugas.learning_assignment_id}/penguasaan`}>
                    {s(labelTujuan("PENGUASAAN"))}
                  </Link>
                </div>
              </div>
            ))}
          </Bagian>
        ) : null}

        {/* THE TOUR'S FIRST TARGET. The anchor is on the section rather than
            on a card, so the spotlight lands on the same area whether there is
            work here or the empty line — which is what lets step 1 keep its
            place in an empty page without anything being invented to point at
            (§J-1, §J-2). */}
        <Bagian id="pin-milik" tingkat={2} judul={s("siklus.milik_anda")} dataAttr={{ "data-tur": "daftar" }}>
          {tugas.length === 0 ? (
            konteks.mengajar ? (
              // NOT AN ERROR, NOT A REFUSAL, NOT A SETUP STEP. Nobody has
              // enrolled this person in anything, which is an ordinary state of
              // affairs — so it is said in the quiet voice an empty section is
              // always said in here, with a second line saying what would make
              // it fill. Nothing on this path mentions permission, an account,
              // or anything the educator is supposed to go and do.
              <>
                <Kosong jenis="belum" kalimat={s("pembelajaran.kosong")} />
                <p className="pin-mm">{s("pembelajaran.kosong_arti")}</p>
              </>
            ) : (
              <>
                <Kosong jenis="belum" kalimat={s("cycle.none")} />
                {nTempat === 0 ? <p className="pin-mm" data-tanpa-kelas="">{s("belajar.tanpa_kelas")}</p> : null}
              </>
            )
          ) : (
            [...(utama ? [utama] : []), ...sisa].map((k) => (
              <KartuTugas
                key={k.tugas.learning_assignment_id}
                tugas={k.tugas}
                posisi={k.posisi}
                locale={locale}
                aksi={aksi(k)}
                diAtas={k === utama}
                target={capaian.get(k.tugas.learning_assignment_id) ?? null}
                catatan={barisKartu(k, catatanTampil(k.posisi, catatan.get(k.tugas.learning_assignment_id)))}
              />
            ))
          )}
        </Bagian>

        {/* WP7C. Absent when nobody has been asked, like every other section
            here that has nothing to say — and it says which class and which
            educator, whether this learner has already sent theirs, and the one
            thing to do about it. Nothing else fits in those four facts. */}
        {umpanBalik.length > 0 ? (
          <Bagian id="pin-ub-saya" tingkat={2} judul={s("umpanbalik.murid.judul")}>
            <p className="pin-mm">{s("umpanbalik.murid.ajakan")}</p>
            {umpanBalik.map((u) => (
              <div className="pin-tugas" key={u.id}>
                <span className="pin-ttitle">{u.kelas ?? ""}</span>
                <div className="pin-tfoot">
                  <span className="pin-tstatus">
                    {s("umpanbalik.tentang.guru")}: {u.guru ?? "—"}
                  </span>
                  {u.sudahDijawab ? (
                    <span className="pin-meta">{s("umpanbalik.murid.sudah")}</span>
                  ) : (
                    <Link className="pin-btn" href={`/belajar/umpan-balik/${u.id}`}>
                      {s("umpanbalik.murid.beri")}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </Bagian>
        ) : null}

        {/* Q-12. Absent when there is nothing open, like every other section
            here that has nothing to say. */}
        {terbuka.length + berjalan.length > 0 ? (
          <Bagian id="pin-terbuka" tingkat={2} judul={s("siklus.terbuka")}>
            {berjalan.map((a) => (
              <div className="pin-tugas" key={a.assessment_assignment_id} data-berjalan-lewat="">
                <span className="pin-ttitle">{judulAsesmen({ judul: a.title, mode: a.mode, dibuka: a.opens_at }, locale, zonaDari(a.node_id))}</span>
                <div className="pin-tfoot">
                  <span className="pin-tstatus">{format.number(a.item_count, locale)} {s("siklus.soal")} · {a.node_name}</span>
                  <Link className="pin-btn" href={`/belajar/asesmen/${a.assessment_assignment_id}`}>
                    {isi(s("sync.lanjut_sisa"), { durasi: format.sisa(detikTersisa(a.tenggat), locale) })}
                  </Link>
                </div>
              </div>
            ))}
            {terbuka.map((a) => (
              <div className="pin-tugas" key={a.assessment_assignment_id}>
                <span className="pin-ttitle">{judulAsesmen({ judul: a.title, mode: a.mode, dibuka: a.opens_at }, locale, zonaDari(a.node_id))}</span>
                <div className="pin-tfoot">
                  <span className="pin-tstatus">
                    {format.number(a.item_count, locale)} {s("siklus.soal")} · {a.node_name}
                    {a.closes_at ? ` · ${s("siklus.ditutup")} ${tanggal(a.closes_at, "hari", locale, zonaDari(a.node_id))}` : ""}
                  </span>
                  <Link className="pin-btn" href={`/belajar/asesmen/${a.assessment_assignment_id}`}>
                    {s("siklus.buka")}
                  </Link>
                </div>
              </div>
            ))}
          </Bagian>
        ) : null}

        {/* D-195(1), CONTOH LAPORAN 1-murid: every chapter's result on one page, once a chapter has one */}
        {adaHasil ? (
          <Bagian id="pin-hasil-belajar" tingkat={2} judul={s("hasilbelajar.judul")} dataAttr={{ "data-hasil-belajar": "" }}>
            <p className="pin-mm">{s("hasilbelajar.buka_arti")}</p>
            <div className="pin-actions">
              <Link className="pin-btn" href="/belajar/hasil">{s("hasilbelajar.buka")}</Link>
            </div>
          </Bagian>
        ) : null}

        {/* THEIR CERTIFICATES, THROUGH THE ONE CERTIFICATE ARCHITECTURE.
            The learner's shell gives this a tab; somebody who also teaches
            reaches it from inside their learning, because for them it is one
            thing within one of two contexts rather than half the product. The
            destination is the same page, listing the same certificates by the
            same rules — there is no second certificate surface, and no second
            kind of certificate for it to show. */}
        {konteks.mengajar ? (
          <Bagian id="pin-sertifikat-beranda" tingkat={2} judul={s("nav.sertifikat")}>
            <p className="pin-mm">{s("pembelajaran.sertifikat_arti")}</p>
            <div className="pin-actions">
              <Link className="pin-btn" href="/belajar/sertifikat">{s("siklus.buka")}</Link>
            </div>
          </Bagian>
        ) : null}

        <KakiPintar />
      </main>

      {/* A SIBLING OF THE PAGE, NOT A CHILD OF IT: the tour's card and
          spotlight are fixed layers over the page, which stays usable under
          them (W3.15, UX-38). */}
      {konteks.turBelajar ? (
        <Tur
          kunci={TUR_BELAJAR}
          varian={varianBelajar(stage === "SD" ? "sd" : null)}
          locale={locale}
          persona="learner"
          keadaan={keadaan}
          otomatis={bolehTur.boleh}
          bantuanAwal={sp[PARAM_BANTUAN] === "1"}
          kosong={tugas.length === 0 ? ["daftar"] : []}
        />
      ) : null}
    </>
  );
}
