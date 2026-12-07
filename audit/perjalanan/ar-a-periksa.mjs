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
// THE PLANT (Bob 22:29Z: A1 must be seen red before it counts). AUDIT_AR_A_TANAM=1: after the decisions, the public
// JSON of the first REVOKED certificate is altered IN THIS BROWSER ONLY (Playwright route; no product, no database
// change): it claims validity BERLAKU and carries a recalculated score. A1 must go red on publik_api, and the public
// no-recalculation assertion red on the JSON. Never set on an evidence run.
const TANAM = process.env.AUDIT_AR_A_TANAM === "1";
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
    const teks = RAPI(await page.locator("main").first().innerText().catch(() => ""));
    const halaman = keadaanDari(teks);
    // fetched FROM the page (same origin), so a planted route applies to it as to any reader's browser
    const r = await page.evaluate(async (u) => { const x = await fetch(u); return { status: x.status, json: await x.json().catch(() => ({})) }; },
      `/api/verifikasi/${encodeURIComponent(token)}`).catch(() => null);
    const json = r?.json ?? {};
    // Sharon's J7-1 (Second Eye 22:19Z): the public check states NO recalculated result, and no score at all (D2-R R-c)
    const HITUNG = /dihitung ulang|recalculat|\d+(?:[.,]\d+)?\s?%/i;
    const hitung_halaman = (teks.match(HITUNG) ?? [null])[0];
    const hitung_api = Object.entries(json).filter(([k, v]) => /mastery|score|skor|nilai|persen|percent|hitung|recalc/i.test(k) || HITUNG.test(String(v))).map(([k]) => k);
    return { halaman, api: keadaanApi(json.validity), api_status: r?.status ?? null, hitung_halaman, hitung_api };
  }

  /** the admin panel: the row holding the number (the admin is signed in) */
  async function admin(nomor, cari) {
    await page.goto(`${APP}/konfigurasi/sertifikat?cari=${encodeURIComponent(cari)}`); await tunggu();
    // a table row at a wide screen; at a narrow one the list is cards (AR-A, L-107): the innermost VISIBLE element that holds
    // both the number and a state word is that certificate's row or card
    const KEADAAN = /Berlaku|Valid|Dicabut|Revoked|Digantikan|Replaced|Sedang ditinjau|Under review/;
    const baris = page.locator("tr, [role=row], li, article, div", { hasText: nomor }).filter({ hasText: KEADAAN }).locator("visible=true");
    const n = await baris.count();
    if (!n) return "TIDAK_ADA_BARIS";
    return keadaanDari(await baris.nth(n - 1).innerText());
  }

  /** the holder's certificate page for the assignment: which number it shows, and what it says of it */
  async function pemegangHalaman(T, nomorDikenal) {
    await page.goto(`${APP}/belajar/${T}/sertifikat`); await tunggu();
    const teks = await page.locator("main").first().innerText().catch(() => "");
    // which certificate the page shows: the number under its «Nomor sertifikat» label. Since L-106 the chain's end also
    // names the one it replaces («Menggantikan sertifikat {lama}»), so the first number in the text is not enough
    const berlabel = RAPI(teks).match(/(?:Nomor sertifikat|Certificate number)\s*([A-Z0-9]+\/\d+)/i)?.[1] ?? null;
    const disebut = (n) => new RegExp(`(Menggantikan sertifikat|Replaces certificate|digantikan oleh|replaced by)\\s*${n.replace("/", "\\/")}`, "i").test(RAPI(teks));
    const nomor = (berlabel && nomorDikenal.includes(berlabel) ? berlabel : null)
      ?? nomorDikenal.find((n) => teks.includes(n) && !disebut(n)) ?? nomorDikenal.find((n) => teks.includes(n)) ?? null;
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
    const tanam = TANAM && titik === "setelah-keputusan" ? Object.entries(baca).find(([, b]) => b.harap === "DICABUT") : null;
    if (tanam) {
      await page.route(`**/api/verifikasi/${encodeURIComponent(tanam[1].token)}`, async (route) => {
        const asli = await route.fetch();
        const json = await asli.json().catch(() => ({}));
        await route.fulfill({ response: asli, json: { ...json, validity: "BERLAKU", skor_dihitung_ulang: "50%" } });
      });
      appendFileSync(berkas, JSON.stringify({ id: "TANAM", titik, nomor: tanam[0], diubah: "publik_api: validity BERLAKU, skor_dihitung_ulang 50% (browser only)" }) + "\n");
    }
    for (const [nomor, b] of Object.entries(baca)) {
      const p = await publik(b.token);
      b.publik_halaman = p.halaman; b.publik_api = p.api;
      nyatakan("A1-publik-tanpa-hitung-ulang", titik, !p.hitung_halaman && p.hitung_api.length === 0,
        { orang: b.orang, nomor, ...(p.hitung_halaman ? { halaman_menyebut: p.hitung_halaman } : {}), ...(p.hitung_api.length ? { api_menyebut: p.hitung_api } : {}) });
      // a replaced certificate no longer shows in the holder's list, and the holder's page shows one certificate:
      // a surface that does not show this certificate is not counted (A2 asserts which one the page shows)
      const terlihat = ["admin", "pemegang_halaman", "publik_halaman", "publik_api"]
        .filter((k) => b[k] !== undefined && b[k] !== "TIDAK_ADA_BARIS").map((k) => [k, b[k]]);
      const beda = terlihat.filter(([, v]) => v !== b.harap);
      nyatakan("A1", titik, beda.length === 0, { orang: b.orang, nomor, harap: b.harap, permukaan: Object.fromEntries(terlihat),
        ...(b.pemegang_halaman_tersirat ? { pemegang_halaman_tersirat: true } : {}),
        ...(beda.length ? { berbeda: Object.fromEntries(beda) } : {}) });
    }
    if (tanam) await page.unroute(`**/api/verifikasi/${encodeURIComponent(tanam[1].token)}`);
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
    // L-106's routes, decided by Second Eye (ar79/ar-a 459f64f3; Bob 23:02Z): the holder's page /belajar/{T}/sertifikat
    // shows the chain's END; ?sertifikat={id} shows that certificate. Each door must land on the holder's own page
    // (never /verifikasi) showing the number it should, read by its words and number only.
    const id = (n) => j.baca(`select id from public.certificates where certificate_number = '${n}'`);
    const idBaru = id(baru), idLama = id(lama);
    const halaman = `/belajar/${T}/sertifikat`;
    const pintu = [
      { nama: "hasil", dari: `/belajar/${T}/hasil`, harap: baru, sertifikat: [null, idBaru],
        tautan: () => page.getByRole("link", { name: /^(Lihat sertifikat|See the certificate)/ }).first() },
      { nama: "daftar", dari: "/belajar/sertifikat", harap: baru, sertifikat: [null, idBaru],
        tautan: () => page.locator(`a[href*="${halaman}"]`).first() },
      // the new certificate's «Menggantikan sertifikat {lama}»: the number links to the replaced one's own page
      { nama: "menggantikan-ke-lama", dari: halaman, harap: lama, sertifikat: [idLama],
        tautan: () => page.locator("main a", { hasText: lama }).first() },
      // the replaced certificate's own page: «Buka sertifikat yang baru» opens the new one's own page
      { nama: "digantikan-buka-baru", dari: `${halaman}?sertifikat=${encodeURIComponent(idLama)}`, harap: baru, sertifikat: [idBaru],
        tautan: () => page.getByRole("link", { name: /^(Buka sertifikat yang baru|Open the new certificate)/ }).first() },
    ];
    await masukEmail(j, orang); await lewatiTur(j);
    for (const p of pintu) {
      await page.goto(`${APP}${p.dari}`); await tunggu();
      const t = p.tautan();
      if (!(await t.count())) { nyatakan("A2", `pintu-${p.nama}`, false, { orang: orang.nama, baru, lama, dari: p.dari, mendarat: "(no link)" }); continue; }
      const dari = page.url();
      await j.tekan(t, 300);
      await page.waitForURL((u) => u.href !== dari, { timeout: 20000 }).catch(() => {});
      await tunggu();
      if (foto) await foto(`ar-a-a2-${p.nama}`);
      const u = new URL(page.url());
      const teks = RAPI(await page.locator("main").first().innerText().catch(() => ""));
      const digantikan = /sudah digantikan|has been replaced/.test(teks);
      const nomor = teks.includes(baru) && !digantikan ? baru : teks.includes(lama) && digantikan ? lama : "(neither)";
      const jalurOk = u.pathname === halaman && p.sertifikat.includes(u.searchParams.get("sertifikat"));
      nyatakan("A2", `pintu-${p.nama}`, nomor === p.harap && jalurOk, { orang: orang.nama, baru, lama, harap: p.harap,
        mendarat_di: u.pathname + u.search, nomor_tampil: nomor, ...(jalurOk ? {} : { jalur_harap: `${halaman}${p.sertifikat.map((x) => (x ? `?sertifikat=${x}` : "")).join(" | ")}` }),
        keadaan: keadaanDari(teks.split(/Periksa keaslian|Check authenticity/)[0]) });
    }
    await keluar(j);
  }

  return { a1, a2, catatan, merah: () => merah };
}
