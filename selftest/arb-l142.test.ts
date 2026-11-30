/**
 * AR-79 · AR-B L-142 / L-131 (Sharon's pre-review B2; ARB-KATA §L-142): A PIN, A CODE, A TOKEN IS A SECRET SHOWN ONCE.
 * Every /api answer that can carry one is no-store through the one helper (src/app/api/aktifkan/_jawab.ts), so no
 * proxy, service worker or shared machine's disk keeps it. RED FIRST:
 *
 *   L142-S01  static: no route on the secret-bearing list builds its answer itself (NextResponse.json /
 *             NextResponse.redirect); each answers through jawab, kembaliKe or alihkan. The predicate is proven on a
 *             planted route. And POST /api/akun/aktivasi refuses a request from another origin (asalSendiri), as
 *             /api/akun/kartu-kelas does (a case decision under ruling 117, for Sharon's review)
 *   L142-A01  over the running app: every answer of those routes carries Cache-Control no-store: /api/akun/aktivasi's
 *             refusals and the card with its PIN; /api/assets/upload-url's token; /api/assets/read-url's JSON URL;
 *             /api/evaluation/assume's redirects; and /api/akun/aktivasi from another origin is refused
 *   (Sharon C142-1) aktivasi authenticates FIRST: the production deploy's anonymous curl (no Origin) still gets 401;
 *             a signed-in foreign origin gets 403 and nothing is made (S01 reads the order, A01 sends both)
 */
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { Peramban, ipUji, lit, psql } from "./bob26.test";
import { pilihKonteksPeramban } from "./konteks-uji";

/** The routes whose answers can carry a PIN, a code, a token or a signed URL (Sharon B2; WALK-B's 39-route sweep) */
export const RUTE_RAHASIA = [
  "src/app/api/akun/aktivasi/route.ts",
  "src/app/api/assets/upload-url/route.ts",
  "src/app/api/assets/read-url/route.ts",
  "src/app/api/evaluation/assume/route.ts",
  "src/app/api/masuk/kartu/route.ts",
  "src/app/api/akun/foto/route.ts",
  "src/app/api/akun/kartu-kelas/route.ts",
] as const;

/** A route answers by itself when it builds a NextResponse JSON or redirect rather than through the helper */
export function jawabSendiri(sumber: string): string[] {
  const tanpaKomentar = sumber.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  return [...tanpaKomentar.matchAll(/NextResponse\.(json|redirect)\(/g)].map((m) => m[0]);
}

export const arbL142Tests: SelfTest[] = [
  {
    id: "L142-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // the predicate, proven on a planted route and on one that answers through the helper
      const tanam = `export async function POST() { const pin = "123456"; return NextResponse.json({ ok: true, pin }); }`;
      const baik = `import { jawab } from "@/app/api/aktifkan/_jawab";\nexport async function POST() { return jawab({ status: 200, body: { ok: true } }); }`;
      c.expect(jawabSendiri(tanam).length === 1 && jawabSendiri(baik).length === 0, "the predicate catches a planted NextResponse.json and passes the helper");
      for (const f of RUTE_RAHASIA) {
        const sumber = readFileSync(join(repoRoot, f), "utf8");
        const sendiri = jawabSendiri(sumber);
        c.expect(sendiri.length === 0, `${f} answers by itself ${sendiri.length} time(s) (${[...new Set(sendiri)].join(", ")}), not through jawab/kembaliKe/alihkan`);
      }
      const helper = readFileSync(join(repoRoot, "src/app/api/aktifkan/_jawab.ts"), "utf8");
      c.expect(/export function alihkan\(/.test(helper) && (helper.match(/"cache-control": "no-store"/g) ?? []).length >= 3,
        "the one helper has jawab, kembaliKe and alihkan, each no-store");
      const aktivasi = readFileSync(join(repoRoot, "src/app/api/akun/aktivasi/route.ts"), "utf8");
      c.expect(/asalSendiri\(request\.headers/.test(aktivasi), "POST /api/akun/aktivasi checks the request's origin (asalSendiri), as kartu-kelas does");
      // Sharon C142-1: authentication first, so an anonymous caller (deploy-vercel-production.yml's curl, no Origin) still
      // gets 401; then the origin, before the body is read or anything is written
      const kode = aktivasi.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
      const [masuk, asal, isi] = [kode.indexOf("auth.getUser()"), kode.indexOf("asalSendiri(request.headers"), kode.indexOf("request.json()")];
      c.expect(masuk > 0 && asal > masuk && isi > asal,
        `aktivasi authenticates (${masuk}), then checks the origin (${asal}), then reads the body (${isi})`);
      return c.verdict(`reads the source: the ${RUTE_RAHASIA.length} secret-bearing routes answer only through the one no-store helper (planted route caught), and /api/akun/aktivasi checks its origin`);
    },
  },
];

export const arbL142AppTests: SelfTest[] = [
  {
    id: "L142-A01",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const tag = randomBytes(4).toString("hex").replace(/[0-9]/g, (d) => "ghijklmnop"[Number(d)]);
      const tanpaSimpan = (r: Response) => /no-store/i.test(r.headers.get("cache-control") ?? "");
      const lihat = (nama: string, r: Response) => c.expect(tanpaSimpan(r), `${nama}: ${r.status}, Cache-Control «${r.headers.get("cache-control") ?? "none"}» (no-store)`);

      // a learner of a synthetic school of its own, for one class card
      const nama = `Murid Rahasia ${tag}`;
      const murid = psql(`
        do $$ declare v_p uuid; v_inst uuid; begin
          perform set_config('app.seed_intent', 'synthetic', true);
          insert into public.institutions (name, slug, is_synthetic, is_active)
          values (${lit(`Sekolah Rahasia ${tag}`)}, ${lit(`sekolah-rahasia-${tag}`)}, true, true) returning id into v_inst;
          update public.institutions set namespace = (select x from generate_series(1, 500) g, lateral (select upper(substr(md5(${lit(tag)} || g), 1, 3)) x) q
                                                      where x ~ '^[A-Z]{3}$' and not exists (select 1 from public.institutions t where upper(t.namespace) = q.x) limit 1)
           where id = v_inst;
          insert into public.persons (display_name) values (${lit(nama)}) returning id into v_p;
          perform public.issue_institutional_id(v_p, v_inst);
        end $$;
        select id from public.persons where display_name = ${lit(nama)};`).split("\n").pop()!;

      const anon = new Peramban(asal, ipUji());
      lihat("aktivasi, signed out", await anon.kirim("/api/akun/aktivasi", { json: { mode: "CLASSROOM_CARD", person_id: murid } }));
      // Sharon C142-1: the production deploy's smoke, mirrored: an anonymous POST with no Origin (curl) is 401
      const asap = await fetch(`${asal}/api/akun/aktivasi`, {
        method: "POST", redirect: "manual", headers: { "content-type": "application/json", "x-real-ip": ipUji() },
        body: JSON.stringify({ mode: "CLASSROOM_CARD", person_id: "00000000-0000-0000-0000-000000000000" }),
      });
      c.expect(asap.status === 401, `the deploy smoke's anonymous no-Origin POST: ${asap.status} (401)`);
      lihat("aktivasi, the deploy smoke's anonymous POST", asap);
      const admin = new Peramban(asal, ipUji());
      await admin.jsonDari("/masuk/password", { form: { identitas: "uji.sysadmin", password: "Sintetis-Sys-91!" } });
      await pilihKonteksPeramban(admin, "MENGELOLA:PLATFORM");
      lihat("aktivasi, no mode", await admin.kirim("/api/akun/aktivasi", { json: {} }));
      lihat("aktivasi, a malformed person", await admin.kirim("/api/akun/aktivasi", { json: { mode: "CLASSROOM_CARD", person_id: "x" } }));

      // from another origin: the same signed-in admin's cookies, a foreign Origin
      const kue = [...admin.kue].map(([k, v]) => `${k}=${v}`).join("; ");
      const asing = await fetch(`${asal}/api/akun/aktivasi`, {
        method: "POST", redirect: "manual",
        headers: { cookie: kue, origin: "https://penyerang.invalid", "sec-fetch-site": "cross-site", "x-real-ip": ipUji(), "content-type": "application/json" },
        body: JSON.stringify({ mode: "CLASSROOM_CARD", person_id: murid }),
      });
      c.expect(asing.status === 403, `aktivasi from another origin: ${asing.status} (403, nothing made)`);
      lihat("aktivasi from another origin", asing);
      const dibuatAsing = psql(`select count(*) from public.accounts where person_id = ${lit(murid)}`);
      c.expect(dibuatAsing === "0", `no account was made from another origin (${dibuatAsing})`);

      const kartu = await admin.kirim("/api/akun/aktivasi", { json: { mode: "CLASSROOM_CARD", person_id: murid } });
      const isi = (await kartu.clone().json().catch(() => null)) as { pin?: string } | null;
      c.expect(kartu.status === 200 && /^\d{6}$/.test(isi?.pin ?? ""), `the card with its PIN: ${kartu.status}`);
      lihat("aktivasi, the card with its PIN", kartu);
      lihat("aktivasi, refused (a second card for the same person)", await admin.kirim("/api/akun/aktivasi", { json: { mode: "CLASSROOM_CARD", person_id: murid } }));

      // a signed upload token, then the signed read URL as JSON, for the admin's own profile path
      const pid = psql(`select person_id from public.person_usernames where username = 'uji.sysadmin'`).trim();
      lihat("upload-url, signed out", await anon.kirim("/api/assets/upload-url", { json: { path: `profile/${pid}/l142.png` } }));
      lihat("upload-url, an invalid path", await admin.kirim("/api/assets/upload-url", { json: { path: "../x" } }));
      const unggah = await admin.kirim("/api/assets/upload-url", { json: { path: `laporan/${crypto.randomUUID()}.png` } });
      const token = ((await unggah.clone().json().catch(() => null)) as { token?: string } | null)?.token;
      c.expect(unggah.status === 200 && typeof token === "string" && token.length > 10, `upload-url gave a token: ${unggah.status}`);
      lihat("upload-url, the token", unggah);
      lihat("read-url, signed out", await anon.kirim(`/api/assets/read-url?path=${encodeURIComponent(`profile/${pid}/l142.png`)}`));
      lihat("read-url, an invalid path", await admin.kirim(`/api/assets/read-url?path=..%2Fx`));
      lihat("read-url, a JSON answer for a missing object", await admin.kirim(`/api/assets/read-url?path=${encodeURIComponent(`profile/${pid}/tiada-${tag}.png`)}`));

      // the persona door answers with redirects
      lihat("assume, no persona", await admin.kirim("/api/evaluation/assume", { form: { persona_id: "" } }));
      lihat("assume, signed out", await anon.kirim("/api/evaluation/assume", { form: { persona_id: "x" } }));
      await admin.kirim("/keluar", { method: "POST" });
      return c.verdict("over the running app: every answer of the secret-bearing routes, the PIN and the token included, is no-store, and /api/akun/aktivasi refuses another origin");
    },
  },
];
