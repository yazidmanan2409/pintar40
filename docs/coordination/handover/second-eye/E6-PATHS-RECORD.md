# E6: the paths record (Second Eye, 11 Dec 2026, read from the live function definitions on ar79/e6 bc4eb079 over main ece3bd9f; no migration in E6)

Method: `pg_proc` on the local stack after `db reset`, matching the function bodies (update/insert/delete on `role_assignments`; writes of `person_suspensions`, `persons.anonymized_at`, `accounts`), plus the triggers on `role_assignments`, `persons`, `accounts`, `person_suspensions`. A usable administrator is `admin_dapat_dipakai`: live now (valid_from <= now < valid_until, not revoked), person not anonymised, not suspended (`person_suspensions` row with no `ended_at`), and for a school an account that can sign in.

## 1. Writers of `role_assignments`
| Writer | Writes | Class | Evidence |
|---|---|---|---|
| `revoke_role` | revoke (U) | **through `peran_terakhir_kode`** (the guard trigger asks it on every revocation, under the lock) | E6-C01 plants; B0-C01 race 1 |
| `akhiri_tugas_staf` | revoke (U) | through the guard | B0-C01 race 2; also serialised by something other than the guard's locks (see finding F-1) |
| `ubah_peran` | revoke (U) and add (I) | through the guard for the revoke; an insert cannot reduce administrators | B0-C01 race 3; same as above |
| `perpanjang_peran` | insert new + revoke old (UI) | through the guard for the revoke; the new row is the renewal | B0-S02 |
| `buka_kembali_akun` | revoke the reopened person's non-platform roles (U) | through the guard | B0-S01 family |
| `grant_role`, `import_advance`, `bootstrap_first_system_admin`, `operator_appoint_platform_admin` | insert only | cannot reduce the count of administrators | n/a |
No function deletes from `role_assignments` (the guard refuses DELETE).

## 2. Writers of person/account state that decides «usable»
| Writer | State | Class |
|---|---|---|
| `minta_akun` (close) | closes an account | **OWN guard**: refuses `ACCOUNT_LAST_SCHOOL_ADMIN` under `kunci_admin_sekolah` (the same advisory lock as the guard) and `ACCOUNT_PLATFORM_ROLE` for a platform admin. Its race and its own lock-removal plant: see F-2 |
| `tangguhkan_akun` (suspend) | inserts `person_suspensions` | **UNGUARDED** for the count (no last-administrator check); platform admins only, not self (`ACCOUNT_SELF`). See F-3 |
| `aktifkan_kembali_akun`, `buka_kembali_akun` | end a suspension / reopen | raise the count; cannot reduce it |
| `hapus_data_pribadi` (anonymise) | sets `anonymized_at` | **UNGUARDED** for the count, but only for an account already CLOSED (`ACCOUNT_NOT_CLOSED`), and closing is guarded by `minta_akun`; platform admins only |
| `confirm_my_name`, `correct_person_name`, `auth_card_email_guard` | name / email | do not touch «usable» |
| Expiry (`valid_until` passes) | no writer: the clock | **not an act**: see F-4 |

## 3. Findings (sent to Sharon; none fixed in E6)
- **F-1** With BOTH school locks taken out of `peran_terakhir_kode`, the «Akhiri tugas» and «Ubah peran» races still wait ~1.19 s for the first transaction and are refused (observed, 5 of 5 each, B0-C01's own values `PR160:ROLE_LAST_SCHOOL_ADMIN|1`, 1194 and 1182 ms), while the `revoke_role` race is lost (accepted|1, 72 ms). Observed in `pg_stat_activity` while the loser waited: `Lock / transactionid`, blocked by the first transaction (no tuple, relation or advisory lock). So something else serialises those two paths (a unique-index or row conflict inside them, not the guard's locks). NOT identified; E6 registers only what is seen (the `revoke_role` race), not these two.
- **F-2** `minta_akun`'s closure race (two administrators closing at once) is tested elsewhere; I did not find a test that REMOVES its advisory-lock call and goes red (reading only; to be confirmed by Sharon against the Z8-8 tests). If none exists: a finding for Sharon, not fixed here.
- **F-3** (code reading, NOT raced) `tangguhkan_akun` takes the target person's row lock only. Two platform admins A and B suspending each other at the same instant each pass `is_system_admin()` before the other commits, so both could end up suspended and the platform would have no usable administrator; recovery is `operator_appoint_platform_admin`. Suspending a school's only administrator is allowed by a platform admin, which matches the guard's own exemption (a school's last role is revoked only by an active platform admin).
- **F-4** Expiry: a school or the platform whose only administrator's role runs out has no usable administrator at that instant; no lock can prevent a clock. Mitigation in place: `peran_akan_berakhir` lists roles ending within N days (B0-S04) and the platform has the operator recovery; a school has the platform admin.
- **F-5** The platform-row lock plant is red for the platform race only; the school plant for `revoke_role` only; each single school lock alone still serialises: observed by hand, green 5 of 5 with only the advisory lock removed and green 5 of 5 with only the row lock removed (so neither is carrying alone with a wrong key).

## 4. Values
E6-C01 (run at 09:2xZ on the local stack, 3 m 04 s): B0-C01 green unplanted 5/5; school plant red 5/5 naming the `revoke_role` race and not the platform; platform plant red 5/5 naming the platform and not `revoke_role`; after each plant the definition equal to before and B0-C01 green 5/5; definition at the end equal to the start. B0-C01 relies on time (the loser starts 400 ms after the first, the first holds 1.5 s with `pg_sleep`, and a check that the loser took at least 0.9 s): the RED under a plant does not depend on it (the loser is answered in 65 to 72 ms with `accepted|1`, the count of the other administrator, whatever the timing); a slow start could only make the UNPLANTED run flaky, which is why it is run 5 times and read green 5/5. Point 4 (a school whose only other administrator is a platform admin's): covered by B0-S01 `s_platform` (ok|0: a platform admin revokes a school's only administrator) and `s_platform_akhiri` (ok:true|0), unchanged. The plant refuses any database but the local one (the test checks the URL host is 127.0.0.1 or localhost). B0 is imported, not copied: `selftest/b0.test.ts` is byte for byte unchanged (git diff against main is empty for it).
