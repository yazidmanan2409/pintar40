"use client";
/**
 * The one learner-facing item surface, used by both the pre-test (§1) and the
 * post-test (§4). The differences between them are props, not a second
 * component: a diagnostic screen and a formal one share a renderer, so a rule
 * fixed in one cannot quietly stop applying in the other.
 *
 * WHAT IT NEVER HAS. No answer key, no correctness, no rationale — the payload
 * it receives has been projected through the database's allow-list and
 * re-checked by the engine's `sanitize()`, and there is no field here to leak.
 * Options carry a display position, never the authored label, so the shuffle
 * is not undone by reading the DOM.
 *
 * THE OUTBOX (§4 resilience). Every answer is written to a durable local
 * outbox keyed (session, presented item, client_seq) BEFORE it is sent, and
 * removed only when the server acknowledges it. On mount — a refresh, a
 * reconnect, a returning tab — the component re-reads the SERVER's state and
 * replays whatever the outbox still holds. Session state is never
 * reconstructed locally: the outbox holds unacknowledged answers and nothing
 * else, and the server decides what it already has (INV-28 makes a replay
 * safe: the same key and the same payload is acknowledged, not duplicated).
 *
 * THE HESITATION PILL (§6). The client never decides when help is due. It
 * reports that the learner is looking at a question and asks the server, whose
 * clock started when the server first issued it; the pill appears only when
 * the server says the configured window has passed. Offline, the ask fails and
 * nothing is offered — which is the required behaviour, not a degradation.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { t, format, type HleEvent, type Locale, type Stage } from "@/lib/hle";
import type { PaperEntry, AssistanceState, AssistanceLevel } from "@/lib/assessment-engine";
import { TeksBaris } from "@/components/teks/Teks";
import { belumDisimpan, diterimaDariBacaan, idTerbaca, masihTerbaru, sameAnswer, sesudahBaca, soalAwal, tidakPernahDikirim, type Answer, type Entry, type Layar, type Pilihan, type RingkasanJawaban } from "@/lib/kumpulkan";
import { PERISTIWA_BERAKHIR, sesiSudahBerakhir, statusSesi } from "@/lib/sesi-berakhir";
import { bacaDaftar, bacaTerkirim, catatTerkirim, kunciDiganti, kunciDitolak, kunciTidakDipakai, tambahDaftar, tulisNilai } from "@/lib/peti";
import { ALAMAT_PERIKSA, dijawabDiHalaman, jedaAwal, jedaBantuan, periksaSaatLuring } from "@/lib/bantuan-terjadwal";
import AlasanNonaktif from "@/components/AlasanNonaktif";
import PanelSesiBerakhir from "@/components/sesi/PanelSesiBerakhir";
import { KUNCI_AKHIR_PEMAIN, akhirDariGalat, akhirDariKeadaan, kalimatSisaJadwal, kunciLewat, perluSisaLima, selisihJam, type AkhirPemain, type PengerjaanSaya } from "@/lib/pengerjaan-kontrak";
import { isi } from "@/lib/isi";

export type ItemPlayerProps = {
  sessionId: string;
  paper: PaperEntry[];
  /** Display positions already accepted by the server, per presented item. */
  accepted: Record<string, Answer>;
  /** Highest client_seq the server has per presented item. */
  seqs: Record<string, number>;
  /** per question, the id of the counted answer the page was read with */
  dilihat?: Record<string, string>;
  /** Lines about this sitting above the player; they leave the screen with it. */
  children?: ReactNode;
  /** Questions with an answer PINTAR stored after time was up, and does not count. */
  tidakDihitung?: string[];
  /** Questions with a choice PINTAR stored and does not count because a newer answer was already saved. */
  tidakDipakai?: string[];
  mode: "PEMETAAN" | "PENGUASAAN";
  /**
   * BOB-50 (D-082(d)): whether this session is the cycle's Uji Penguasaan
   * (assessment mode POST_TEST), the one sitting that asks for a certificate.
   * An Uji Cepat borrows the PENGUASAAN treatment but never certifies.
   */
  memintaSertifikat: boolean;
  stage: string | null;
  allowsPause: boolean;
  startedAt: string | null;
  /** The assessment's hesitation window in seconds, from the server (session_state); null: it offers no help. */
  assistanceWindow: number | null;
  finishHref: string;
  /** AR-C row 3, Sharon 10:57Z (2): the route's own server read of pengerjaan_saya, and whether that read already finds the
   * sitting past its deadline, so a player opened directly in the window is locked from its first paint */
  lewatAwal?: boolean;
  keadaanAwal?: PengerjaanSaya | null;
  /** Sharon C-R3-G3: the route's request time, the first server now the player's clock is judged against */
  kiniServer?: number;
  /** J6.14 (STU-20): the reader's language for the player's own words; questions and options are never translated. */
  locale: Locale;
  /** K1: the learner's register for this request (SD, or none): the words of the learner persona only. Not `stage`, which is the assessment's own. */
  tahapBelajar?: Stage;
  actions: {
    submitAnswer: (presentedItemId: string, clientSeq: number, value: Answer,
                   receiptMode?: "LIVE" | "REPLAYED" | "LATE_SYNC", clientAssertedAt?: string,
                   dasar?: { dilihat: string | null; sendiri: string[] }) =>
      Promise<{ ok: true; outcome: string; id?: string } | { ok: false; code: string | null; detail: string | null }>;
    noteView: (presentedItemId: string) => Promise<{ ok: true; dwellSeconds: number | null } | { ok: false }>;
    assistance: (presentedItemId: string) =>
      Promise<{ ok: true; state: AssistanceState } | { ok: false; code: string | null; detail: string | null }>;
    openAssistance: (presentedItemId: string, level: number) =>
      Promise<{ ok: true; level: AssistanceLevel } | { ok: false; code: string | null; detail: string | null }>;
    dismissAssistance: (presentedItemId: string) => Promise<{ ok: boolean }>;
    pauseSession: (sessionId: string) => Promise<{ ok: boolean }>;
    resumeSession: (sessionId: string) => Promise<{ ok: boolean }>;
    noteIntegrity: (sessionId: string,
                    category: "VISIBILITY_CHANGE" | "RECONNECT" | "RAPID_OPTION_CHANGE",
                    observation: Record<string, number | string>) => Promise<{ ok: boolean }>;
    finishSession: (sessionId: string, manifest: Record<string, number>) =>
      Promise<{ ok: true; resultId: string } | { ok: false; code: string | null; detail: string | null }>;
    /** A1 (A1-R1): how the sitting stands now, as the database tells its learner (pengerjaan_saya); never a reason. */
    keadaanSesi?: (sessionId: string) => Promise<{ ok: true; keadaan: PengerjaanSaya; sekarang?: number } | { ok: false; kode?: string | null }>;
    /** What PINTAR holds, read before a held answer is sent again. */
    jawabanTersimpan?: (sessionId: string) => Promise<{ ok: true; ringkasan: RingkasanJawaban } | { ok: false; kode: string | null }>;
  };
};

const STAGE_KEY: Record<string, HleEvent> = {
  SD: "assist.SD", SMP: "assist.SMP", SMA: "assist.SMA", UNIVERSITAS: "assist.UNIVERSITAS",
};

function stageKey(stage: string | null): HleEvent {
  const s = (stage ?? "").trim().toUpperCase();
  if (s.startsWith("SD")) return STAGE_KEY.SD;
  if (s.startsWith("SMP")) return STAGE_KEY.SMP;
  if (s.startsWith("SMA") || s.startsWith("SMK")) return STAGE_KEY.SMA;
  return STAGE_KEY.UNIVERSITAS;
}

/*
 * THE OUTBOX, ONE KEY PER ENTRY (R1). It used to be one JSON object per session,
 * rewritten whole on every change, so two tabs of the same assessment could
 * overwrite each other's unacknowledged answers. An entry is now its own key,
 * `pintar.outbox.<session>.<presented item>.<client_seq>`, written before it is
 * sent and removed only when the server acknowledges it or refuses it for good.
 * Where storage is unavailable the entry lives in memory for this page, so
 * Finish still sees it; it is simply not durable across a reload.
 */
const prefix = (sessionId: string) => `pintar.outbox.${sessionId}.`;
const entryKey = (sessionId: string, e: { presentedItemId: string; clientSeq: number }) =>
  `${prefix(sessionId)}${e.presentedItemId}.${e.clientSeq}`;
const memory = new Map<string, Entry>();

function readEntries(sessionId: string): Entry[] {
  const found = new Map<string, Entry>();
  for (const [k, v] of memory) if (k.startsWith(prefix(sessionId))) found.set(k, v);
  if (typeof window !== "undefined") {
    try {
      const ls = window.localStorage;
      // the pre-R1 single-object outbox, carried over once rather than lost
      const legacyKey = `pintar.outbox.${sessionId}`;
      const legacy = ls.getItem(legacyKey);
      if (legacy) {
        for (const e of Object.values(JSON.parse(legacy) as Record<string, Entry>)) {
          ls.setItem(entryKey(sessionId, e), JSON.stringify(e));
        }
        ls.removeItem(legacyKey);
      }
      const keys: string[] = [];
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k && k.startsWith(prefix(sessionId))) keys.push(k);
      }
      for (const k of keys) {
        try { found.set(k, JSON.parse(ls.getItem(k) ?? "") as Entry); } catch { /* not ours */ }
      }
    } catch {
      /* storage unavailable: the in-memory entries above are all there is */
    }
  }
  return [...found.values()].sort((a, b) =>
    a.presentedItemId === b.presentedItemId ? a.clientSeq - b.clientSeq
      : a.presentedItemId < b.presentedItemId ? -1 : 1);
}

/** A stamp for one choice: the time to the millisecond, then three random digits, so no other choice has it. */
function stempelBaru(): string {
  return `${new Date().toISOString().slice(0, -1)}${String(Math.floor(Math.random() * 1000)).padStart(3, "0")}Z`;
}

/** For each number this page issued, the highest seq PINTAR held for the question then (`Entry.dasar`). */
const dasarNomor = new Map<string, number>();

function putEntry(sessionId: string, e: Entry) {
  const k = entryKey(sessionId, e);
  const isi: Entry = { ...e, dasar: e.dasar ?? dasarNomor.get(k) ?? 0, dikirim: e.dikirim ?? false };
  try {
    window.localStorage.setItem(k, JSON.stringify(isi));
    memory.delete(k);
  } catch {
    memory.set(k, isi);
  }
}

function dropEntry(sessionId: string, e: Entry) {
  const k = entryKey(sessionId, e);
  memory.delete(k);
  try { window.localStorage.removeItem(k); } catch { /* nothing stored */ }
}

/** What one delivery attempt came to. */
// A3 (D12): "lain", the sitting continues on another session; terminal for this page, never retried (Daisy §2.4)
// "diganti": a later answer is saved, so the held one is not sent. "putus": the page is over (see `putus`)
type Delivery = "acked" | "pending" | "offline" | "closed" | "lain" | "diganti" | "putus";
/** Why the page is over: its session ended, or the sitting is not the signed-in person's. */
type Putus = "berakhir" | "bukan_milik";

export default function ItemPlayer(props: ItemPlayerProps) {
  const { sessionId, paper, mode, stage, allowsPause, actions, finishHref, memintaSertifikat } = props;
  const router = useRouter();
  const formal = mode === "PENGUASAAN";
  const kata = (k: HleEvent) => t(k, "learner", { locale: props.locale, stage: props.tahapBelajar });

  // W3: a reload opens the first question without a saved answer, not question 1
  const [index, setIndex] = useState(() => soalAwal(paper.map((p) => p.presentedItemId), props.accepted));
  const [accepted, setAccepted] = useState<Record<string, Answer>>(props.accepted);
  const diterima = useRef(accepted);
  useEffect(() => { diterima.current = accepted; }, [accepted]);
  // the choices on screen not yet acknowledged, each with what it was chosen over; the ref is what a send and a read see
  const [layar, setLayar] = useState<Record<string, Layar>>({});
  const layarRef = useRef(layar);
  const ubahLayar = useCallback((ubah: (l: Record<string, Layar>) => Record<string, Layar>) => {
    layarRef.current = ubah(layarRef.current);
    setLayar(layarRef.current);
  }, []);
  /** Takes the choice off the screen only if it is still this value. */
  const lepasLayar = useCallback((item: string, value: Answer) => ubahLayar((l) => {
    if (!sameAnswer(l[item]?.nilai, value)) return l;
    const sisa = { ...l };
    delete sisa[item];
    return sisa;
  }), [ubahLayar]);
  const draft = useMemo<Record<string, Answer>>(
    () => Object.fromEntries(Object.entries(layar).map(([item, v]) => [item, v.nilai])), [layar]);
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [pending, setPending] = useState<number>(() => readEntries(sessionId).length);
  const [online, setOnline] = useState(() =>
    typeof window === "undefined" ? true : window.navigator.onLine);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  // Keyed by the item they belong to rather than cleared on navigation: a
  // synchronous reset inside the effect would cascade a render, and a reply
  // for the previous question must never be shown against this one.
  const [assist, setAssist] = useState<{ itemId: string; state: AssistanceState } | null>(null);
  const [levels, setLevels] = useState<{ itemId: string; opened: AssistanceLevel[] }>(
    { itemId: "", opened: [] });
  const [navOpen, setNavOpen] = useState(false);
  // R1: what Finish says to the learner when it cannot finish yet, and whether
  // the server has closed the session under this page (another tab finished).
  const [notice, setNotice] = useState<HleEvent | null>(null);
  const [closed, setClosed] = useState(false);
  // A3 (Daisy A3-KODE-PEMULIHAN.md §1, §2.4, §5): the sitting continues on another session; the question area gives way
  // to the neutral panel, nothing is sent or retried from here, and nothing here shows a refusal
  const [lain, setLain] = useState(false);
  // Daisy (bcecb425, B4): a sitting the school ended stays ended on this page. Nothing under the notice can be pressed,
  // and focus moves to the notice, so its «Kembali ke Belajar» is the next stop
  const [diakhiri, setDiakhiri] = useState(false);
  const pemberitahuan = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (diakhiri) pemberitahuan.current?.focus(); }, [diakhiri]);
  const [finishing, setFinishing] = useState(false);
  // W3: «Kumpulkan» asks once before it hands the test in (posttest.submit_confirm)
  const [asking, setAsking] = useState(false);
  // Readiness (8 Nov): leaving the question returns focus to «Kumpulkan», which reappears in its place.
  const kumpulkan = useRef<HTMLButtonElement>(null);
  const balikKumpulkan = useRef(false);
  useEffect(() => {
    if (!asking && balikKumpulkan.current) { balikKumpulkan.current = false; kumpulkan.current?.focus(); }
  }, [asking]);
  // THE PAGE IS OVER (SESSION-ENDED-UNIT-SPEC §2): nothing more is taken, sent or checked, and no question stays on
  // screen. Held entries stay on the device. «not yours» outranks «ended», never the other way
  const [putus, setPutus] = useState<Putus | null>(null);
  const putusRef = useRef<Putus | null>(null);
  const putuskan = useCallback((sebab: Putus) => {
    if (putusRef.current === sebab || putusRef.current === "bukan_milik") return;
    putusRef.current = sebab;
    setPutus(sebab);
    setAsking(false);
  }, []);
  // asked only after a server call failed (§1): only a 401 ends the page
  const periksaBerakhir = useCallback(async () => {
    if (putusRef.current) return;
    if (sesiSudahBerakhir(await statusSesi())) putuskan("berakhir");
  }, [putuskan]);
  // on a shared computer or a card the heartbeat's 401 would reload the page before it said anything
  useEffect(() => {
    const tangkap = (e: Event) => { e.preventDefault(); putuskan("berakhir"); };
    window.addEventListener(PERISTIWA_BERAKHIR, tangkap);
    return () => window.removeEventListener(PERISTIWA_BERAKHIR, tangkap);
  }, [putuskan]);
  // Is the sitting the signed-in person's? false only on the database's own refusal; null when the server could not say;
  // «tak_sampai» when the question never arrived, which is being offline
  const milikSendiri = useCallback(async (): Promise<boolean | null | "tak_sampai"> => {
    if (!actions.keadaanSesi) return true;
    try {
      const r = await actions.keadaanSesi(sessionId);
      return r.ok ? true : r.kode === "SITTING_NOT_ALLOWED" ? false : null;
    } catch {
      return "tak_sampai";
    }
  }, [actions, sessionId]);
  // held answers not sent because a later one is saved (kept over a reload until «Mengerti»), those refused because the
  // sitting is over, and those PINTAR stored too late to count
  const [diganti, setDiganti] = useState<string[]>([]);
  const [ditolak, setDitolak] = useState<string[]>([]);
  // choices not used because a newer answer is saved: what PINTAR has of them (`tidakDipakai`), those given up on this
  // device (in the box until «Mengerti», kept over a reload), and those already read there
  const [tidakDipakai, setTidakDipakai] = useState<string[]>(props.tidakDipakai ?? []);
  const [tolakKotak, setTolakKotak] = useState<string[]>([]);
  const [tolakDibaca, setTolakDibaca] = useState<string[]>([]);
  // read after the first paint: the server's own render has no device storage to read
  useEffect(() => {
    const awal = window.setTimeout(() => {
      setDiganti(bacaDaftar(kunciDiganti(sessionId)));
      setDitolak(bacaDaftar(kunciDitolak(sessionId)));
      setTolakKotak(bacaDaftar(kunciTidakDipakai(sessionId)));
    }, 0);
    return () => window.clearTimeout(awal);
  }, [sessionId]);
  const [terlambat, setTerlambat] = useState<string[]>(props.tidakDihitung ?? []);
  const pemberitahuanGanti = useRef<HTMLDivElement>(null);
  // A1 (Daisy, A1-B1): THREE ENDINGS, THREE NOTICES. A sitting the teacher handed in is scored; one ended as not counted
  // is not; one ended with its assignment keeps 4.0's notice. Each says its own sentence, told apart by the refusal's
  // code and by pengerjaan_saya, and each ends the sitting on this page exactly as the school's close does.
  const [akhir, setAkhir] = useState<AkhirPemain | null>(null);
  const akhiri = useCallback((a: AkhirPemain) => {
    setAkhir((lama) => lama ?? a);
    setNotice((lama) => (lama && (Object.values(KUNCI_AKHIR_PEMAIN) as HleEvent[]).includes(lama) ? lama : KUNCI_AKHIR_PEMAIN[a]));
    setDiakhiri(true);
    setAsking(false);
  }, []);
  // A1 (A1-R1): WHEN AN OPEN PLAYER LEARNS OF A CHANGE. It asks how the sitting stands every 45 seconds and after every
  // send: an ending is said at once instead of at «Kumpulkan», and added time is said in a status line that does not
  // take focus. The first answer only records the deadline, so nothing is announced for time added before the page opened.
  const tenggat = useRef<string | null | undefined>(undefined);
  const [tambahan, setTambahan] = useState<number | null>(null);
  // AR-C row 4 (ARC-KATA §9, L-47): the deadline and the hold as the database last told them, the time left drawn from
  // them, and the one five-minute notice (never on a held sitting, never twice)
  const [jamSesi, setJamSesi] = useState<Pick<PengerjaanSaya, "tenggat" | "ditahan" | "berbatas_waktu"> | null>(
    () => props.keadaanAwal ? { tenggat: props.keadaanAwal.tenggat, ditahan: props.keadaanAwal.ditahan, berbatas_waktu: props.keadaanAwal.berbatas_waktu } : null);
  const [sisaJadwal, setSisaJadwal] = useState<string | null>(null);
  const [sisaLima, setSisaLima] = useState(false);
  const limaSudah = useRef(false);
  // Daisy R4-B (fad449d8): a held sitting accepts no answer, hand-in or pause (PR170 SITTING_FROZEN,
  // pengerjaan_gerbang 20270121220000:139, Sharon 07:14Z), so it must not look answerable: one lock for an ended or a held sitting; the next read that finds it resumed unlocks it
  const ditahan = jamSesi?.ditahan === true;
  // Sharon C-R3-G1 (10:46Z): from the server's deadline (tenggat, with restored stop time) the sitting takes no new answer
  // here: nothing is answerable and no time left is said; what was answered before it and is still queued still sends
  // (the outbox below is not gated by this). The closer's ending, read by the same polling, then takes over.
  // Sharon C-R3-G3 (11:23Z): the lock is the deadline it was taken at (kunciLewat), judged on the SERVER's clock: device
  // time plus selisih (from the route's request time, then every keadaanSesi read); only a moved deadline lifts it
  const [kunci, setKunci] = useState<string | null>(props.lewatAwal === true ? (props.keadaanAwal?.tenggat ?? null) : null);
  const selisih = useRef(0);
  const lewat = kunci !== null && !!jamSesi?.tenggat && !ditahan && !diakhiri && !lain;
  const periksaKeadaan = useCallback(async () => {
    if (!actions.keadaanSesi) return;
    let r: Awaited<ReturnType<NonNullable<typeof actions.keadaanSesi>>>;
    const t0 = Date.now();
    try { r = await actions.keadaanSesi(sessionId); } catch { void periksaBerakhir(); return; }
    const t1 = Date.now();
    if (!r.ok) {
      if (r.kode === "SITTING_NOT_ALLOWED") putuskan("bukan_milik"); else void periksaBerakhir();
      return;
    }
    if (typeof r.sekarang === "number") selisih.current = selisihJam(r.sekarang, t0, t1);
    const a = akhirDariKeadaan(r.keadaan);
    if (a) { akhiri(a); return; }
    if (r.keadaan.di_sesi_ini === false) { setLain(true); return; }
    const baru = r.keadaan.tenggat, lama = tenggat.current;
    if (lama && baru && Date.parse(baru) > Date.parse(lama)) setTambahan(Math.round((Date.parse(baru) - Date.parse(lama)) / 60_000));
    tenggat.current = baru;
    setJamSesi({ tenggat: baru, ditahan: r.keadaan.ditahan, berbatas_waktu: r.keadaan.berbatas_waktu });
  }, [actions, akhiri, periksaBerakhir, putuskan, sessionId]);
  useEffect(() => {
    if (putus) return;
    if (diakhiri || lain) return;
    const awal = window.setTimeout(() => { void periksaKeadaan(); }, 0);
    const jeda = window.setInterval(() => { void periksaKeadaan(); }, 45_000);
    return () => { window.clearTimeout(awal); window.clearInterval(jeda); };
  }, [diakhiri, lain, putus, periksaKeadaan]);
  // A3: once the sitting continues elsewhere nothing is sent from here again: no replay, no probe, no online flush
  const lainRef = useRef(false);
  useEffect(() => { lainRef.current = lain; }, [lain]);
  // THE SEQUENCE RULE (R1, F-07). Two sources of truth, never one:
  //   serverSeqs — the highest client_seq the server is known to hold per item
  //                (the page's read, raised by every acknowledgement);
  //   issued     — the highest client_seq this page has issued per item.
  // `nextSeq` is one above BOTH of them AND above everything still in the
  // outbox, which is the one thing a reload used to forget: an answer replayed
  // from the outbox after the page's read carried a seq the read never saw.
  const serverSeqs = useRef<Record<string, number>>({ ...props.seqs });
  const issued = useRef<Record<string, number>>({});
  const current = paper[index];

  const outboxMax = useCallback((item: string) =>
    readEntries(sessionId).filter((e) => e.presentedItemId === item)
      .reduce((m, e) => Math.max(m, e.clientSeq), 0), [sessionId]);

  const nextSeq = useCallback((item: string) => {
    const n = 1 + Math.max(serverSeqs.current[item] ?? 0, issued.current[item] ?? 0, outboxMax(item));
    issued.current[item] = n;
    dasarNomor.set(entryKey(sessionId, { presentedItemId: item, clientSeq: n }), serverSeqs.current[item] ?? 0);
    return n;
  }, [outboxMax, sessionId]);

  // WHAT PINTAR HOLDS NOW, taken onto the page: numbering, what is counted (the only thing shown as saved) and what was
  // stored and not counted. Only forward (`diterimaDariBacaan`); what becomes of a choice on screen is `sesudahBaca`
  // WHAT A CHOICE IS MADE OVER: the counted answer the page shows, and this page's earlier choices for the question
  // (those still held included). The database counts an answer only over what its sender had seen or chose
  const idDihitung = useRef<Record<string, string>>({ ...props.dilihat });
  const stempelSaya = useRef<Record<string, string[]>>({});
  const pilihan = useCallback((item: string): Pilihan => {
    const tertahan = readEntries(sessionId).filter((e) => e.presentedItemId === item);
    const sendiri = [...new Set([...(stempelSaya.current[item] ?? []),
      ...tertahan.flatMap((e) => [...(e.sendiri ?? []), ...(e.stempel ? [e.stempel] : [])])])].slice(-20);
    const stempel = stempelBaru();
    stempelSaya.current[item] = [...sendiri, stempel].slice(-20);
    // what was seen belongs to the moment of choosing
    const dipilih = layarRef.current[item];
    return { stempel, dilihat: dipilih ? dipilih.dilihat : idDihitung.current[item] ?? null, sendiri };
  }, [sessionId]);

  const ackKe = useRef<Record<string, number>>({});
  const bacaKe = useRef(0);
  const bacaDipakai = useRef(0);
  const samakan = useCallback((r: RingkasanJawaban, sejak: Record<string, number>) => {
    const { diterima: baru, seqs } = diterimaDariBacaan(r, serverSeqs.current, sejak, ackKe.current);
    Object.assign(serverSeqs.current, seqs);
    Object.assign(idDihitung.current, idTerbaca(r, seqs));
    const tertahan = readEntries(sessionId);
    const sisa = { ...layarRef.current };
    for (const [item, v] of Object.entries(baru)) {
      const dipilih = sisa[item];
      if (!dipilih) continue;
      const h = sesudahBaca(
        { layar: dipilih, diterima: diterima.current[item], antre: tertahan.filter((e) => e.presentedItemId === item), sendiri: stempelSaya.current[item] ?? [] },
        { nilai: v, id: r.id?.[item] ?? null, stempel: r.stempel?.[item] ?? null });
      if (h.layar) sisa[item] = h.layar; else delete sisa[item];
      if (h.kabar) setDiganti(tambahDaftar(kunciDiganti(sessionId), item));
    }
    ubahLayar(() => sisa);
    setAccepted((a) => ({ ...a, ...baru }));
    // a row stored and not counted stays so: the lists only grow
    setTerlambat((t) => [...new Set([...t, ...r.tidakDihitung])]);
    setTidakDipakai((t) => [...new Set([...t, ...(r.ditolak ?? [])])]);
  }, [sessionId, ubahLayar]);
  // asked when the tab is looked at again and beside the 45-second check: another device may have answered since. Of two
  // reads under way, the one started later wins
  const selaraskan = useCallback(async () => {
    if (putusRef.current || lainRef.current || !actions.jawabanTersimpan) return;
    const ke = ++bacaKe.current;
    const sejak = { ...ackKe.current };
    try {
      const j = await actions.jawabanTersimpan(sessionId);
      if (ke < bacaDipakai.current) return;
      bacaDipakai.current = ke;
      if (j.ok && !putusRef.current) samakan(j.ringkasan, sejak);
    } catch {
      void periksaBerakhir();
    }
  }, [actions, periksaBerakhir, samakan, sessionId]);
  useEffect(() => {
    if (putus || lain) return;
    const jeda = window.setInterval(() => { void selaraskan(); }, 45_000);
    return () => window.clearInterval(jeda);
  }, [lain, putus, selaraskan]);

  // whose sitting it is, asked again each time this tab is looked at
  useEffect(() => {
    const periksa = () => {
      if (document.visibilityState !== "visible") return;
      void milikSendiri().then((m) => { if (m === false) putuskan("bukan_milik"); else if (m === true) void selaraskan(); });
    };
    window.addEventListener("focus", periksa);
    document.addEventListener("visibilitychange", periksa);
    return () => {
      window.removeEventListener("focus", periksa);
      document.removeEventListener("visibilitychange", periksa);
    };
  }, [milikSendiri, putuskan, selaraskan]);

  // ------------------------------------------------------------- the outbox
  /*
   * A HELD ANSWER IS SENT ONLY WHILE IT IS STILL THE LEARNER'S LATEST. One that is not leaves the queue, the question
   * keeps what PINTAR holds, and its number is said above the player until «Mengerti».
   */
  const lepaskan = useCallback((e: Entry, seqServer: number) => {
    const item = e.presentedItemId;
    dropEntry(sessionId, e);
    // the hand-in manifest carries what PINTAR holds, not the number this page had issued
    serverSeqs.current[item] = seqServer;
    issued.current[item] = seqServer;
    lepasLayar(item, e.value);
  }, [lepasLayar, sessionId]);
  /** Sent, or it may have been, and not used for a newer answer: said as that, never as «not sent» or «late». */
  const tolakLebihLama = useCallback((e: Entry, seqServer: number) => {
    lepaskan(e, seqServer);
    setTolakKotak(tambahDaftar(kunciTidakDipakai(sessionId), e.presentedItemId));
  }, [lepaskan, sessionId]);
  /** A held answer gives way to a newer one. «Not sent» only for one that certainly never left the device. */
  const gantikan = useCallback((e: Entry, seqServer: number, ringkasan?: RingkasanJawaban, sejak: Record<string, number> = {}) => {
    if (tidakPernahDikirim(e)) {
      lepaskan(e, seqServer);
      setDiganti(tambahDaftar(kunciDiganti(sessionId), e.presentedItemId));
    } else {
      tolakLebihLama(e, seqServer);
    }
    if (ringkasan) samakan(ringkasan, sejak);
  }, [lepaskan, samakan, sessionId, tolakLebihLama]);

  /** PINTAR stored it after time was up and does not count it: never shown as saved, so the earlier answer stays. */
  const simpanTerlambat = useCallback((item: string, value: Answer) => {
    lepasLayar(item, value);
    setTerlambat((t) => (t.includes(item) ? t : [...t, item]));
  }, [lepasLayar]);

  // STORED AND NOT COUNTED, never shown as saved: too late (a line says so, once; a repeat says nothing more), or chosen
  // over an answer that is no longer the counted one (silent where this page itself has chosen again since)
  const tidakTercatat = useCallback((outcome: string, e: Entry): Delivery | null => {
    const item = e.presentedItemId;
    if (outcome === "RECORDED+retained_unscored") { simpanTerlambat(item, e.value); return "acked"; }
    if (outcome.endsWith("+retained_unscored")) return "acked";
    if (!outcome.endsWith("+superseded")) return null;
    if (Math.max(issued.current[item] ?? 0, outboxMax(item)) > e.clientSeq) return "acked";
    tolakLebihLama(e, serverSeqs.current[item]);
    void selaraskan();
    return "diganti";
  }, [outboxMax, selaraskan, simpanTerlambat, tolakLebihLama]);

  /*
   * ONE DELIVERY, CLASSIFIED BY THE SERVER'S CODE (R1). Only an acknowledgement
   * or a terminal refusal removes an entry:
   *   acked    RECORDED / ACKNOWLEDGED            — removed
   *   PR001    the seq is taken by another answer — renumbered above the server's
   *            high-water mark and sent again; never "offline"
   *   PR002    the session accepts nothing more   — removed, and said to the learner
   *   thrown   the request never arrived          — kept; offline
   *   other    a refusal we cannot interpret      — kept; tried again later
   * A held answer is sent again only for its own learner and only while it is
   * the latest; any refusal asks first whose sitting this is.
   */
  const deliver = useCallback(async (e: Entry, mode: "LIVE" | "REPLAYED"): Promise<Delivery> => {
    let cur = e;
    const item = e.presentedItemId;
    const takSampai = (): Delivery => { void periksaBerakhir(); return "offline"; };
    if (putusRef.current) return "putus";
    if (mode === "REPLAYED") {
      const milik = await milikSendiri();
      if (milik === false) { putuskan("bukan_milik"); return "putus"; }
      if (milik === "tak_sampai") return takSampai();
      if (milik === null) { void periksaBerakhir(); return "pending"; }
      if (actions.jawabanTersimpan) {
        let j: Awaited<ReturnType<NonNullable<typeof actions.jawabanTersimpan>>>;
        const sejak = { ...ackKe.current };
        try { j = await actions.jawabanTersimpan(sessionId); } catch { return takSampai(); }
        // PR081 (a finished certifying sitting reads no answers) is not «nothing is held»: what this browser knows decides
        if (!j.ok && j.kode !== "PR081") { void periksaBerakhir(); return "pending"; }
        const server = j.ok ? j.ringkasan.tertinggi[item] : undefined;
        const terkirim = bacaTerkirim(sessionId, item);
        if (!masihTerbaru(cur, server, terkirim)) {
          // it arrived after time was up, only the reply was lost: said as late, not as overtaken
          const tiba = j.ok && server?.seq === cur.clientSeq && !tidakPernahDikirim(cur) ? j.ringkasan : null;
          if (tiba?.tidakDihitung.includes(item)) {
            lepaskan(cur, cur.clientSeq);
            simpanTerlambat(item, cur.value);
            void selaraskan();
          } else {
            gantikan(cur, server?.seq ?? terkirim, j.ok ? j.ringkasan : undefined, sejak);
          }
          return "diganti";
        }
      }
    }
    for (let attempt = 0; attempt < 4; attempt++) {
      if (putusRef.current) return "putus";
      // marked before it leaves, so that a lost reply or a reload never reads as «never sent»
      if (cur.dikirim !== true) { cur = { ...cur, dikirim: true }; putEntry(sessionId, cur); }
      let r: Awaited<ReturnType<typeof actions.submitAnswer>>;
      try {
        r = await actions.submitAnswer(cur.presentedItemId, cur.clientSeq, cur.value, mode, cur.stempel,
          { dilihat: cur.dilihat ?? null, sendiri: cur.sendiri ?? [] });
      } catch {
        return takSampai();
      }
      if (r.ok) {
        dropEntry(sessionId, cur);
        catatTerkirim(sessionId, item, cur.clientSeq);
        ackKe.current[item] = (ackKe.current[item] ?? 0) + 1;
        serverSeqs.current[item] = Math.max(serverSeqs.current[item] ?? 0, cur.clientSeq);
        const tidak = tidakTercatat(r.outcome, cur);
        if (tidak) return tidak;
        if (r.id) idDihitung.current[item] = r.id;
        // shown as the learner's answer only if nothing newer was taken since
        if (cur.clientSeq >= Math.max(issued.current[item] ?? 0, outboxMax(item))) {
          const v = cur.value;
          setAccepted((a) => ({ ...a, [item]: v }));
        }
        return "acked";
      }
      const milik = await milikSendiri();
      if (milik === false) {
        // the press that found it out is not kept; an entry already held is
        if (mode === "LIVE") dropEntry(sessionId, cur);
        putuskan("bukan_milik");
        return "putus";
      }
      if (milik === "tak_sampai") return takSampai();
      if (milik === null) { void periksaBerakhir(); return "pending"; }
      if (r.code === "PR001") {
        const held = Number(r.detail);
        const ada = Number.isFinite(held) ? held : 0;
        // checked again before renumbering: a held answer never takes a new number over a later one
        if (mode === "REPLAYED" && !masihTerbaru(cur, { seq: ada }, bacaTerkirim(sessionId, item))) {
          gantikan(cur, ada);
          return "diganti";
        }
        serverSeqs.current[item] = Math.max(serverSeqs.current[item] ?? 0, ada);
        dropEntry(sessionId, cur);
        // a fresh press is the latest: what it now stands on is what PINTAR holds
        cur = { ...cur, clientSeq: nextSeq(item), dasar: Math.max(cur.dasar ?? 0, ada) };
        putEntry(sessionId, cur);
        continue;
      }
      if (r.code === "PR002") {
        dropEntry(sessionId, cur);
        setDitolak(tambahDaftar(kunciDitolak(sessionId), item));
        // A1: an answer into a sitting the teacher ended is told which ending it was
        const a = akhirDariGalat(r.code, r.detail);
        if (a === "dinilai" || a === "tidak_dihitung") akhiri(a);
        return "closed";
      }
      // A3: another session controls the sitting; the entry stays held (counted on the panel), and nothing retries it
      if (r.code === "PR170" && r.detail === "SITTING_NOT_CONTROLLER") return "lain";
      void periksaBerakhir();
      return "pending";
    }
    return "pending";
  }, [actions, akhiri, gantikan, lepaskan, milikSendiri, nextSeq, outboxMax, periksaBerakhir, putuskan, selaraskan, sessionId, simpanTerlambat, tidakTercatat]);

  /** Every entry still held, oldest first per item. Stops at the first lost request. */
  const flush = useCallback(async (): Promise<Delivery | "clear"> => {
    if (putusRef.current) return "putus";
    if (lainRef.current) return "lain";
    let result: Delivery | "clear" = "clear";
    for (const e of readEntries(sessionId)) {
      const o = await deliver(e, "REPLAYED");
      if (o === "offline") { result = "offline"; break; }
      if (o === "lain") { setLain(true); break; }
      if (o === "putus") { result = "putus"; break; }
      if (o === "closed") result = "closed";
      else if (o === "pending" && result === "clear") result = "pending";
    }
    setPending(readEntries(sessionId).length);
    setOnline(result !== "offline");
    if (result === "closed") setClosed(true);
    return result;
  }, [deliver, sessionId]);

  // ONE RECOVERY (owner ruling, 3 Oct, item 17). The browser's `online` and a successful offline probe (below)
  // take the same path: the notice clears and every held answer is sent at once. «Tersimpan» still shows only on
  // the server's acknowledgement (deliver), and a resend that does not arrive keeps the answer and turns offline
  // mode, and with it the probe, back on (flush).
  const pulihkan = useCallback(() => { setOnline(true); void flush(); }, [flush]);
  const pulihkanRef = useRef(pulihkan);
  useEffect(() => { pulihkanRef.current = pulihkan; }, [pulihkan]);

  useEffect(() => {
    // The mount replay is deferred by a tick rather than run in the effect
    // body: it settles state, and a synchronous settle here would cascade a
    // render before the first paint for no benefit.
    const first = window.setTimeout(() => { void flush(); }, 0);
    const off = () => setOnline(false);
    window.addEventListener("online", pulihkan);
    window.addEventListener("offline", off);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("online", pulihkan);
      window.removeEventListener("offline", off);
    };
  }, [flush, pulihkan]);

  const send = useCallback(async (entry: PaperEntry, value: Answer) => {
    if (putusRef.current) return;
    const item = entry.presentedItemId;
    const heldForItem = readEntries(sessionId).some((e) => e.presentedItemId === item);
    if (sameAnswer(accepted[item], value) && !heldForItem) return;
    const e: Entry = { presentedItemId: item, clientSeq: nextSeq(item), value, ...pilihan(item) };
    putEntry(sessionId, e);
    setPending(readEntries(sessionId).length);
    const o = await deliver(e, "LIVE");
    setPending(readEntries(sessionId).length);
    setOnline(o !== "offline");
    if (o === "closed") setClosed(true);
    if (o === "lain") { setLain(true); return; }
    if (o === "putus") return;
    // A1 (A1-R1): and on every send
    if (o !== "offline") void periksaKeadaan();
  }, [accepted, deliver, nextSeq, periksaKeadaan, pilihan, sessionId]);

  /*
   * FINISH NEVER OUTRUNS THE LEARNER'S WORK (R1, F-08). A choice still on the
   * screen and not yet taken (W3: chosen, «Simpan jawaban ini» not pressed) is
   * taken first, into the same outbox. Then replay everything held; if anything
   * is still held, do not finish — say so. Otherwise send the manifest (the
   * highest seq taken per item), and the database refuses (PR006) if it does
   * not hold every one of them, whatever this page believed.
   */
  const finish = useCallback(async () => {
    if (finishing || putusRef.current) return;
    // an unread notice about an answer that was not sent stops the hand-in here (never a deadline or a teacher's end)
    const belumDibaca = () => bacaDaftar(kunciDiganti(sessionId)).length + bacaDaftar(kunciTidakDipakai(sessionId)).length > 0;
    if (belumDibaca()) { pemberitahuanGanti.current?.focus(); return; }
    setFinishing(true);
    setNotice(null);
    try {
      // asked before anything on screen is taken: nothing of this press is kept if the sitting is not the signed-in person's
      if ((await milikSendiri()) === false) { putuskan("bukan_milik"); return; }
      for (const u of belumDisimpan(paper.map((p) => p.presentedItemId), draft, accepted, readEntries(sessionId))) {
        putEntry(sessionId, { presentedItemId: u.presentedItemId, clientSeq: nextSeq(u.presentedItemId), value: u.value, ...pilihan(u.presentedItemId) });
      }
      const f = await flush();
      if (f === "putus") return;
      // found while sending: this press stops at the notice
      if (belumDibaca()) { setAsking(false); return; }
      if (f === "offline") { setNotice("sync.belum_terkirim"); return; }
      if (readEntries(sessionId).length > 0) { setNotice("sync.belum_tersimpan"); return; }
      const manifest: Record<string, number> = {};
      for (const p of paper) {
        const m = Math.max(serverSeqs.current[p.presentedItemId] ?? 0, issued.current[p.presentedItemId] ?? 0);
        if (m > 0) manifest[p.presentedItemId] = m;
      }
      let r: Awaited<ReturnType<typeof actions.finishSession>>;
      try {
        r = await actions.finishSession(sessionId, manifest);
      } catch {
        setNotice("sync.belum_terkirim");
        void periksaBerakhir();
        return;
      }
      if (!r.ok) {
        // asked before anything else, and before any certificate call
        const milik = await milikSendiri();
        if (milik === false) { putuskan("bukan_milik"); return; }
        if (milik !== true) { setNotice("sync.belum_terkirim"); void periksaBerakhir(); return; }
      }
      // defect (10 Nov): a sitting the school ended (akhiri_penugasan) is said as such, not as unsaved answers
      // A1 (A1-B1): the teacher ended this one sitting as not counted; its own notice, never the assignment's
      if (!r.ok && r.detail === "SESSION_ENDED_NOT_COUNTED") { akhiri("tidak_dihitung"); return; }
      if (!r.ok && r.code === "PR003") { setNotice("sync.diakhiri_sekolah"); setDiakhiri(true); setAsking(false); return; }
      if (!r.ok && r.code === "PR170" && r.detail === "SITTING_NOT_CONTROLLER") { setLain(true); setAsking(false); return; }
      if (r.ok || r.code === "PR002") {
        // doc 04 §7: the system issues a certificate for a certifying pass. Asked
        // at once, never awaited: the results view must not wait on issuance,
        // and the certificate page asks again on every load. BOB-50 (D-082(d)):
        // only the cycle's Uji Penguasaan asks; an Uji Cepat never does.
        if (memintaSertifikat) {
          void fetch("/api/certificates/issue", {
            method: "POST", keepalive: true, headers: { "content-type": "application/json" },
            body: JSON.stringify({ session_id: sessionId }),
          }).catch(() => undefined);
        }
        router.push(finishHref);
        return;
      }
      setNotice("sync.belum_tersimpan");
    } finally {
      setFinishing(false);
    }
  }, [accepted, actions, akhiri, draft, finishHref, finishing, flush, memintaSertifikat, milikSendiri, nextSeq, paper, periksaBerakhir, pilihan, putuskan, router, sessionId]);

  // ---------------------------------------- integrity observations (F-09)
  /*
   * doc 07's category-7 events, proportionate by construction: that the tab
   * was hidden, that the connection came back, that one question's answer was
   * changed several times in a few seconds. Never the answer, never content,
   * never a verdict — a human with CAN_REVIEW_INTEGRITY reads these, nothing
   * scores them. At most one of each kind per ten seconds from this page.
   */
  const lastSignal = useRef<Record<string, number>>({});
  const changes = useRef<Record<string, number[]>>({});
  const observe = useCallback((category: "VISIBILITY_CHANGE" | "RECONNECT" | "RAPID_OPTION_CHANGE",
                               observation: Record<string, number | string>) => {
    const now = Date.now();
    if (putusRef.current || now - (lastSignal.current[category] ?? 0) < 10_000) return;
    lastSignal.current[category] = now;
    void actions.noteIntegrity(sessionId, category, observation).catch(() => undefined);
  }, [actions, sessionId]);

  useEffect(() => {
    let wentOffline = false;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") observe("VISIBILITY_CHANGE", { state: "hidden" });
    };
    const onOffline = () => { wentOffline = true; };
    const onOnline = () => {
      if (wentOffline) { wentOffline = false; observe("RECONNECT", {}); }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, [observe]);

  // -------------------------------------------------- the server's own clock
  /*
   * HELP IS ASKED FOR WHEN IT COULD BE DUE (owner ruling, 2 Oct). The server decides whether help is due
   * (assistance_state: the window against the time since the first view, and never once answered). The player asks
   * at the point the server's own figures say help could become due (bantuan-terjadwal.ts), never on a timer of its
   * own, and not at all where the assessment offers no help. It asks again only when the server's answer could have
   * changed: after the learner opens a level, or when an answer is taken while help is on screen. «Tutup» closes the
   * offer on this question for this page: nothing reopens it (dismiss_assistance records the close and changes no
   * eligibility). The offline notice no longer rides on this: a refusal is not the network (option A, below).
   */
  const jendelaBantuan = props.assistanceWindow;
  const ditutup = useRef<Set<string>>(new Set());
  const tanyaBantuan = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!current || putus) return;
    let alive = true;
    let timer: number | undefined;
    const itemId = current.presentedItemId;
    const jadwalkan = (ms: number | null) => {
      if (timer !== undefined) window.clearTimeout(timer);
      // item 17: an answer this page holds (acknowledged, or held for sending) cannot become due: no check is sent
      timer = ms === null ? undefined : window.setTimeout(() => {
        if (dijawabDiHalaman(diterima.current, readEntries(sessionId), itemId)) return;
        void tanya();
      }, ms);
    };
    const tanya = async () => {
      if (!alive || ditutup.current.has(itemId)) return;
      let r: Awaited<ReturnType<typeof actions.assistance>>;
      try {
        r = await actions.assistance(itemId);
      } catch {
        // the request never arrived: offline mode, and the probe below looks for the network
        if (alive) setOnline(false);
        void periksaBerakhir();
        return;
      }
      if (!alive || ditutup.current.has(itemId)) return;
      // a refusal (the session closed under the page, say) is not the network: the notice stays as it was
      if (!r.ok) { setAssist(null); return; }
      setAssist({ itemId, state: r.state });
      jadwalkan(jedaBantuan(r.state));
    };
    tanyaBantuan.current = () => { void tanya(); };
    // the first view, on the server's clock; the action says how long the question has been on screen
    const terjawab = diterima.current[itemId] !== undefined;
    void actions.noteView(itemId).then(
      (v) => { if (alive) jadwalkan(jedaAwal(jendelaBantuan, v.ok ? v.dwellSeconds : null, terjawab)); },
      () => { if (alive) jadwalkan(jedaAwal(jendelaBantuan, null, terjawab)); },
    );
    return () => {
      alive = false;
      tanyaBantuan.current = null;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [actions, current, jendelaBantuan, periksaBerakhir, putus, sessionId]);

  // an answer the server holds ends the hesitation: while help is on screen, ask once so the offer follows the server
  const terimaKini = current ? accepted[current.presentedItemId] : undefined;
  const bantuanTampil = Boolean(current && assist?.itemId === current.presentedItemId && assist.state.due);
  useEffect(() => {
    if (bantuanTampil && terimaKini !== undefined) tanyaBantuan.current?.();
  }, [bantuanTampil, terimaKini]);

  // OFFLINE ONLY (owner ruling, option A): while the page believes the learner is offline (a browser `offline`
  // event, or a request that never arrived), a light probe asks whether the network is back; on the first yes the
  // notice clears and the probe stops. Nothing runs while online. The probe is a static file the proxy does not
  // see: no session check, no database, no decision but the notice.
  useEffect(() => {
    if (putus) return;
    if (online) return;
    // item 17: the first success takes the same recovery as the browser's `online`, sending the held answers
    return periksaSaatLuring(
      () => fetch(`${ALAMAT_PERIKSA}?periksa=${Date.now()}`, { method: "HEAD", cache: "no-store" }).then((r) => r.ok),
      () => pulihkanRef.current(),
      5000,
    );
  }, [online, putus]);

  // counting up, never down (§4). The server owns the deadline; this is display.
  useEffect(() => {
    if (!formal || paused) return;
    const base = props.startedAt ? Date.parse(props.startedAt) : Date.now();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - base) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [formal, paused, props.startedAt]);

  // AR-C row 4 (ARC-KATA §9): with a deadline the clock says the time left (rounded down) in place of the elapsed time,
  // and at five minutes one quiet notice; the server still owns the deadline, this is display
  useEffect(() => {
    if (diakhiri || lain || !jamSesi?.tenggat || jamSesi.ditahan) return;
    const tick = () => {
      setSisaJadwal(kalimatSisaJadwal(jamSesi.tenggat, Date.now() + selisih.current, props.locale, props.tahapBelajar));
      if (perluSisaLima(jamSesi, Date.now() + selisih.current, limaSudah.current)) { limaSudah.current = true; setSisaLima(true); }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [diakhiri, lain, jamSesi, props.locale, props.tahapBelajar]);

  // Sharon C-R3-G3: the first server now is the route's request time (a mount effect: the device clock is read here, not in render)
  useEffect(() => {
    if (typeof props.kiniServer === "number") { const t = Date.now(); selisih.current = selisihJam(props.kiniServer, t, t); }
  }, [props.kiniServer]);
  // Sharon C-R3-G1, G3: the past-deadline lock, on the same second as the clock; the server's tenggat, the server's time
  useEffect(() => {
    if (diakhiri || lain || !jamSesi?.tenggat || jamSesi.ditahan) return;
    const tick = () => setKunci((lama) => kunciLewat(lama, jamSesi, Date.now() + selisih.current));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [diakhiri, lain, jamSesi]);

  const answerOf = (entry: PaperEntry): Answer | undefined =>
    draft[entry.presentedItemId] ?? accepted[entry.presentedItemId];

  const choose = useCallback((posisi: number) => {
    if (!current) return;
    const multi = current.item.item_type === "MCQ_MULTI";
    const existing = layarRef.current[current.presentedItemId]?.nilai ?? accepted[current.presentedItemId];
    let next: Answer;
    if (multi) {
      const set = new Set(Array.isArray((existing as { posisi: number[] } | undefined)?.posisi)
        ? (existing as { posisi: number[] }).posisi : []);
      if (set.has(posisi)) set.delete(posisi); else set.add(posisi);
      next = { posisi: [...set].sort((a, b) => a - b) };
    } else {
      next = { posisi };
    }
    ubahLayar((l) => ({ ...l, [current.presentedItemId]: { nilai: next, dilihat: idDihitung.current[current.presentedItemId] ?? null } }));
    const now = Date.now();
    const recent = [...(changes.current[current.presentedItemId] ?? []), now].filter((x) => now - x < 5_000);
    changes.current[current.presentedItemId] = recent;
    if (recent.length >= 3) observe("RAPID_OPTION_CHANGE", { soal: index + 1, kali: recent.length });
    // §4: no auto-advance and no auto-commit in the formal test — the learner
    // confirms. The diagnostic screen commits when they move on.
    if (!formal) void send(current, next);
  }, [current, accepted, formal, send, observe, index, ubahLayar]);

  const go = useCallback((to: number) => {
    if (to < 0 || to >= paper.length) return;
    setIndex(to);
    setNavOpen(false);
    setAsking(false);
  }, [paper.length]);

  // ------------------------------------------------------------- keyboard nav
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!current || diakhiri) return;
      if (putus) return;
      if (ditahan) return;
      if (lewat) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      // Daisy (bcecb425, A1; WCAG 2.1.1): Enter belongs to the control that has focus (an answer, «Selesaikan», a
      // link). It is «next question» only when no control holds focus. The letters and the arrows stay as they were
      if (e.key === "Enter" && target?.closest("button, a, summary, [role=button], input, textarea, select, [contenteditable]")) return;
      const letter = e.key.toUpperCase();
      if (letter >= "A" && letter <= "E") {
        const pos = letter.charCodeAt(0) - 64;
        if (pos <= current.item.opsi.length) { e.preventDefault(); choose(pos); }
        return;
      }
      if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); go(index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, current, diakhiri, ditahan, go, index, lewat, putus]);

  // once, when the time runs out with answers still held (§1)
  useEffect(() => {
    if (lewat && readEntries(sessionId).length > 0) void periksaBerakhir();
  }, [lewat, periksaBerakhir, sessionId]);

  if (!current) return null;
  // no question, no name; nothing of this sitting is left on screen
  if (putus) {
    const tertahan = readEntries(sessionId);
    return (
      <PanelSesiBerakhir
        sebab={putus} kata={kata} locale={props.locale}
        tertahan={new Set(tertahan.map((e) => e.presentedItemId)).size}
        takDisimpan={belumDisimpan(paper.map((p) => p.presentedItemId), draft, accepted, tertahan).length}
        sudahSelesai={diakhiri || closed}
        // a Uji Penguasaan is continued only with permission; not said once it is over or its time is up
        izin={memintaSertifikat && !diakhiri && !closed && !lewat}
      />
    );
  }
  // A3 (Daisy §1, §4 (c), §5): the old session's neutral panel, in place of the question area. Not an error colour and
  // not an alert: nothing went wrong for the learner. The answers still held here are counted; none is sent again
  if (lain) {
    return (
      <>
      {props.children}
      <section className="pin-pending" role="status" data-pemain="" data-dilanjutkan-lain="">
        <h2>{kata("pengerjaan.pulih.lain_judul")}</h2>
        <p>{kata("pengerjaan.galat.sitting_not_controller")}</p>
        {pending > 0 ? <p data-belum-tersimpan={pending}>{isi(kata("pengerjaan.pulih.belum_tersimpan"), { n: format.number(pending, props.locale) })}</p> : null}
        <div className="pin-actions"><Link className="pin-btn" href="/belajar" data-lain-kembali="">{kata("tolak.kembali")}</Link></div>
      </section>
      </>
    );
  }
  const chosen = answerOf(current);
  const selected = (posisi: number) =>
    Array.isArray((chosen as { posisi: number[] } | undefined)?.posisi)
      ? (chosen as { posisi: number[] }).posisi.includes(posisi)
      : (chosen as { posisi: number } | undefined)?.posisi === posisi;
  const committed = sameAnswer(accepted[current.presentedItemId], chosen ?? { posisi: -1 });
  // L-165: the disabled-answer hint follows the item type («Pilih semua …» is never told «Pilih satu»)
  const banyak = current.item.item_type === "MCQ_MULTI";
  const jumlahDijawab = paper.filter((p) => accepted[p.presentedItemId]).length;

  const itemId = current.presentedItemId;
  const state = assist?.itemId === itemId ? assist.state : null;
  const opened = levels.itemId === itemId ? levels.opened : [];

  const openLevel = async (level: number) => {
    let r: Awaited<ReturnType<typeof actions.openAssistance>>;
    try { r = await actions.openAssistance(itemId, level); } catch { setOnline(false); void periksaBerakhir(); return; }
    if (r.ok) {
      setLevels((l) => (l.itemId === itemId
        ? { itemId, opened: [...l.opened, r.level] }
        : { itemId, opened: [r.level] }));
      // the server's next level follows the one just opened: ask once
      tanyaBantuan.current?.();
    }
  };

  const urutanSoal = (daftar: string[]) => paper.flatMap((p, i) => (daftar.includes(p.presentedItemId) ? [i] : []));
  const nomor = (daftar: number[]) => daftar.map((i) => format.number(i + 1, props.locale)).join(", ");
  const soalDiganti = urutanSoal(diganti);
  const soalTerlambat = urutanSoal(terlambat);
  const soalTolakKotak = urutanSoal(tolakKotak);
  const soalTidakDipakai = urutanSoal(tidakDipakai.filter((x) => !tolakKotak.includes(x) && !tolakDibaca.includes(x)));
  const soalKotak = urutanSoal([...diganti, ...tolakKotak]);
  const jumlahDitolak = urutanSoal(ditolak).length;

  return (
    <>
    {props.children}
    <div className="pin-player" data-pemain="">
      {soalKotak.length > 0 ? (
        <div className="pin-pending" role="status" tabIndex={-1} ref={pemberitahuanGanti} data-diganti="">
          {soalDiganti.length > 0 ? <p>{isi(kata("pengerjaan.berakhir.lebih_baru"), { nomor: nomor(soalDiganti) })}</p> : null}
          {soalTolakKotak.length > 0 ? <p data-tidak-dipakai="">{isi(kata("pengerjaan.berakhir.tidak_dipakai"), { nomor: nomor(soalTolakKotak) })}</p> : null}
          {!diakhiri && !ditahan && !lewat ? <p>{kata("pengerjaan.berakhir.pilih_lagi")}</p> : null}
          <div className="pin-actions">
            <button disabled={diakhiri || ditahan || lewat} type="button" className="pin-btn" onClick={() => go(soalKotak[0])}>
              {isi(kata("pengerjaan.berakhir.buka_soal"), { n: format.number(soalKotak[0] + 1, props.locale) })}
            </button>
            <button disabled={diakhiri || ditahan || lewat} type="button" className="pin-btn" onClick={() => { tulisNilai(kunciDiganti(sessionId), null); tulisNilai(kunciTidakDipakai(sessionId), null); setDiganti([]); setTolakDibaca((t) => [...t, ...tolakKotak]); setTolakKotak([]); }}>
              {kata("tur.tip.mengerti")}
            </button>
          </div>
        </div>
      ) : null}
      {soalTerlambat.length > 0 ? <p className="pin-pending" role="status" data-tidak-dinilai="">{isi(kata("pengerjaan.berakhir.tidak_dinilai"), { nomor: nomor(soalTerlambat) })}</p> : null}
      {soalTidakDipakai.length > 0 ? <p className="pin-pending" role="status" data-tidak-dipakai="">{isi(kata("pengerjaan.berakhir.tidak_dipakai"), { nomor: nomor(soalTidakDipakai) })}</p> : null}
      {jumlahDitolak > 0 ? <p className="pin-pending" role="status" data-terlambat="">{isi(kata("pengerjaan.berakhir.terlambat"), { n: format.number(jumlahDitolak, props.locale) })}</p> : null}
      {/* ---------------------------------------------------------- chrome */}
      <div className="pin-soalbar">
        {/* Daisy (a533ba7a): a held sitting shows its held state, never a running count */}
        {formal && jamSesi?.ditahan ? (
          <span className="pin-time" aria-live="off" data-sisa-ditahan="">
            {kata("siklus.kartu.ditahan")} <Link className="pin-tautan" href="/belajar" data-ditahan-kembali="">{kata("tolak.kembali")}</Link>
          </span>
        ) : lewat && !diakhiri ? (
          // Daisy c9c4d17f: while answers made before the deadline are still sending, that alone (no link); then the
          // time-up line with «Kembali ke Belajar» (Daisy R3-D), as a held sitting does
          pending > 0 ? (
            <span className="pin-time" role="status" data-tenggat-lewat="kirim">{kata("pengerjaan.waktu_habis_kirim")}</span>
          ) : (
          <span className="pin-time" role="status" data-tenggat-lewat="">
            {kata("pengerjaan.waktu_habis")} <Link className="pin-tautan" href="/belajar" data-tenggat-lewat-kembali="">{kata("tolak.kembali")}</Link>
          </span>
          )
        ) : formal && sisaJadwal ? (
          // Daisy R4-A: the five-minute notice directly under the time left, on its own quiet line
          <span className="pin-jam">
            <span className="pin-time" aria-live="off" data-sisa-jadwal="">{sisaJadwal}</span>
            {sisaLima && !diakhiri ? <p className="pin-meta" role="status" data-sisa-lima="">{kata("pengerjaan.sisa_lima")}</p> : null}
          </span>
        ) : formal ? (
          <span className="pin-time" aria-live="off">
            {kata("posttest.elapsed")} {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
            {String(elapsed % 60).padStart(2, "0")}
          </span>
        ) : (
          // §1: dots, never a percent bar and never a countdown-feeling timer
          <span className="pin-dots">
            {/* H1 · L-87: the dots are a picture, hidden from the reader; the position is said once, in words */}
            <span className="pin-sr">{isi(kata("pretest.posisi"), { i: index + 1, n: paper.length })}</span>
            {paper.map((p, i) => (
              <span
                key={p.presentedItemId}
                aria-hidden="true"
                className={`pin-ldot${i === index ? " pin-at" : accepted[p.presentedItemId] ? " pin-done" : ""}`}
              />
            ))}
          </span>
        )}
        {/* Daisy R3-E (c1d2907e): the offline note has its own full-width row under the status line, never beside the buttons */}
        {!online ? <p className="pin-luring pin-baris-penuh" role="status" data-luring="">{kata("sync.offline")}</p> : null}
        <span className="pin-sbchrome">
          {online && pending > 0 && <span className="pin-meta">{kata("sync.pending")}</span>}
          {formal && allowsPause && (
            <button disabled={diakhiri || ditahan || lewat}
              type="button"
              onClick={async () => {
                // the server decides; the screen follows what it said
                try {
                  if (paused) { if ((await actions.resumeSession(sessionId)).ok) setPaused(false); else void periksaKeadaan(); }
                  else if ((await actions.pauseSession(sessionId)).ok) setPaused(true); else void periksaKeadaan();
                } catch {
                  setOnline(false);
                  void periksaBerakhir();
                }
              }}
              className="pin-btn"
            >
              {paused ? kata("posttest.resume") : kata("posttest.pause")}
            </button>
          )}
          {formal && (
            <button disabled={diakhiri || ditahan || lewat} type="button" onClick={() => setNavOpen((o) => !o)}
              className="pin-btn">
              {kata("posttest.navigator")}
            </button>
          )}
        </span>
      </div>

      {formal && navOpen && (
        <ol className="pin-daftar">
          {paper.map((p, i) => (
            <li key={p.presentedItemId}>
              <button disabled={diakhiri || ditahan || lewat} type="button" onClick={() => go(i)}
                className={`pin-num-btn${accepted[p.presentedItemId] ? " pin-ans" : ""}${flagged[p.presentedItemId] ? " pin-flag" : ""}${i === index ? " pin-at" : ""}`}
                aria-label={`${i + 1} — ${accepted[p.presentedItemId] ? kata("posttest.answered") : kata("posttest.unanswered")}`}>
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
      )}

      {paused ? (
        <p className="pin-pending">
          {kata("posttest.resume")}
        </p>
      ) : (
        <>
          {/* ------------------------------------------------------- the item */}
          <article className="pin-soal">
            <h2 className="pin-stem"><TeksBaris teks={current.item.stem} /></h2>
            {current.item.stimulus && (
              <p className="pin-stimulus"><TeksBaris teks={current.item.stimulus} /></p>
            )}

            <ul className="pin-opsi">
              {current.item.opsi.map((o) => (
                <li key={o.posisi}>
                  <button disabled={diakhiri || ditahan || lewat}
                    type="button"
                    onClick={() => choose(o.posisi)}
                    aria-pressed={selected(o.posisi)}
                    /* The selected state is drawn from `aria-pressed` above
                       rather than from a second class: one source of truth, so
                       the thing a screen reader announces and the thing an eye
                       sees cannot disagree. */
                    className="pin-op"
                  >
                    <span className="pin-k">{String.fromCharCode(64 + o.posisi)}</span>
                    <span><TeksBaris teks={o.teks} /></span>
                  </button>
                </li>
              ))}
            </ul>

            {formal && (
              <div className="pin-actions">
                <button
                  type="button"
                  disabled={diakhiri || ditahan || lewat || !chosen || committed}
                  aria-describedby={!chosen && !committed ? "jawab-alasan" : undefined}
                  onClick={() => chosen && void send(current, chosen)}
                  className="pin-btn pin-primary"
                >
                  {committed ? kata("posttest.confirmed") : kata("posttest.confirm")}
                </button>
                <button disabled={diakhiri || ditahan || lewat}
                  type="button"
                  onClick={() => setFlagged((f) => ({ ...f, [current.presentedItemId]: !f[current.presentedItemId] }))}
                  className="pin-btn"
                >
                  {flagged[current.presentedItemId] ? kata("posttest.flagged") : kata("posttest.flag")}
                </button>
              </div>
            )}
            {/* E3 #4: the answer button, disabled before a choice, says why; a locked player asks for nothing (Daisy R4-F) */}
            {formal && !chosen && !committed && !diakhiri && !ditahan && !lewat ? (banyak ? <AlasanNonaktif id="jawab-alasan">{kata("pengerjaan.pilih_dulu_banyak")}</AlasanNonaktif> : <AlasanNonaktif id="jawab-alasan">{kata("alasan.nonaktif.jawab")}</AlasanNonaktif>) : null}
            {/* W3.10 (J4Murid): after a saved answer, how many are answered, in words («Sudah dijawab: 7 dari 10.») */}
            {formal && (
              <p className="pin-meta" role="status" data-dijawab="">
                {jumlahDijawab > 0
                  ? `${kata("posttest.answered")}: ${format.number(jumlahDijawab, props.locale)} ${kata("siklus.dari")} ${format.number(paper.length, props.locale)}.`
                  : ""}
              </p>
            )}
          </article>

          {/* ------------------------------------------------ assistance pill */}
          {state?.due && (
            <section className="pin-bantuan-soal" data-bantuan-soal="">
              {/* Daisy (1fad2861, small): before a level is opened the offer is its button alone, never said twice */}
              {opened.length > 0 ? <p className="pin-lvl">{kata(stageKey(stage))}</p> : null}
              {opened.map((l) => (
                <p key={l.level}>
                  <span className="pin-lvl">{kata(`assist.level.${l.kode}` as HleEvent)}</span>
                  <span><TeksBaris teks={l.isi} /></span>
                </p>
              ))}
              <div className="pin-actions">
                {state.nextLevel !== null && (
                  <button disabled={diakhiri || ditahan || lewat} type="button" onClick={() => void openLevel(state.nextLevel as number)}
                    className="pin-btn">
                    {opened.length === 0 ? kata(stageKey(stage)) : kata("assist.more")}
                  </button>
                )}
                <button disabled={diakhiri || ditahan || lewat} type="button"
                  onClick={() => { ditutup.current.add(itemId); void actions.dismissAssistance(itemId); setAssist(null); }}
                  className="pin-btn pin-quiet">
                  {kata("assist.close")}
                </button>
              </div>
            </section>
          )}
        </>
      )}

      {/* ------------------------------------------------------ move / finish */}
      {/* A1: time the teacher added is said without taking focus; the sitting goes on */}
      {tambahan && !diakhiri ? <p className="pin-meta" role="status" data-waktu-ditambah={tambahan}>{isi(kata("sync.waktu_ditambah"), { n: format.number(tambahan, props.locale) })}</p> : null}
      {(notice || closed) && (
        <p className="pin-pending" role="status" ref={pemberitahuan} tabIndex={diakhiri ? -1 : undefined} data-diakhiri={diakhiri ? "" : undefined} data-akhir={akhir ?? undefined}>
          {kata(closed && !akhir ? "sync.sesi_ditutup" : (notice as HleEvent))}
          {/* Daisy (435a2856, §2.2): a sitting closed under the page can no longer be sent; the notice offers the way back */}
          {(!closed || akhir === "sekolah") && notice === "sync.diakhiri_sekolah" ? <> <Link className="pin-tautan" href="/belajar" data-diakhiri-kembali="">{kata("tolak.kembali")}</Link></> : null}
          {/* A1 (A1-B1): a scored ending (the teacher's, or the deadline's) leads to the result; a not-counted one back to Belajar */}
          {akhir === "dinilai" || akhir === "waktu_habis" ? <> <Link className="pin-tautan" href={finishHref} data-akhir-hasil="">{kata("sync.lihat_hasil")}</Link></> : null}
          {akhir === "tidak_dihitung" ? <> <Link className="pin-tautan" href="/belajar" data-akhir-kembali="">{kata("tolak.kembali")}</Link></> : null}
        </p>
      )}
      {formal && asking && (
        <div className="pin-pending" role="group" aria-labelledby="kumpulkan-tanya">
          <p id="kumpulkan-tanya">{kata("posttest.submit_confirm")}</p>
          <div className="pin-actions">
            <button type="button" onClick={() => void finish()} disabled={diakhiri || ditahan || lewat || finishing}
              className="pin-btn pin-primary">
              {kata("posttest.submit")}
            </button>
            {/* the button that asked is gone: focus lands on the safe answer, so the question is read out */}
            <button disabled={diakhiri || ditahan || lewat} type="button" onClick={() => { balikKumpulkan.current = true; setAsking(false); }} className="pin-btn" autoFocus>
              {kata("komitmen.kembali")}
            </button>
          </div>
        </div>
      )}
      <nav className="pin-actions pin-between">
        <button type="button" onClick={() => go(index - 1)} disabled={diakhiri || ditahan || lewat || index === 0}
          className="pin-btn">
          {kata(formal ? "pretest.back" : "pretest.back")}
        </button>
        {index < paper.length - 1 ? (
          <button disabled={diakhiri || ditahan || lewat} type="button" onClick={() => go(index + 1)}
            className="pin-btn pin-primary">
            {kata("pretest.next")}
          </button>
        ) : formal ? (
          !asking && (
            <button disabled={diakhiri || ditahan || lewat} ref={kumpulkan} type="button"
              // an unread notice about an answer that was not sent, or not used, stops this press and takes the focus
              onClickCapture={(e) => { if (soalKotak.length > 0) { e.stopPropagation(); pemberitahuanGanti.current?.focus(); } }}
              onClick={() => { setNotice(null); setAsking(true); }}
              className="pin-btn pin-primary">
              {kata("posttest.submit")}
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => void finish()}
            disabled={diakhiri || ditahan || lewat || finishing}
            className="pin-btn pin-primary"
          >
            {kata("pretest.finish")}
          </button>
        )}
      </nav>
    </div>
    </>
  );
}
