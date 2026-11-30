import "server-only";
import nodemailer from "nodemailer";
import { supabaseService } from "@/lib/supabase/service";
import type { EmailJadi, JenisEmail, KonteksEmail } from "@/lib/email/templat";
import { bacaPengaturanEmail, type PengaturanEmail } from "./pengaturan";
import { GalatEmail, hashAlamat, normalisasiAlamat } from "@/lib/email/alamat";
import type { Locale } from "@/lib/hle";

export { GalatEmail, hashAlamat, normalisasiAlamat };

/**
 * The send log's two calls. In production they are the service-role RPCs; a
 * test may pass the same two SQL functions reached another way, so the rules
 * it proves are the database's own.
 */
export type CatatanKirim = {
  cadang(jenis: JenisEmail, hashPenerima: string): Promise<{ log_id: string; allowed: boolean; limit_scope: string | null }>;
  selesai(logId: string, akhir: "SENT" | "REFUSED_BY_HOST" | "FAILED", kodeSmtp: number | null): Promise<boolean>;
};

export function catatanLayanan(): CatatanKirim {
  const db = supabaseService();
  return {
    async cadang(jenis, hashPenerima) {
      const { data, error } = await db.rpc("email_send_reserve", { p_kind: jenis, p_recipient_hash: hashPenerima });
      if (error || !data?.log_id) throw new GalatEmail("the send log could not reserve this send");
      return data as { log_id: string; allowed: boolean; limit_scope: string | null };
    },
    async selesai(logId, akhir, kodeSmtp) {
      const { error } = await db.rpc("email_send_settle", { p_log_id: logId, p_outcome: akhir, p_smtp_code: kodeSmtp });
      return !error;
    },
  };
}

/**
 * BOB-25 (Gate 2E, D-057(a)): THE ONE SENDING MODULE. Every PINTAR email goes
 * through kirimEmail: the activation code, the resend, recovery, password
 * changed, the PINTAR Digital Card, security notices, and Gate 2E's proof.
 *
 * WHAT IT GUARANTEES:
 *   1. Configuration first (pengaturan.ts). A missing variable or an unsafe
 *      connection throws before anything is counted or sent.
 *   2. The finished email is checked. An empty subject or body, or a subject
 *      with a line break (header injection), throws before anything is sent.
 *   3. The limits decide before the host is reached (email_send_reserve, under
 *      one lock). A refusal is logged and sends nothing.
 *   4. A send the host refuses, for its hourly limit or any SMTP error, or
 *      one that never connects, is logged and reported as NOT SENT. Nothing is
 *      ever reported as sent unless the host accepted it.
 *   5. The log holds the recipient's SHA-256 and the SMTP reply code, never an
 *      address, a code, a PIN, a password or the message (the migration has no
 *      column for one). Nothing here writes the address, the message or the
 *      host's reply text to the console either: a reply can echo the address.
 */

export type HasilKirim =
  | { terkirim: true; rujukan: string }
  | { terkirim: false; alasan: "BATAS_ALAMAT" | "BATAS_UMUM" | "DITOLAK_SERVER" | "GAGAL_KIRIM" | "DITAHAN_UJI"; rujukan: string };

/**
 * P-2 (staging promotion proposal; owner, 5 Nov: «No unrestricted real-inbox sending»). OUTSIDE PRODUCTION'S ORIGIN
 * PINTAR SENDS ONLY TO AN ADDRESS IT CONTROLS OR TO A RESERVED TEST DOMAIN:
 *   - PINTAR's own domain, exactly (no subdomain, no lookalike): its mailboxes are PINTAR's;
 *   - the reserved names of RFC 2606 / RFC 6761 (.test, .invalid, .example, .localhost, example.com/.net/.org),
 *     which no real person can hold;
 *   - an address named in PENERIMA_UJI_TAMBAHAN, which only a reviewed change can add: the dedicated synthetic test
 *     inboxes of D1's real-client check (P6), when the owner authorises them. Empty until then.
 * Anything else is held: not sent, not logged, no budget spent. The identity routes answer before they send and only
 * log the outcome, so a held send reads on the screen exactly as a stranger's request does. Production's origin is
 * not restricted: production sends to the people it serves.
 */
export const DOMAIN_PINTAR = "pintarselalu.com";
export const PENERIMA_UJI_TAMBAHAN: readonly string[] = [];
const DOMAIN_CADANGAN = new Set(["example.com", "example.net", "example.org"]);
export function penerimaBolehDiUji(alamat: string): boolean {
  const a = normalisasiAlamat(alamat);
  if (PENERIMA_UJI_TAMBAHAN.includes(a)) return true;
  const domain = a.slice(a.lastIndexOf("@") + 1);
  return domain === DOMAIN_PINTAR || DOMAIN_CADANGAN.has(domain) || /\.(test|invalid|example|localhost)$/.test(domain);
}

export function periksaEmailJadi(email: EmailJadi): void {
  if (typeof email?.subjek !== "string" || email.subjek.trim() === "") throw new GalatEmail("the email has no subject");
  if (/[\r\n]/.test(email.subjek)) throw new GalatEmail("the subject carries a line break");
  if (typeof email.html !== "string" || email.html.trim() === "") throw new GalatEmail("the email has no HTML body");
  if (typeof email.teks !== "string" || email.teks.trim() === "") throw new GalatEmail("the email has no plain-text body");
}

/**
 * AR-B L-151: THE ONE MESSAGE A SEND CARRIES, built here so a test can build the same one. The text part is the
 * non-React renderer: a name is carried as written («Citra 123 <b>» stays that text) and the part states
 * text/plain; charset=utf-8 (nodemailer writes it for both parts; L151-S01 reads it off the built message). The
 * HTML part's names are encoded by the frame (bingkai.ts).
 */
export function susunPesan(dari: string | { name: string; address: string }, balasKe: string | undefined, alamat: string, email: EmailJadi) {
  return {
    from: dari,
    replyTo: balasKe,
    to: alamat,
    subject: email.subjek,
    text: email.teks,
    html: email.html,
    disableFileAccess: true,
    disableUrlAccess: true,
  };
}

/** The transport for one send. TLS from the first byte on 465, with the certificate checked; plain only to the sink. */
function pengangkut(p: PengaturanEmail) {
  return nodemailer.createTransport({
    host: p.host,
    port: p.port,
    secure: p.jalur === "TLS",
    ignoreTLS: p.jalur === "SINK",
    auth: { user: p.user, pass: p.password },
    tls: p.jalur === "TLS" ? { servername: p.host, rejectUnauthorized: true, minVersion: "TLSv1.2" } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    disableFileAccess: true,
    disableUrlAccess: true,
    logger: false,
    debug: false,
  });
}

function kodeSmtp(nilai: unknown): number | null {
  const n = typeof nilai === "number" ? nilai : typeof nilai === "string" ? Number(nilai.slice(0, 3)) : NaN;
  return Number.isInteger(n) && n >= 200 && n <= 599 ? n : null;
}

export async function kirimEmail(
  {
    ke,
    jenis,
    susun,
    locale,
  }: {
    ke: string;
    jenis: JenisEmail;
    susun: (konteks: KonteksEmail) => EmailJadi;
    /** AR-B L-147: the language the email is written in (the request's); absent, Bahasa Indonesia */
    locale?: Locale;
  },
  catatan: CatatanKirim = catatanLayanan(),
): Promise<HasilKirim> {
  const p = bacaPengaturanEmail();
  const alamat = normalisasiAlamat(ke);
  const email = susun({ asal: p.asal, staging: p.staging, ...(locale ? { locale } : {}) });
  periksaEmailJadi(email);

  if (p.staging && !penerimaBolehDiUji(alamat)) {
    console.error("[email] held: outside production an address outside PINTAR's own and the test domains is not sent", { jenis });
    return { terkirim: false, alasan: "DITAHAN_UJI", rujukan: "" };
  }

  const izin = await catatan.cadang(jenis, hashAlamat(alamat));
  const rujukan = String(izin.log_id);
  if (!izin.allowed) {
    return { terkirim: false, alasan: izin.limit_scope === "GLOBAL" ? "BATAS_UMUM" : "BATAS_ALAMAT", rujukan };
  }

  let hasil: HasilKirim;
  let kode: number | null = null;
  let akhir: "SENT" | "REFUSED_BY_HOST" | "FAILED";
  try {
    const info = await pengangkut(p).sendMail(susunPesan(p.dari, p.balasKe, alamat, email));
    kode = kodeSmtp(info.response);
    const diterima = ((info.accepted ?? []) as Array<string | { address: string }>).map((a) =>
      String(typeof a === "string" ? a : a.address).toLowerCase());
    if (diterima.includes(alamat) && (info.rejected ?? []).length === 0) {
      akhir = "SENT";
      hasil = { terkirim: true, rujukan };
    } else {
      akhir = "REFUSED_BY_HOST";
      hasil = { terkirim: false, alasan: "DITOLAK_SERVER", rujukan };
    }
  } catch (e) {
    kode = kodeSmtp((e as { responseCode?: unknown }).responseCode);
    akhir = kode === null ? "FAILED" : "REFUSED_BY_HOST";
    hasil = { terkirim: false, alasan: kode === null ? "GAGAL_KIRIM" : "DITOLAK_SERVER", rujukan };
  }

  if (!(await catatan.selesai(rujukan, akhir, kode))) {
    // The send's own outcome stands; only its log row could not be settled.
    console.error("[email] the send log row was not settled", { rujukan, jenis, akhir });
  }
  if (!hasil.terkirim) console.error("[email] not sent", { rujukan, jenis, alasan: hasil.alasan, kode });
  return hasil;
}
