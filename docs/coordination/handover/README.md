# Handover packs (context renewal)

**Rule (owner, 7 Dec):** preserve accumulated knowledge, not accumulated conversation. At each completed AR batch, each role restarts in a fresh session from its pack. The old session is archived only after the new one states its first task back correctly.

**Refresh, never grow (owner, 7 Dec):** after each batch, each pack is rewritten to the current task only. Completed decisions move to the permanent records (plan of record, governance, git), not into the next pack. A pack stays at about two pages or less.

**Durable truth (read these, do not rely on memory):**
- `docs/completion-4.1/ACTIVE-GOVERNANCE.md` (claude/bob-41-master-plan): authority, the §2 delegated-merge conditions, open items.
- `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` (same branch): every decision and its evidence, newest last.
- Git: branch heads and commits. Every instruction names the exact sha it applies to; check the remote head (`git ls-remote`) before acting on any instruction about a branch.

**Standing constraints (all roles):**
- No production deployment, migration or configuration change without the owner's separate authorisation.
- No bypassing repository protections, required checks or independent reviews.
- Never touch `.github/*-request.txt`. Never commit `supabase/config.toml`. No history rewrite, no force-push.
- No real-person data, keys or credentials in commits, logs or reports. Yazid enters every credential himself; never ask for one.
- No model or AI identifiers in the repository.
- Commercially sensitive material stays out of this public repository, including branches and history.
- Revision 3.4 is a proposal until the owner approves it.

**Messaging:** create_trigger with persistent_session_id and run_once_at two minutes ahead; one complete message rather than several corrections.

**Packs:** [bob](bob.md) · [second-eye](second-eye.md) · [sharon](sharon.md) · [daisy](daisy.md) · [z-ux](z-ux.md) · [pete](pete.md)
