# Recovery

What must be kept, how to back it up, and how to get the museum back. Nothing here ever restores
over the live schema: a restore always goes into a **new** schema first and is checked there.

## What holds what

| Store                          | Holds                                                                                                                                                | Recreated from                           |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Git repository                 | Code, the 3D building and its textures (`public/museum/`), sources (`assets-source/`), documentation                                                 | the remote / checkpoints                 |
| Supabase schema `billy`        | Published releases (append-only), drafts, curator placements, media records, audit trail, the owner account (password hash, encrypted authenticator) | **backups only** (below)                 |
| ImageKit folder `/billy/media` | Private originals of uploaded images (today: the Maker portrait)                                                                                     | the owner's own copies (`owner-assets/`) |
| Host settings (Netlify)        | Secrets and addresses                                                                                                                                | the owner's password manager             |

Supabase **Free has no automated backups and no point-in-time recovery** (daily backups start with
Pro). Back up yourself.

## Backups

```sh
npm run db:backup -- ../_billy_backups/billy-2026-12-03.json.gz
```

A logical backup of the schema `billy`, serialized by PostgreSQL (exact for every type), gzip,
with a digest per table. Read-only: it never changes the database. The command refuses a path
inside the repository. Alternatively `supabase db dump` (Supabase CLI) dumps the whole project.

### Exactly what a backup holds

| Data                                                                                                                         | In the backup | Notes                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------- |
| Published releases, publication pointers, placements (`content_release`, `publication`, `release_relation`, `release_media`) | yes           | the whole public museum                                                                                          |
| Drafts and draft placements (`content_draft`, `draft_relation`), items and slugs                                             | yes           | unpublished work included                                                                                        |
| Media records (`media_asset`, `media_usage`)                                                                                 | yes           | **records only**: ImageKit file id and path, rights, approval, private notes — **not the image files**           |
| Audit trail, operation receipts                                                                                              | yes           |                                                                                                                  |
| Owner account: `auth_user`, `administrator`                                                                                  | yes           |                                                                                                                  |
| Password: `auth_account.password`                                                                                            | yes           | a password hash; the password itself is never stored                                                             |
| Authenticator: `auth_two_factor.secret` and `backup_codes`                                                                   | yes           | stored **encrypted with `BETTER_AUTH_SECRET`** (Better Auth); readable after a restore only with the same secret |
| Sessions (`auth_session`, `session_guard`), verification tokens, rate-limit counters                                         | **no**        | short-lived; after a restore nobody is signed in                                                                 |
| Environment values (`BETTER_AUTH_SECRET`, database and ImageKit keys)                                                        | **no**        | keep them in a password manager                                                                                  |
| Image files (ImageKit originals)                                                                                             | **no**        | see Media below                                                                                                  |

Consequences:

- **Signing in after a restore** needs the same password and, for the authenticator, the same
  `BETTER_AUTH_SECRET`. With a different secret the stored authenticator and recovery codes cannot
  be decrypted: run `npm run owner:recover` (new password, authenticator removed, all sessions
  ended, audited), then enrol the authenticator again in Account & Security.
- **Recovery codes** in a backup are the codes valid at backup time; codes used later are still
  shown as unused after a restore. Generate new recovery codes after any restore.
- A backup is as sensitive as the database (password hash, encrypted authenticator, private
  notes). Keep it outside the repository, encrypted, not in shared cloud folders.

When: before every migration or content import, after significant publishing, and monthly.

## Rehearsal (do it after every backup)

```sh
npm run db:restore-rehearsal -- ../_billy_backups/billy-2026-12-03.json.gz
npm run db:restore-rehearsal            # takes a fresh backup to a temporary file first
```

Restores into a disposable schema `billy_it_<random>`, compares row counts and digests with the
backup, reads the published museum in both languages from the restored copy, and drops it.
Phase 06 rehearsal (2026-12-03): 16 tables, 103 rows, 16/16 identical, both languages readable,
disposable schema dropped. Release check (2026-12-04): the same 16 tables and 103 rows, 16/16
identical, portrait and Maker readable in both languages. The schema has 21 tables; a backup holds
16 of them, because the five short-lived ones (sessions, session guards, verification tokens and
both rate-limit tables) are left out by design.

## Restoring for real (owner decision)

1. Stop changes: do not publish while restoring.
2. Run the rehearsal on the backup you intend to use.
3. Restore into a new schema (`rehearseRestore(url, backup, { keep: true })` in `lib/db/backup.ts`
   keeps the disposable schema), inspect it, then point the application at it only through a
   reviewed, explicit step (a schema rename during a maintenance window, or `BILLY_DB_SCHEMA`).
   Destructive steps on `billy` need the owner's explicit authorization (D44).
4. Sign in again (sessions are not in backups). If `BETTER_AUTH_SECRET` was lost, the authenticator
   is unreadable: `npm run owner:recover`.

## Media

- The originals are private ImageKit files under `/billy/media` (one subfolder per asset). They are
  **not** in database backups and this project has no automated ImageKit export: keep your own copy
  of every image you upload (the portrait's source is
  `docs/design/museum-masterplan/owner-assets/the-maker-portrait.webp`). A restored database refers
  to ImageKit files by id and path; if those files no longer exist, the images show as unavailable
  until they are uploaded again and the items republished.
- `npm run media:check` lists the folder's state; `npm run media:reconcile` finishes interrupted
  deletions and removes orphaned uploads of this application only.
- If ImageKit is lost: upload the originals again through the Media Library and re-approve them;
  publication records refer to assets by id, so republish the affected items.

## The site itself

- Netlify keeps every deploy; "Publish deploy" on an earlier one rolls back instantly (no credits).
- The verified release archive (`../_billy_museum_checkpoints/RELEASE_ARCHIVE_20261204/`, SHA-256
  manifest) holds the accepted source, the large design sources and the development history. It
  is on the same drive as the repository: **copy it to an off-device location** (external disk or
  private cloud storage) — it is not disaster protection until then.
