// AR-A · the cross-surface journey assertions (plan §2 AR-A; Bob 29 Nov 22:01Z). Unlike the J harnesses these JUDGE:
// each assertion is written as one JSON line to <out>/ar-a.jsonl, and the walk fails (exit 1) when any is red.
//
//   A1  after a recalculation (and after each decision that follows it), every surface that shows a certificate states
//       the same validity as the issuer's record: the holder's certificate page, the holder's list, the admin panel's
//       row (/konfigurasi/sertifikat), the public check page (/verifikasi/{token}) and its JSON (/api/verifikasi/{token})
//   A2  after a reissue, «Lihat sertifikat» (the result page's link, and the holder's list row) opens the NEW
//       certificate, not the replaced one (L-106)
//
// Driven by J7's walk (AUDIT_AR_A=1 node audit/perjalanan/j7.mjs): J7's world (W14), J7's people, J7's steps. The
// validity is read from the words each surface shows (hle.ts state labels, ID and EN; Daisy's ARA-KATA leaves the state
// words unchanged), never from a CSS class; the certificate is identified by its number.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { APP, keluar, lewatiTur, masukEmail } from "./lib.mjs";

export const AKTIF = process.env.AUDIT_AR_A === "1";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();

/** the validity a piece of surface text states; the order matters (a replaced certificate's page also says «Berlaku»
 *  of nothing, but a valid one's page may mention «digantikan» nowhere): the specific states first, «Berlaku» last */
export function keadaanDari(teks) {
  const t = RAPI(teks);
  if (/Tidak sah|Not valid/.test(t)) return "TIDAK_SAH";
  if (/sudah dicabut|has been revoked|Dicabut oleh penerbit|Revoked by the issuer|\bDicabut\b|\bRevoked\b/.test(t)) return "DICABUT";
  if (/sudah digantikan|has been replaced|Digantikan sertifikat|Replaced by a newer|\bDigantikan\b|\bReplaced\b/.test(t)) return "DIGANTIKAN";
  if (/Sedang ditinjau|Under review/.test(t)) return "DITINJAU";
  if (/\bBerlaku\b|\bValid\b/.test(t)) return "BERLAKU";
  return "TIDAK_TERBACA";
}

/** the API's `validity` field, mapped onto the same four words */
function keadaanApi(v) {
  const t = String(v ?? "").toUpperCase().replace(/\s+/g, "_");
  return ["BERLAKU", "DITINJAU", "DICABUT", "DIGANTIKAN", "TIDAK_SAH"].includes(t) ? t : `TIDAK_TERBACA(${v})`;
}

export function pemeriksa(j) {
  const { page } = j;
  const berkas = join(j.out, "ar-a.jsonl");
  let merah = 0;
  const tunggu = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(500); };

  /** one assertion: written whatever its colour */
  function nyatakan(id, titik, ok, rincian) {
    if (!ok) merah++;
    appendFileSync(berkas, JSON.stringify({ id, titik, hasil: ok ? "HIJAU" : "MERAH", ...rincian, waktu: new Date().toISOString() }) + "\n");
    return ok;
  }

  /** the issuer's record for one person: every certificate with its number, token and expected word */
  function catatan(orang) {
    const baris = j.baca(`select coalesce(string_agg(c.certificate_number || '|' || c.verification_token || '|' ||
        case when c.status = 'SUPERSEDED' then 'DIGANTIKAN' when c.status = 'REVOKED' then 'DICABUT'
             when exists (select 1 from public.certificate_reviews r where r.certificate_id = c.id and r.decision is null) then 'DITINJAU'
             when c.status = 'ISSUED' then 'BERLAKU' else c.status::text end, E'\\n' order by c.created_at), '')
      from public.certificates c where c.person_id = '${orang.person}' and c.status <> 'ELIGIBLE'`);
    return baris.split("\n").filter(Boolean).map((l) => { const [nomor, token, harap] = l.split("|"); return { nomor, token, harap }; });
  }

  /** the public check, signed out: the page's words and the JSON's `validity` */
  async function publik(token) {
    await page.goto(`${APP}/verifikasi/${encodeURIComponent(token)}`); await tunggu();
    const halaman = keadaanDari(await page.locator("main").first().innerText().catch(() => ""));
    const r = await page.request.get(`${APP}/api/verifikasi/${encodeURIComponent(token)}`).catch(() => null);
    const json = r ? await r.json().catch(() => ({})) : {};
    return { halaman, api: keadaanApi(json.validity), api_status: r?.status() ?? null };
  }

  /** the admin panel: the row holding the number (the admin is signed in) */
  async function admin(nomor, cari) {
    await page.goto(`${APP}/konfigurasi/sertifikat?cari=${encodeURIComponent(cari)}`); await tunggu();
    const baris = page.locator("tr, [role=row]", { hasText: nomor }).first();
    if (!(await baris.count())) return "TIDAK_ADA_BARIS";
    return keadaanDari(await baris.innerText());
  }

  /** the holder's certificate page for the assignment: which number it shows, and what it says of it */
  async function pemegangHalaman(T, nomorDikenal) {
    await page.goto(`${APP}/belajar/${T}/sertifikat`); await tunggu();
    const teks = await page.locator("main").first().innerText().catch(() => "");
    const nomor = nomorDikenal.find((n) => teks.includes(n)) ?? null;
    // a valid certificate's page names no state: it shows the certificate, with no review, revoked or replaced banner;
    // that is read as BERLAKU, said to be implied (the words before «Periksa keaslian», whose own line is not a state)
    const k = keadaanDari(teks.split(/Periksa keaslian|Check authenticity/)[0]);
    return { nomor, keadaan: k === "TIDAK_TERBACA" && nomor ? "BERLAKU" : k, tersirat: k === "TIDAK_TERBACA" && !!nomor };
  }

  /** the holder's list: its rows carry no number, only the assignment's link and a pill; the pills of the rows that
   *  open this assignment's certificate page */
  async function pemegangDaftar(T) {
    await page.goto(`${APP}/belajar/sertifikat`); await tunggu();
    const baris = page.locator(`a[href$="/belajar/${T}/sertifikat"]`);
    const out = [];
    for (let i = 0; i < await baris.count(); i++) out.push(keadaanDari(await baris.nth(i).innerText()));
    return out;
  }

  /**
   * A1 at one point of the journey, for the given people: the admin reads its rows, each holder reads their pages,
   * then the public check (signed out) reads every certificate. Each certificate is one assertion.
   */
  async function a1(titik, adminOrang, orangs, T, foto) {
    const rekam = Object.fromEntries(orangs.map((o) => [o.person, catatan(o)]));
    const baca = {};
    const daftar = {};
    for (const o of orangs) for (const c of rekam[o.person]) baca[c.nomor] = { orang: o.nama, harap: c.harap, token: c.token };
    await masukEmail(j, adminOrang); await lewatiTur(j);
    for (const o of orangs) for (const c of rekam[o.person]) baca[c.nomor].admin = await admin(c.nomor, o.nama.split(" ")[0]);
    if (foto) await foto(`ar-a-${titik}-admin`);
    await keluar(j);
    for (const o of orangs) {
      await masukEmail(j, o); await lewatiTur(j);
      const nomor = rekam[o.person].map((c) => c.nomor);
      const h = await pemegangHalaman(T, nomor);
      if (foto) await foto(`ar-a-${titik}-${o.nama.split(" ")[0].toLowerCase()}`);
      if (h.nomor) { baca[h.nomor].pemegang_halaman = h.keadaan; if (h.tersirat) baca[h.nomor].pemegang_halaman_tersirat = true; }
      daftar[o.nama] = { pil: await pemegangDaftar(T), rekam: rekam[o.person] };
      await keluar(j);
    }
    for (const [nomor, b] of Object.entries(baca)) {
      const p = await publik(b.token);
      b.publik_halaman = p.halaman; b.publik_api = p.api;
      // a replaced certificate no longer shows in the holder's list, and the holder's page shows one certificate:
      // a surface that does not show this certificate is not counted (A2 asserts which one the page shows)
      const terlihat = ["admin", "pemegang_halaman", "publik_halaman", "publik_api"]
        .filter((k) => b[k] !== undefined && b[k] !== "TIDAK_ADA_BARIS").map((k) => [k, b[k]]);
      const beda = terlihat.filter(([, v]) => v !== b.harap);
      nyatakan("A1", titik, beda.length === 0, { orang: b.orang, nomor, harap: b.harap, permukaan: Object.fromEntries(terlihat),
        ...(b.pemegang_halaman_tersirat ? { pemegang_halaman_tersirat: true } : {}),
        ...(beda.length ? { berbeda: Object.fromEntries(beda) } : {}) });
    }
    // the holder's list: every pill it shows is a state one of the person's certificates holds now, and the current
    // certificate's state is among them
    for (const [orang, { pil, rekam: r }] of Object.entries(daftar)) {
      const harap = r.map((c) => c.harap), kini = r[r.length - 1]?.harap;
      const asing = pil.filter((x) => !harap.includes(x));
      nyatakan("A1-daftar", titik, pil.length > 0 && asing.length === 0 && pil.includes(kini),
        { orang, pil_daftar: pil, harap_per_sertifikat: Object.fromEntries(r.map((c) => [c.nomor, c.harap])), ...(asing.length ? { asing } : {}) });
    }
    return { sertifikat: baca, daftar: Object.fromEntries(Object.entries(daftar).map(([k, v]) => [k, v.pil])) };
  }

  /**
   * A2 after the reissue: as the holder, «Lihat sertifikat» from the result page, then the list's row; each must
   * land on a page showing the new number. Reached by keyboard (Tab to the link, Enter).
   */
  async function a2(orang, T, baru, lama, foto) {
    await masukEmail(j, orang); await lewatiTur(j);
    const pintu = [
      ["hasil", `/belajar/${T}/hasil`, () => page.getByRole("link", { name: /^(Lihat sertifikat|See the certificate)/ }).first()],
      ["daftar", "/belajar/sertifikat", () => page.locator(`a[href$="/belajar/${T}/sertifikat"]`).first()],
    ];
    for (const [nama, url, tautan] of pintu) {
      await page.goto(`${APP}${url}`); await tunggu();
      const t = tautan();
      if (!(await t.count())) { nyatakan("A2", `pintu-${nama}`, false, { orang: orang.nama, baru, lama, mendarat: "(no link)" }); continue; }
      await j.tekan(t, 300);
      await page.waitForURL((u) => /\/sertifikat/.test(u.pathname) && !u.pathname.endsWith("/belajar/sertifikat"), { timeout: 20000 }).catch(() => {});
      await tunggu();
      if (foto) await foto(`ar-a-a2-${nama}`);
      const teks = RAPI(await page.locator("main").first().innerText().catch(() => ""));
      const nomor = teks.includes(baru) && !/sudah digantikan|has been replaced/.test(teks) ? baru : teks.includes(lama) ? lama : "(neither)";
      nyatakan("A2", `pintu-${nama}`, nomor === baru, { orang: orang.nama, baru, lama, mendarat_di: new URL(page.url()).pathname, nomor_tampil: nomor,
        keadaan: keadaanDari(teks.split(/Periksa keaslian|Check authenticity/)[0]) });
    }
    await keluar(j);
  }

  return { a1, a2, catatan, merah: () => merah };
}
