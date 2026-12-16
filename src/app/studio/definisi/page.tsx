import Link from "next/link";
import { redirect } from "next/navigation";
import { enumLabel } from "@/lib/hle";
import { supabaseServer } from "@/lib/supabase/server";
import { currentViewer } from "@/lib/auth";
import { currentLocale } from "@/lib/locale";
import { button, can, card, field, hasilBidang, kataStudio, label, outcomeLine, studioInstitutions, tabSaya } from "../_lib";
import { saveDefinitionAction } from "../actions";
import { kunciKode } from "@/lib/galat-kontrak";
import { batasDalamKata, petunjukAturan, type BatasMode } from "@/lib/aturan-asesmen";
import TombolKirim from "@/components/TombolKirim";
import FormStudio, { CentangStudio, PilihStudio, RadioStudio, TeksStudio } from "@/components/studio/FormStudio";
import HasilDi from "@/components/HasilDi";
import SimpanIsian from "@/components/SimpanIsian";
import TandaTautan from "@/components/TandaTautan";
import Kosong from "@/components/Kosong";
import Penomoran, { UKURAN, halamanDiminta, rentang, tautanHalaman } from "@/components/koleksi/Penomoran";
import { judulHalaman } from "@/lib/judul-halaman";

export const generateMetadata = judulHalaman("/studio/definisi");

/**
 * Assessment Definition builder (§10).
 *
 * Every bound shown here is READ from `assessment_definition_bounds` — there is
 * no item count, window or grace constant anywhere in this file or in the
 * action behind it. The server re-applies the same bounds, so a hand-crafted
 * POST gets the same refusal as a form.
 *
 * A change that alters how a result is read saves as a NEW version and says so
 * in plain language; a change of name alone says that instead (INV-29).
 *
 * CR-87, FD-9 (D-127 Q8): Admin sekolah's and Admin platform's alone (src/lib/studio-tab.ts). A rule has one lifecycle:
 * it is set while its chapter is still being drafted, moves with the chapter through Tinjau and becomes the released
 * chapter's Pemetaan Awal or Uji Penguasaan rule (release_cycle_definition reads those two modes only). So the form
 * offers only chapters still being drafted, takes the school from the chapter, offers the two modes the cycle reads, and
 * asks for no passing rule (the school's own pass mark decides, D-081, D-088(b)). Each saved rule names its chapter's
 * steps and whether it is approved; it is edited only while its chapter is still a draft.
 *
 * W1.3 (Batch 3; RV-14, DG-28/29): the form is Daisy's Form layout. Every field has its label above and, where it is a
 * number, a hint saying what it is for and its limit in words, from the bounds (src/lib/aturan-asesmen.ts); the send
 * grace is asked in minutes (the action turns it into the seconds the database keeps). Only the optional fields say
 * «(opsional)». A choice of two or three is a radio group whose rows are 44 px (components/Radio: «Two to four options:
 * a segmented control or radios instead»); the two switches are checkboxes with their explanation under them. The
 * names the action reads are unchanged. W1.9: every word in the reader's language.
 */
type Search = Promise<{ hasil?: string; kode?: string; ref?: string; n?: string; masalah?: string; bagian?: string; hal?: string; ubah?: string; baris?: string }>;

/** The shuffle policies the database accepts, each said in words (studio.definisi.acak.*). */
const ACAK = ["NONE", "ITEMS", "ITEMS_AND_OPTIONS"] as const;

export default async function Definisi({ searchParams }: { searchParams: Search }) {
  // CR-87: a tab not this person's sends them to Studio's home (src/lib/studio-tab.ts); the database still decides
  if (!(await tabSaya()).includes("definisi")) redirect("/studio");
  const sp = await searchParams;
  const supabase = await supabaseServer();
  const locale = await currentLocale();
  const s = kataStudio(locale);
  // CR-84 (3): what a refused form sent comes back to it, for the same person only (src/lib/isian.ts)
  const pemilik = (await currentViewer())?.personId ?? "";
  const ditolak = (bagian: string) => sp.hasil === "gagal" && sp.bagian === bagian;
  const institutions = (await studioInstitutions()).filter((i) => can(i, "CAN_DRAFT"));
  const namaSekolah = new Map(institutions.map((i) => [i.id, i.name]));

  const halaman = halamanDiminta(sp.hal);
  const [{ data: bounds }, { data: semuaDefinisi }, { data: courses }] = await Promise.all([
    supabase.from("assessment_definition_bounds").select("*").order("mode"),
    // L4 (CR-88): one page of rules at a time (src/components/koleksi/Penomoran.tsx), one more read to know if another follows
    supabase.from("assessment_definitions")
      .select("id, title, mode, version, item_count, institution_id, course_id, module_id, is_ad_hoc, status")
      .eq("is_ad_hoc", false).in("institution_id", institutions.map((i) => i.id)).order("title").order("id")
      .range(...rentang(halaman)),
    supabase.from("courses").select("id, title, institution_id, status")
      .in("institution_id", institutions.map((i) => i.id)).order("title"),
  ]);
  const lagi = (semuaDefinisi ?? []).length > UKURAN;
  const definitions = (semuaDefinisi ?? []).slice(0, UKURAN);
  // L4 (CR-88): a row's edit form opens by «Ubah», one row at a time; a refused save returns to that row's page with that
  // row open (saveDefinitionAction keeps `hal` and `ubah`), so what was typed comes back to its own form (CR-84 (3))
  const bukaUbah = (id: string) => sp.ubah === id;
  const ke = (n: number) => tautanHalaman("/studio/definisi", sp, "hal", n, "definisi");
  // FD-9: a rule is set while its chapter is still being drafted, and is read only as one of the cycle's two modes
  const MODE_SIKLUS = ["PRE_TEST", "POST_TEST"];
  const draf = (courses ?? []).filter((c) => c.status === "INGESTED");
  const judulBab = new Map((courses ?? []).map((c) => [c.id as string, c]));
  const modeSiklus = ((bounds ?? []) as BatasMode[]).filter((b) => MODE_SIKLUS.includes(b.mode));
  // W1.3: each number's hint and limit in words, from the bounds of the two modes this form offers
  const namaMode = (m: string) => enumLabel("mode", m, locale);
  const petunjuk = petunjukAturan(modeSiklus, s, namaMode);
  // A4 (C3, D7): «(opsional)» is one shared key wherever an optional field is marked
  const opsional = s("bentuk.opsional");

  // the definition's two outcomes are whole sentences of their own
  const tersimpan = sp.hasil === "ok" && (sp.kode === "DEFINITION_NEW_VERSION" || sp.kode === "DEFINITION_KEPT");
  // a row's edit (definisi-baris). C-2 (Daisy, Z5 review): a row shows only its name and count, so a mix that no longer
  // adds up is said as what the row cannot do, never «Periksa keduanya» about a mix it does not show
  const mix = (x: string | null) => x?.replace(s("galat.definition_mix_total"), s("galat.definition_mix_total_baris")) ?? null;
  const banner = tersimpan ? s(kunciKode(sp.kode!)) : sp.kode === "DEFINITION_MIX_TOTAL" ? mix(outcomeLine(sp, locale)) : outcomeLine(sp, locale);
  // the new-rule form (definisi). (a) (Daisy, Z5 review): its success is a creation, said as one; it keeps definition_mix_total
  const bannerBaru = tersimpan ? s("studio.definisi.dibuat") : outcomeLine(sp, locale);

  return (
    <div className="pin-studio-halaman">
      <h2 className="pin-studio-h2">{s("studio.definisi.judul")}</h2>

      <section className={card}>
        <h3 className="pin-studio-h3">{s("studio.definisi.batas")}</h3>
        <ul className="pin-daftar-rapat pin-ket pin-num">
          {(bounds ?? []).map((b) => (
            // D-140(c), W1.3: the limits in words, a time in minutes, never «3–20 · 300s · 1×»
            <li key={b.mode}>{enumLabel("mode", b.mode, locale)}: {batasDalamKata(b as BatasMode, s)}</li>
          ))}
        </ul>
      </section>

      <section className={card} id="definisi">
        <FormStudio aksi={saveDefinitionAction} awalan="definisi-baru" hasil={hasilBidang(sp, "definisi", ["course", "judul", "jumlah", "keselamatan", "mode", "bank", "acak"], s)} id="definisi-baru" className="pin-formulir">
          <p className="pin-ket">{s("studio.definisi.wajib")}</p>
          {/* CR-84 (4): only chapters still being drafted, each with its school; the school is the chapter's own */}
          <PilihStudio nama="course" kelasLabel={label} kelas={field} label={s("studio.paket.judul")} required
            pilihan={[{ nilai: "", teks: "—", mati: true }, ...draf.map((c) => ({ nilai: c.id as string, teks: `${c.title}${institutions.length > 1 ? ` · ${namaSekolah.get(c.institution_id) ?? ""}` : ""}` }))]} />
          {/* D-140(c): every field has its visible label; the shuffle and the two switches are said in words */}
          <TeksStudio nama="judul" kelasLabel={label} kelas={field} label={s("studio.definisi.f.judul")} required />
          <div className="pin-formulir-baris">
            <RadioStudio nama="mode" kelas="pin-fieldset" kelasPilihan="pin-pilihan" legenda={s("studio.definisi.f.mode")} awal="POST_TEST"
              pilihan={modeSiklus.map((b) => ({ nilai: b.mode, teks: enumLabel("mode", b.mode, locale) }))} />
            {/* L4 (CR-85, D-127 Q5): the bank's own words (jenis.bank.*, as Bank Soal says them), the value underneath */}
            <RadioStudio nama="bank" kelas="pin-fieldset" kelasPilihan="pin-pilihan" legenda={s("studio.bank.saring.untuk")} awal="PRACTICE"
              pilihan={["PRACTICE", "TEST", "EXAM"].map((b) => ({ nilai: b, teks: enumLabel("bank", b, locale) }))} />
          </div>
          {/* W1.3: each number with its hint and its limit in words (Text field: the help under the label) */}
          <div className="pin-formulir-baris">
            <TeksStudio nama="jumlah" type="number" inputMode="numeric" min={1} required kelasLabel="pin-bidang-label" kelas="pin-input"
              label={s("studio.definisi.f.jumlah")} hint={petunjuk.jumlah ? { id: "definisi-jumlah-petunjuk", teks: petunjuk.jumlah } : undefined} />
            <TeksStudio nama="keselamatan" type="number" inputMode="numeric" min={0} kelasLabel="pin-bidang-label" kelas="pin-input"
              label={s("studio.definisi.f.keselamatan")} hint={petunjuk.keselamatan ? { id: "definisi-keselamatan-petunjuk", teks: petunjuk.keselamatan } : undefined} opsional={opsional} />
            <TeksStudio nama="ragu" type="number" inputMode="numeric" min={0} kelasLabel="pin-bidang-label" kelas="pin-input"
              label={s("studio.definisi.f.ragu")} hint={petunjuk.ragu ? { id: "definisi-ragu-petunjuk", teks: petunjuk.ragu } : undefined} opsional={opsional} />
            <TeksStudio nama="tenggang_menit" type="number" inputMode="decimal" min={0} step={0.5} kelasLabel="pin-bidang-label" kelas="pin-input"
              label={s("studio.definisi.f.tenggang_menit")} hint={petunjuk.tenggang ? { id: "definisi-tenggang-petunjuk", teks: petunjuk.tenggang } : undefined} opsional={opsional} />
            <TeksStudio nama="percobaan" type="number" inputMode="numeric" min={1} kelasLabel="pin-bidang-label" kelas="pin-input"
              label={s("studio.definisi.f.percobaan")} hint={petunjuk.percobaan ? { id: "definisi-percobaan-petunjuk", teks: petunjuk.percobaan } : undefined} opsional={opsional} />
          </div>
          {/* L4 (CR-85): how many questions of each difficulty, one number per band in the band's own word, never typed JSON */}
          <fieldset className="pin-fieldset" aria-describedby="definisi-komposisi-petunjuk">
            <legend>{s("studio.definisi.f.komposisi")}<span className="pin-opsional"> {opsional}</span></legend>
            <p id="definisi-komposisi-petunjuk" className="pin-hint">{petunjuk.komposisi}</p>
            <div className="pin-formulir-baris">
              <TeksStudio nama="komposisi_MUDAH" type="number" inputMode="numeric" min={0} kelasLabel={label} kelas={field} label={s("mengajar.cepat.tingkat.MUDAH")} />
              <TeksStudio nama="komposisi_SEDANG" type="number" inputMode="numeric" min={0} kelasLabel={label} kelas={field} label={s("mengajar.cepat.tingkat.SEDANG")} />
              <TeksStudio nama="komposisi_SULIT" type="number" inputMode="numeric" min={0} kelasLabel={label} kelas={field} label={s("mengajar.cepat.tingkat.SULIT")} />
            </div>
          </fieldset>
          <RadioStudio nama="acak" kelas="pin-fieldset" kelasPilihan="pin-pilihan" legenda={s("studio.definisi.f.acak")} awal="ITEMS_AND_OPTIONS"
            pilihan={ACAK.map((v) => ({ nilai: v, teks: s(`studio.definisi.acak.${v}`) }))} />
          <fieldset className="pin-fieldset">
            <legend>{s("studio.definisi.f.selama")}</legend>
            <CentangStudio nama="jeda" kelasPilihan="pin-pilihan" label={s("studio.definisi.f.jeda")} bantuan={s("studio.definisi.petunjuk.jeda")} />
            <CentangStudio nama="luring" kelasPilihan="pin-pilihan" label={s("studio.definisi.f.luring")} bantuan={s("studio.definisi.petunjuk.luring")} />
            {/* S-01: this form carries the two settings, so an unticked box means «off»; a form without these marks (a
                row's rename) leaves them as they are */}
            <input type="hidden" name="jeda_ada" value="1" />
            <input type="hidden" name="luring_ada" value="1" />
          </fieldset>
          <input type="hidden" name="definisi" value="" />
          <TombolKirim className={button} sibuk={s("tombol.menyimpan")}>{s("studio.definisi.buat")}</TombolKirim>
        </FormStudio>
        <SimpanIsian form="definisi-baru" ditolak={ditolak("definisi")} pemilik={pemilik} />
        <HasilDi q={sp} bagian="definisi" kalimat={bannerBaru} />
      </section>

      <section className="pin-studio-halaman">
        {/* E-K4: a saved edit makes a new version, whose row is not the one edited: it is answered above the list */}
        <HasilDi q={sp} bagian="definisi-baris" kalimat={banner} barisDiHalaman={(definitions ?? []).map((d) => d.id)} />
        <ul className="pin-daftar">
          {(definitions ?? []).map((d) => {
            const bab = d.course_id ? judulBab.get(d.course_id) : undefined;
            return (
              <li key={d.id} className={card}>
                <p className="pin-judul-baris">{d.title}</p>
                <p className="pin-ket-3 pin-num">{enumLabel("mode", d.mode, locale)} · {d.item_count} {s("studio.definisi.unit.soal")}</p>
                {/* FD-9: where the rule stands, and its chapter's steps, which it moves through */}
                <p className="pin-ket">
                  {s(d.status === "APPROVED" ? "studio.langkah.keadaan.selesai" : "studio.langkah.keadaan.nanti")}
                  {bab ? (
                    <>{" · "}<Link href={`/studio/paket/${bab.id}`} className="pin-tautan">{bab.title}<TandaTautan /></Link></>
                  ) : null}
                </p>
                {bab?.status === "INGESTED" && !bukaUbah(d.id) ? (
                  <Link href={`/studio/definisi?hal=${halaman}&ubah=${d.id}#definisi-${d.id}`} className="pin-tautan">{s("koleksi.ubah")}<TandaTautan /></Link>
                ) : null}
                {bab?.status === "INGESTED" && bukaUbah(d.id) ? (
                  <FormStudio aksi={saveDefinitionAction} awalan={`definisi-${d.id}`} id={`definisi-${d.id}`} className="pin-baris-aksi"
                    hasil={hasilBidang(sp, "definisi-baris", ["jumlah"], s, { baris: d.id, kunci: (k) => (k === "DEFINITION_MIX_TOTAL" ? "galat.definition_mix_total_baris" : kunciKode(k)) })}>
                    <input type="hidden" name="definisi" value={d.id} />
                    <input type="hidden" name="hal" value={halaman} />
                    <TeksStudio nama="judul" kelasLabel={label} kelas={field} label={s("studio.definisi.f.judul")} awal={d.title} />
                    <TeksStudio nama="jumlah" type="number" inputMode="numeric" min={1} kelasLabel={label} kelas={field} label={s("studio.definisi.f.jumlah")} awal={String(d.item_count)} />
                    <TombolKirim className={button} sibuk={s("tombol.menyimpan")}>{s("studio.definisi.simpan")}</TombolKirim>
                  </FormStudio>
                ) : null}
                {/* E-K4: an edit is answered in its own row */}<HasilDi q={sp} bagian="definisi-baris" baris={d.id} kalimat={banner} />
                {bab?.status === "INGESTED" && bukaUbah(d.id) ? <SimpanIsian form={`definisi-${d.id}`} ditolak={ditolak("definisi")} pemilik={pemilik} /> : null}
              </li>
            );
          })}
        </ul>
        {/* a page past the last says so, rather than an empty list (the Second Eye's finding 5); W3.2: the Empty state */}
        {definitions.length === 0 && halaman > 1 ? <Kosong jenis="tidak_cocok" kalimat={s("config.empty")} /> : null}
        <Penomoran halaman={halaman} lagi={lagi} ke={ke} locale={locale} benda={s("koleksi.benda.definisi")} jumlah={definitions.length} />
      </section>
    </div>
  );
}
