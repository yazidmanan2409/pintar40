// One look (Bob, 22 Dec): /pimpinan with a class chosen, as a dean. A dean is offered a class only with a role at it, so
// the school admin first gives the dean that role on «Peran» (/konfigurasi/staf), by the screen.
import { APP, browser, masuk, orang, tenang } from "./bantu.mjs";
import { baca } from "./lib.mjs";
import { siap, isi } from "./pendataan.mjs";
const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const dekan = orang("w18.dekan"), K = orang("w18.kelas_p");
const orangDekan = baca(`select ac.person_id from accounts ac join auth.users u on u.id=ac.auth_user_id where u.email='${dekan.email}'`);
const a = await masuk(orang("w14.admin"), 1280); await siap(a);
await a.goto(`${APP}/konfigurasi/staf?orang=${orangDekan}`); await siap(a);
await a.locator("#staf-tambah-peran").selectOption("DEAN");
await a.locator("#staf-tambah-tempat").selectOption(K);
await a.locator("#staf-tambah-sampai").fill("2027-06-25");
await a.locator("#staf-ubah-alasan").fill("Sintetis: dekan juga memimpin kelas ini.");
await a.getByRole("button", { name: /^(Tinjau|Review)/ }).click(); await tenang(a); await siap(a);
await a.locator("[data-staf-terapkan] button[type=submit]").click(); await a.waitForTimeout(2000); await tenang(a);
console.log("PERAN", baca(`select string_agg(role::text || ' @ ' || n.kind::text || ' ' || n.name, ', ') from role_assignments r join org_nodes n on n.id=r.scope_node_id where r.person_id='${orangDekan}' and r.revoked_at is null`));
const d = await masuk(dekan, LEBAR); await siap(d);
await d.goto(`${APP}/pimpinan`); await siap(d);
await d.locator("nav.pin-lingkup a", { hasText: "8P (dunia)" }).first().click(); await tenang(d); await siap(d);
console.log("URL", new URL(d.url()).pathname + new URL(d.url()).search.replace(/[0-9a-f-]{36}/g, "<id>"));
console.log("TEKS", (await isi(d)).replace(/Dr\. dr\.[\s\S]*$/, "").slice(0, 3000));
await d.screenshot({ path: `${process.env.AUDIT_OUT}/pimpinan-kelas-${LEBAR}.png`, fullPage: true });
await browser.close();
