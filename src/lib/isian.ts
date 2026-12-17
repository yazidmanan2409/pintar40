/**
 * CR-84 (3) (D-127; DG-24): A REFUSED SUBMISSION REOPENS WITH EXACTLY WHAT THE PERSON SENT.
 *
 * Studio's forms post to server actions that answer by sending the page back with a code (D-011). The page then drew
 * each form afresh from its defaults, so a refusal threw away what the person had typed or chosen. What they sent is
 * kept, for one press, in this browser tab's own session storage: never in the address (which reaches logs and
 * history) and never on the server. It is written when the form is sent, read and deleted the next time the form is
 * drawn, and put back only when that page says this form's submission was refused, for the same person, into the same
 * form (its hidden identity fields unchanged). A file is never kept.
 *
 * S1 (the owner's shared-device rule, Bob 05:24Z, Sharon's acceptance): WHAT ONE ACCOUNT TYPED NEVER REACHES ANOTHER ON THE SAME DEVICE.
 * (1) an empty owner (no signed-in viewer) never matches: nothing is kept for it and nothing is restored for it; (2) every kept entry
 * is removed by `hapusSemuaIsian` when the person signs out (BarisSesi's «Keluar», «Keluar dari semua perangkat») and, whatever
 * happened at sign-out (a failed or interrupted one, an expired session, another person signing in without signing out), by the
 * check every signed-in form makes BEFORE it restores or draws anything: an entry of another owner empties them all (`adaIsianAsing`).
 *
 * Pure over a minimal form shape, so the tests drive it with no browser.
 */

export type Bidang = { name: string; type: string; value: string; checked?: boolean };
export type Isian = { pemilik: string; nilai: Record<string, string> };

export const KUNCI_ISIAN = "pintar:isian:";

const disimpan = (b: Bidang) => b.name !== "" && b.type !== "file" && b.type !== "submit" && b.type !== "button" && b.type !== "password";

/** What a form holds now: every named field but files and buttons; a checkbox as "on" or "". */
export function isianDari(bidang: Iterable<Bidang>, pemilik: string): Isian {
  // S1: with no owner nothing is kept (an entry nobody could ever be given back is only text left on the device)
  if (pemilik === "") return { pemilik, nilai: {} };
  const nilai: Record<string, string> = {};
  for (const b of bidang) {
    if (!disimpan(b)) continue;
    nilai[b.name] = b.type === "checkbox" || b.type === "radio" ? (b.checked ? (b.type === "radio" ? b.value : "on") : (nilai[b.name] ?? "")) : b.value;
  }
  return { pemilik, nilai };
}

/**
 * Puts what was sent back into the same form: only for the same person, only when every hidden field still holds what
 * it held (the same item, the same finding), and never into a hidden field. Returns how many fields it restored.
 */
export function pulihkanIsian(bidang: Bidang[], isian: Isian | null, pemilik: string): number {
  if (!isian || pemilik === "" || isian.pemilik !== pemilik) return 0;
  for (const b of bidang) {
    if (b.type === "hidden" && b.name in isian.nilai && isian.nilai[b.name] !== b.value) return 0;
  }
  let n = 0;
  for (const b of bidang) {
    if (!disimpan(b) || b.type === "hidden" || !(b.name in isian.nilai)) continue;
    const v = isian.nilai[b.name];
    if (b.type === "checkbox") b.checked = v === "on";
    else if (b.type === "radio") b.checked = b.value === v;
    else b.value = v;
    n++;
  }
  return n;
}

/** Reads a stored value back, trusting nothing: anything not of the shape is nothing. */
export function bacaIsian(teks: string | null): Isian | null {
  if (!teks) return null;
  try {
    const x = JSON.parse(teks) as unknown;
    if (!x || typeof x !== "object") return null;
    const { pemilik, nilai } = x as Record<string, unknown>;
    if (typeof pemilik !== "string" || !nilai || typeof nilai !== "object") return null;
    const bersih: Record<string, string> = {};
    for (const [k, v] of Object.entries(nilai as Record<string, unknown>)) if (typeof v === "string") bersih[k] = v;
    return { pemilik, nilai: bersih };
  } catch {
    return null;
  }
}

/** The part of a Storage the two helpers below use (the tests give one without a browser). */
export type Gudang = { readonly length: number; key(i: number): string | null; getItem(k: string): string | null; removeItem(k: string): void };

const kunciIsian = (g: Gudang) => Array.from({ length: g.length }, (_, i) => g.key(i)).filter((k): k is string => !!k && k.startsWith(KUNCI_ISIAN));

/** Removes every kept entry of every form on this device; returns how many. Called at sign-out and when another owner's entry is found. */
export function hapusSemuaIsian(g: Gudang): number {
  const k = kunciIsian(g);
  for (const x of k) g.removeItem(x);
  return k.length;
}

/** True when any kept entry belongs to another owner than `pemilik` (or to no one). An empty `pemilik` finds nothing: a page with no viewer is not a signed-in page. */
export function adaIsianAsing(g: Gudang, pemilik: string): boolean {
  if (pemilik === "") return false;
  return kunciIsian(g).some((k) => {
    const x = bacaIsian(g.getItem(k));
    return x === null || x.pemilik !== pemilik;
  });
}
