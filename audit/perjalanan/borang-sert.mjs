// C87-2: the certificate review. State as ar-e4c makes it: certificates issued through the product, then the key
// correction by the product's two-person path (school admin proposes, head of department confirms).
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { muatUlang } from "./lib.mjs";
import { APP, browser, dunia, lewati, masuk, orang, tenang } from "./bantu.mjs";
import { uji } from "./borang-uji.mjs";

muatUlang();
execFileSync("node", [join(dirname(fileURLToPath(import.meta.url)), "..", "dunia", "terbitkan.mjs")], { stdio: "pipe", env: process.env });
const sql = (q) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XqAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
const soal = String(dunia()["w14.soal_salah_kunci"]).replace(/"/g, "");
const koreksi = sql(`select dunia.sebagai('w14.admin'); select (public.ajukan_koreksi_kunci('${soal}'::uuid, array['B'], 'Sintetis: kunci soal ini dikoreksi untuk uji isian.')) ->> 'koreksi';`).split("\n").pop();
sql(`select dunia.sebagai('w14.kaprodi'); select public.tegaskan_koreksi_kunci('${koreksi}'::uuid);`);
const ratih = orang("w14.murid_terbit");
const tinjau = sql(`select r.id from public.certificate_reviews r join public.certificates c on c.id = r.certificate_id where c.person_id = '${ratih.person}'::uuid and r.decision is null order by r.opened_at desc limit 1`);
const a = await masuk(orang("w14.admin")); await lewati(a);
await a.goto(APP + "/konfigurasi/sertifikat"); await tenang(a); await lewati(a);
const pintu = a.locator("[data-pemilih=konteks] button[data-konteks]");
if (new URL(a.url()).pathname === "/" && (await pintu.count())) { await pintu.first().click(); await tenang(a); await a.goto(APP + "/konfigurasi/sertifikat"); await tenang(a); }
await uji(a, "B04", "Sertifikat sekolah, review: «Konfirmasi berlaku» (reason, 10 characters or more)", { form: `form#tinjau-${tinjau}`, field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: hasil masih lulus, sertifikat tetap berlaku" }, kirim: ["button[name=keputusan][value=CONFIRMED]"] });
await browser.close();
