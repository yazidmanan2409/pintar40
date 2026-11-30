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
 *   P142-S01  (P-142-1, Bob 13:37Z, Sharon's conditions 13:38Z) static: ONE origin check for every state-changing /api
 *             request that carries session cookies, in src/proxy.ts before anything else. src/lib/asal.ts's perluPeriksaAsal
 *             is executed over a table (non-GET /api with an sb-*-auth-token or pintar_* cookie: checked; GET, no cookies,
 *             /api/dev/*, a page: not); the proxy calls it with asalSendiri first; every non-GET route file under
 *             src/app/api is under the proxy's matcher, and a planted matcher that leaves one out is caught
 *   P142-A01  over the running app: a signed-in admin's cookies from another origin are refused 403 (no-store) by one
 *             POST per route class (assets/upload-url, certificates/issue, draf-ai, evaluation/assume, sesi/buka,
 *             sesi/detak, sesi/kunci, sesi/keluar-semua, akun/aktivasi), and the session still stands afterwards; the same
 *             requests from PINTAR's own origin are not refused by it; a request with no cookies is not checked (the deploy
 *             smoke's 401 stands)
 *   (Sharon C142-1) aktivasi authenticates FIRST: the production deploy's anonymous curl (no Origin) still gets 401;
 *             a signed-in foreign origin gets 403 and nothing is made (S01 reads the order, A01 sends both)
 */
import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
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

/** The routes under src/app/api that answer a state-changing method, as their paths */
export function ruteUbah(root: string): string[] {
  const keluar: string[] = [];
  const jalan = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const f = join(d, e.name);
      if (e.isDirectory()) jalan(f);
      else if (e.name === "route.ts" && /export (?:async function|const) (?:POST|PUT|PATCH|DELETE)\b/.test(readFileSync(f, "utf8"))) {
        keluar.push("/" + relative(join(root, "src/app"), d).split(sep).join("/").replace(/\[\[?\.\.\.[^\]]+\]\]?/g, "x").replace(/\[[^\]]+\]/g, "x"));
      }
    }
  };
  jalan(join(root, "src/app/api"));
  return keluar.sort();
}

/** Which of these paths the proxy's matcher leaves out (Next's matcher: the pattern anchored on the whole path) */
export function lolosPenjaga(matcher: string[], jalur: string[]): string[] {
  const pola = matcher.map((m) => new RegExp(`^${m}$`));
  return jalur.filter((j) => !pola.some((p) => p.test(j)));
}

export const arbL142Tests: SelfTest[] = [
  {
    id: "P142-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let perlu: ((m: string, p: string, k: string[]) => boolean) | undefined;
      // loaded by its path at run time, so a missing module is this check's red, never the build's
      try { perlu = ((await import(pathToFileURL(join(repoRoot, "src/lib/asal.ts")).href)) as { perluPeriksaAsal?: typeof perlu }).perluPeriksaAsal; } catch { /* reported below */ }
      if (c.expect(typeof perlu === "function", "src/lib/asal.ts exports perluPeriksaAsal")) {
        const SB = "sb-127-auth-token";
        const tabel: Array<[string, string, string[], boolean]> = [
          ["POST", "/api/assets/upload-url", [SB], true], ["PUT", "/api/x", [`${SB}.0`], true], ["PATCH", "/api/x", ["pintar_jaga"], true],
          ["DELETE", "/api/x", ["pintar-sesi-geser"], true], ["POST", "/api/sesi/detak", ["pintar_pribadi", "lain"], true],
          ["POST", "/api/dev-lain", [SB], true], ["post", "/api/x", [SB], true],
          ["GET", "/api/assets/read-url", [SB], false], ["HEAD", "/api/x", [SB], false], ["OPTIONS", "/api/x", [SB], false],
          ["POST", "/api/akun/aktivasi", [], false], ["POST", "/api/akun/aktivasi", ["lain", "sb-x-code-verifier"], false],
          ["POST", "/api/dev/alat", [SB], false], ["POST", "/api/dev", [SB], false], ["POST", "/aktivasi", [SB], false],
        ];
        for (const [m, p, k, harap] of tabel) {
          c.expect(perlu!(m, p, k) === harap, `${m} ${p} with [${k.join(", ")}]: ${harap ? "checked" : "not checked"}`);
        }
      }
      const proxy = readFileSync(join(repoRoot, "src/proxy.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
      const badan = proxy.slice(proxy.indexOf("export async function proxy("));
      const [periksa, asal, lain] = [badan.indexOf("perluPeriksaAsal("), badan.indexOf("asalSendiri("), badan.indexOf("createServerClient(")];
      c.expect(periksa > 0 && asal > periksa && lain > asal, `the proxy checks the origin (${periksa}, ${asal}) before anything else (${lain})`);
      c.expect(/status: 403/.test(badan.slice(asal, lain)) && /no-store/.test(badan.slice(asal, lain)), "a refused origin is 403, no-store");
      const matcher = [...(/matcher:\s*\[([^\]]*)\]/.exec(proxy)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      const rute = ruteUbah(repoRoot);
      c.expect(rute.length >= 30 && rute.includes("/api/akun/aktivasi") && rute.includes("/api/sesi/detak"), `the state-changing routes are read (${rute.length})`);
      const lolos = lolosPenjaga(matcher, rute);
      c.expect(matcher.length > 0 && lolos.length === 0, `every state-changing /api route is under the proxy's matcher (left out: ${lolos.join(", ") || "none"})`);
      const tanam = lolosPenjaga(["/((?!_next/static|_next/image|favicon.ico|fonts/|api/akun/).*)"], rute);
      c.expect(tanam.includes("/api/akun/aktivasi"), "a planted matcher that leaves api/akun out is caught");
      const aktivasi = readFileSync(join(repoRoot, "src/app/api/akun/aktivasi/route.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
      c.expect(!/asalSendiri\(/.test(aktivasi), "akun/aktivasi's own check is folded into the one in the proxy (one authority)");
      // PINTAR's own server calling its own /api with the person's cookies (issueIfEligible: ARA-A01 caught it refused)
      // says where it comes from, PINTAR's origin, or the one check refuses it too
      const sendiri: string[] = [];
      const telusur = (d: string) => {
        for (const e of readdirSync(d, { withFileTypes: true })) {
          const f = join(d, e.name);
          if (e.isDirectory()) { if (!f.endsWith(join("src", "app", "api"))) telusur(f); continue; }
          if (!/\.tsx?$/.test(e.name)) continue;
          const kode = readFileSync(f, "utf8");
          for (const m of kode.matchAll(/fetch\(`\$\{appUrl\(\)\}\/api\/[^`]*`\s*,\s*\{([\s\S]*?)\}\);/g)) {
            if (/method:\s*"(POST|PUT|PATCH|DELETE)"/.test(m[1]) && !/origin:/.test(m[1])) sendiri.push(`${relative(repoRoot, f)}: ${m[0].slice(0, 60)}`);
          }
        }
      };
      telusur(join(repoRoot, "src"));
      c.expect(sendiri.length === 0, `PINTAR's own server-side calls to its /api say PINTAR's origin (${sendiri.join("; ") || "all do"})`);
      return c.verdict(`executes perluPeriksaAsal (src/lib/asal.ts) and reads the source of src/proxy.ts and the ${rute.length} state-changing route files: one origin check for every cookie-carrying non-GET /api request, first in the proxy; every such route under its matcher (a planted escape caught); aktivasi's own check folded in`);
    },
  },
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
      // RESTATED FOR P-142-1 (Bob 13:37Z: one authority): aktivasi's origin check is the proxy's (P142-S01, P142-A01);
      // Sharon C142-1 still holds in the route: it authenticates before it reads the body
      const aktivasi = readFileSync(join(repoRoot, "src/app/api/akun/aktivasi/route.ts"), "utf8");
      const kode = aktivasi.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
      const [masuk, isi] = [kode.indexOf("auth.getUser()"), kode.indexOf("request.json()")];
      c.expect(masuk > 0 && isi > masuk, `aktivasi authenticates (${masuk}) before it reads the body (${isi})`);
      return c.verdict(`reads the source: the ${RUTE_RAHASIA.length} secret-bearing routes answer only through the one no-store helper (planted route caught), and /api/akun/aktivasi authenticates before it reads the body`);
    },
  },
];

export const arbL142AppTests: SelfTest[] = [
  {
    id: "P142-A01",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const admin = new Peramban(asal, ipUji());
      await admin.jsonDari("/masuk/password", { form: { identitas: "uji.sysadmin", password: "Sintetis-Sys-91!" } });
      await pilihKonteksPeramban(admin, "MENGELOLA:PLATFORM");
      const kue = () => [...admin.kue].map(([k, v]) => `${k}=${v}`).join("; ");
      c.expect(admin.kue.size > 0, "the admin is signed in");
      const KELAS: Array<[string, Record<string, string>, string]> = [
        ["/api/assets/upload-url", { "content-type": "application/json" }, JSON.stringify({ path: `laporan/${crypto.randomUUID()}.png` })],
        ["/api/certificates/issue", { "content-type": "application/json" }, JSON.stringify({})],
        ["/api/draf-ai", { "content-type": "application/json" }, JSON.stringify({})],
        ["/api/evaluation/assume", { "content-type": "application/x-www-form-urlencoded" }, "persona_id="],
        ["/api/sesi/buka", { "content-type": "application/json" }, JSON.stringify({})],
        ["/api/sesi/detak", { "content-type": "application/json" }, JSON.stringify({})],
        ["/api/sesi/kunci", { "content-type": "application/json" }, JSON.stringify({})],
        ["/api/akun/aktivasi", { "content-type": "application/json" }, JSON.stringify({ mode: "CLASSROOM_CARD", person_id: "00000000-0000-0000-0000-000000000000" })],
        ["/api/sesi/keluar-semua", { "content-type": "application/json" }, JSON.stringify({})],
      ];
      for (const [jalur, h, isi] of KELAS) {
        for (const [nama, kepala] of [
          ["another origin", { origin: "https://penyerang.invalid", "sec-fetch-site": "cross-site" }],
          ["a cross-site request with no Origin", { "sec-fetch-site": "cross-site" }],
        ] as const) {
          const r = await fetch(`${asal}${jalur}`, { method: "POST", redirect: "manual", body: isi,
            headers: { ...h, ...kepala, cookie: kue(), "x-real-ip": ipUji() } });
          c.expect(r.status === 403 && /no-store/i.test(r.headers.get("cache-control") ?? ""),
            `${jalur} from ${nama} with the admin's cookies: ${r.status}, «${r.headers.get("cache-control") ?? "none"}» (403, no-store)`);
        }
      }
      // the session still stands: keluar-semua and kunci from another origin did nothing
      const masih = await admin.kirim("/api/sesi/detak", { json: {} });
      c.expect(masih.status !== 401 && masih.status !== 403 && masih.status !== 423, `the admin's own detak afterwards: ${masih.status} (still signed in, not locked, not refused)`);
      // PINTAR's own origin is not refused by it
      for (const jalur of ["/api/sesi/detak", "/api/draf-ai", "/api/certificates/issue"]) {
        const r = await admin.kirim(jalur, { json: {} });
        c.expect(r.status !== 403, `${jalur} from PINTAR's own origin: ${r.status} (not refused by the origin check)`);
      }
      // no cookies: not checked; the route's (or the proxy's) own answer stands
      const tanpa = await fetch(`${asal}/api/certificates/issue`, { method: "POST", redirect: "manual",
        headers: { "content-type": "application/json", origin: "https://penyerang.invalid", "x-real-ip": ipUji() }, body: "{}" });
      c.expect(tanpa.status === 401, `no cookies, another origin: ${tanpa.status} (401: not signed in, never 403)`);
      await admin.kirim("/keluar", { method: "POST" });
      return c.verdict("over the running app: a signed-in admin's cookies from another origin (or cross-site with no Origin) are refused 403, no-store, by one POST per route class; kunci and keluar-semua from there did nothing; PINTAR's own origin is not refused; no cookies is not checked (401 stands)");
    },
  },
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
