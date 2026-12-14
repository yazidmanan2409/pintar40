import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import Ikon from "@/components/Ikon";
import { currentViewer } from "@/lib/auth";
import { currentLocale } from "@/lib/locale";
import { BATAS_PAKET } from "@/lib/unggah-kontrak";
import { tujuanUnggah } from "@/components/sekolah";
import PanelUnggah from "@/components/unggah/PanelUnggah";
import { bisaDikoreksi } from "@/lib/pengajar";
import { button, can, card, field, kataStudio, label, outcomeLine, peranStudio, studioInstitutions, tabSaya } from "../_lib";
import { konteksHalaman } from "@/lib/konteks-server";
import { confirmMappingAction, easyUploadAction, structuredImportAction } from "../actions";
import TombolKirim from "@/components/TombolKirim";
import HasilDi from "@/components/HasilDi";
import SimpanIsian from "@/components/SimpanIsian";
import { judulHalaman } from "@/lib/judul-halaman";
import { isi } from "@/lib/isi";

export const generateMetadata = judulHalaman("/studio/unggah");

/**
 * Content Factory (§2). Two paths, both landing at INGESTED and converging on
 * the canonical PLP. The verbs are "Buat Paket / Penilaian / Video" — never
 * "Import", "Parse" or "Validate".
 *
 * Easy Upload never silently guesses a mapping that changes what a learner
 * sees: `propose_easy_upload_mapping` returns open questions, and the batch
 * stays unconfirmed until a human answers them here.
 *
 * Media never reaches storage except through the asset route under
 * /api/assets, which holds the signed-upload contract (INV-15): the browser
 * asks it for a signed upload to one path and sends the file there.
 *
 * DAISY-06. THE WORKBOOK FIRST. A teacher's way in is the Excel template and a
 * file picker (PanelUnggah), checked row by row before anything is saved. The
 * two JSON forms below stay for packages another system produces.
 *
 * THE SCHOOL is one the reader may draft in AND a real, active school
 * (sekolah.ts), never the national library, which sorts first by name and was
 * preselected here (audit S14; D-029: an import writes only into a school).
 * Both the panel and the JSON forms offer that same list, labelled "Sekolah".
 *
 * D-085 M10, A CORRECTION. The panel offers the school's locked courses that are the newest of their line, and a
 * course's page links here with `?revisi=<course>` to start on it. The workbook then arrives as the next version of
 * that course, with what changed and why; the database checks the choice (package_revision_problems).
 */

type Search = Promise<{ hasil?: string; kode?: string; ref?: string; n?: string; masalah?: string; bagian?: string; revisi?: string }>;

export default async function Unggah({ searchParams }: { searchParams: Search }) {
  // CR-87: a tab not this person's sends them to Studio's home (src/lib/studio-tab.ts); the database still decides
  if (!(await tabSaya()).includes("unggah")) redirect("/studio");
  const sp = await searchParams;
  const supabase = await supabaseServer();
  // CR-84 (3): what a refused form sent comes back to it, for the same person only (src/lib/isian.ts)
  const pemilik = (await currentViewer())?.personId ?? "";
  const ditolak = (bagian: string) => sp.hasil === "gagal" && sp.bagian === bagian;
  const [boleh, locale, { data: adminPlatform }, peran, kh] = await Promise.all([
    studioInstitutions(), currentLocale(), supabase.rpc("is_system_admin"), peranStudio(), konteksHalaman(),
  ]);
  // W1.9 (UX-25): every word in the reader's language
  const s = kataStudio(locale);
  // L3 (D-132 C8): the platform operator's parts (the JSON import, D-127 Q7) only where Admin platform's grant is part
  // of the working context; the database and the action refuse a JSON package from anyone else either way (CR-87)
  const operator = adminPlatform === true && peran.includes("SYSTEM_ADMIN");
  const menyusun = new Set(boleh.filter((i) => can(i, "CAN_DRAFT")).map((i) => i.id));
  const { data: tenant } = menyusun.size
    ? await supabase.from("institutions").select("id, name, tenant_kind, is_active").in("id", [...menyusun]).order("name")
    : { data: [] as Array<{ id: string; name: string; tenant_kind: string | null; is_active: boolean | null }> };
  // CR-51 (D-120 Q7): the platform admin may also send a workbook to the PINTAR library
  // L3 (D-127 Q2, Q11): in a working context the schools read above are its place alone (studioInstitutions), so an
  // upload is never aimed at an unnamed or unintended school; the library stays CR-51's, offered only where Admin
  // platform's grant is part of the context (Pustaka PINTAR). An evaluation persona keeps CR-51's offer (C10).
  const institutions = tujuanUnggah(tenant ?? [], (id) => menyusun.has(id), kh === "TANPA_KONTEKS" ? adminPlatform === true : operator)
    .map(({ id, name }) => ({ id, name }));

  // D-085 M10: what a corrected workbook may correct, in the schools offered
  const ids = institutions.map((i) => i.id);
  type KursusBaris = { id: string; title: string; institution_id: string; supersedes_course_id: string | null; status: string };
  type RilisBaris = { course_id: string; version_label: string; status: string; created_at: string };
  const [{ data: kursusRows }, { data: rilisRows }] = ids.length > 0
    ? await Promise.all([
        supabase.from("courses").select("id, title, institution_id, supersedes_course_id, status").in("institution_id", ids).order("title"),
        supabase.from("plp_releases").select("course_id, version_label, status, created_at").in("institution_id", ids).order("created_at"),
      ])
    : [{ data: [] as KursusBaris[] }, { data: [] as RilisBaris[] }];
  const rilisKursus = (rilisRows ?? []) as RilisBaris[];
  const koreksi = bisaDikoreksi((kursusRows ?? []) as KursusBaris[], rilisKursus).map((k) => ({
    id: k.id, sekolah: k.institution_id, judul: k.title,
    versi: rilisKursus.filter((r) => r.course_id === k.id).at(-1)?.version_label ?? null,
  }));

  const { data: batches } = await supabase
    .from("ingest_batches")
    .select("id, source_kind, status, open_questions, mapping_confidence, confirmed_at, created_at, institution_id")
    // L3: the uploads of the place(s) offered here, nobody else's school
    .in("institution_id", ids)
    .order("created_at", { ascending: false })
    .limit(10);

  const banner = outcomeLine(sp, locale);
  const pending = (batches ?? []).filter(
    (b) => b.confirmed_at === null && Array.isArray(b.open_questions) && b.open_questions.length > 0,
  );
  // C1w (Daisy, missing state 2): an upload that would replace questions changed in the app says so before it is
  // confirmed (unggah_menimpa_suntingan, the database's own count)
  const menimpa = new Map(await Promise.all(pending.map(async (b) => {
    const { data } = await supabase.rpc("unggah_menimpa_suntingan", { p_batch: b.id });
    const x = data as { ada?: boolean; jumlah?: number } | null;
    return [b.id, x?.ada ? Number(x.jumlah ?? 0) : 0] as const;
  })));

  const institutionField = (
    <label className={label}>
      <span>{s("studio.unggah.sekolah")}</span>
      <select className={field} name="institution" defaultValue={institutions[0]?.id ?? ""} required>
        {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
      </select>
    </label>
  );

  // Polish batch 2 (UX-12): what another system sends with its package. These
  // stay for integrators, labelled in the copy table rather than in the page. W1.14 (components/TextField: «a
  // placeholder is an example, never the label»): each with its visible label above it.
  const bidangSistem = (
    <div className="pin-formulir-baris">
      {(["produsen", "kontrak", "permintaan"] as const).map((nama) => (
        <label key={nama} className={label}>
          <span>{s(`studio.unggah.${nama}`)}</span>
          <input className={field} name={nama} />
        </label>
      ))}
    </div>
  );
  // A JSON form's answer lands inside the disclosure, so it opens to show it.
  const sistemLainTerbuka = sp.bagian === "mudah" || sp.bagian === "terstruktur";

  return (
    <div className="pin-studio-halaman">
      <h2 className="pin-studio-h2">{s("studio.unggah.judul")}</h2>

      <section className={card} id="buku-kerja">
        <h3 className="pin-studio-h3">{s("studio.unggah.buku.judul")}</h3>
        <p className="pin-ket">{s("studio.unggah.buku.arti")}</p>
        <div>
          <PanelUnggah locale={locale} sekolah={institutions} batasMb={BATAS_PAKET.berkasMaks.nilai / (1024 * 1024)}
            koreksi={koreksi} revisiAwal={sp.revisi ?? null} />
        </div>
      </section>

      {/* Polish batch 2 (UX-12): the two JSON forms are for packages another
          system produces, so they wait in one closed disclosure below the
          workbook, each form with its own button. CR-87 (D-127 Q7): they are the
          platform operator's alone; a school's people import the workbook. */}
      {operator ? (
      <details className="pin-disclosure pin-studio-lipat" id="sistem-lain" open={sistemLainTerbuka}>
        <summary className="pin-studio-h3">{s("studio.unggah.json_judul")}<Ikon nama="chevron-down" kelas="pin-chevron" /></summary>
        <p className="pin-ket">{s("studio.unggah.json_arti")}</p>

        <section className={card} id="mudah">
          <h3 className="pin-studio-h3">{s("studio.unggah.mudah")}</h3>
          <p className="pin-ket">{s("studio.unggah.mudah_penjelasan")}</p>
          <form action={easyUploadAction} id="form-mudah" className="pin-formulir">
            {institutionField}
            <label className={label}>
              <span>{s("studio.unggah.isi_json")}</span>
              <textarea className={field} name="isi" rows={6} defaultValue="{}" />
            </label>
            {bidangSistem}
            <TombolKirim className={button} sibuk={s("tombol.memproses")}>{s("studio.unggah.periksa_mudah")}</TombolKirim>
          </form>
          <SimpanIsian form="form-mudah" ditolak={ditolak("mudah")} pemilik={pemilik} />
          <HasilDi q={sp} bagian="mudah" kalimat={banner} />
        </section>

        <section className={card} id="terstruktur">
          <h3 className="pin-studio-h3">{s("studio.unggah.terstruktur")}</h3>
          <p className="pin-ket">{s("studio.unggah.terstruktur_penjelasan")}</p>
          <form action={structuredImportAction} id="form-terstruktur" className="pin-formulir">
            {institutionField}
            <label className={label}>
              <span>{s("studio.unggah.isi_json")}</span>
              <textarea className={field} name="isi" rows={6} defaultValue="{}" />
            </label>
            {bidangSistem}
            <TombolKirim className={button} sibuk={s("tombol.memproses")}>{s("studio.unggah.periksa_terstruktur")}</TombolKirim>
          </form>
          <SimpanIsian form="form-terstruktur" ditolak={ditolak("terstruktur")} pemilik={pemilik} />
          <HasilDi q={sp} bagian="terstruktur" kalimat={banner} />
        </section>
      </details>
      ) : null}

      {/* DAISY-18: a workbook that was read, or a mapping confirmed, answers here
          -- drawn whether or not questions are still open below. */}
      <HasilDi q={sp} bagian="pertanyaan" kalimat={banner} />
      {pending.length > 0 ? (
        <section className="pin-studio-halaman" id="pertanyaan">
          <h3 className="pin-studio-h3">{s("studio.unggah.pertanyaan")}</h3>
          {pending.map((b) => (
            <div key={b.id} className={card}>
              <ul className="pin-daftar-titik pin-ket">
                {/* L4 (CR-85, §E item 20): a question in words, or nothing; never the stored object as JSON */}
                {(b.open_questions as Array<Record<string, unknown> | string>)
                  .map((q) => (typeof q === "string" ? q : typeof q?.question === "string" ? q.question : null))
                  .filter((q): q is string => !!q)
                  .map((q, i) => <li key={i}>{q}</li>)}
              </ul>
              {(menimpa.get(b.id) ?? 0) > 0 ? (
                <p className="pin-meta" data-unggah-menimpa={menimpa.get(b.id)}>{isi(s("studio.soal.unggah_menimpa"), { n: String(menimpa.get(b.id)) })}</p>
              ) : null}
              <form action={confirmMappingAction}>
                <input type="hidden" name="batch" value={b.id} />
                <TombolKirim className={button} sibuk={s("tombol.memproses")}>{s("studio.unggah.konfirmasi")}</TombolKirim>
              </form>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
