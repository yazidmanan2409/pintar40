import type { SupabaseClient } from "@supabase/supabase-js";
import * as engine from "@/lib/assessment-engine";
import { ringkasJawaban, type BarisDihitung, type BarisJawaban, type RingkasanJawaban } from "@/lib/kumpulkan";

/**
 * The sitting's answers as PINTAR holds them, read with the learner's own client. `session_answers` refuses a sitting
 * that is not the reader's, and a finished certifying one (PR081): both are thrown to the caller. Which rows count is
 * read only after it succeeded; if that read fails, nothing is claimed as saved.
 */
export async function bacaJawaban(db: SupabaseClient, sesi: string): Promise<RingkasanJawaban> {
  return denganDihitung(db, sesi, await engine.answersSoFar(db as unknown as engine.EngineClient, sesi));
}

/** The same, over answers already read. */
export async function denganDihitung(db: SupabaseClient, sesi: string, jawaban: BarisJawaban[]): Promise<RingkasanJawaban> {
  const { data, error } = await db.from("responses").select("presented_item_id, client_seq, generasi, is_final").eq("session_id", sesi);
  return ringkasJawaban(jawaban, error ? null : (data as BarisDihitung[]));
}
