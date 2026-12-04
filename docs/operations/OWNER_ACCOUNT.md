# Owner account — setup and recovery

The museum has exactly one administrator. There is no registration page:
sign-up is disabled, and the database refuses a second administrator.
The account is created privately, in a terminal, on a machine that holds
the database credentials.

## First setup (once)

1. `npm run owner:setup`
2. Type your e-mail address, a display name and a password (at least 12
   characters). The password is not shown while you type and is never
   stored anywhere except as a hash in the database.
3. Start the site (`npm run dev`) and open `http://localhost:3000/admin`.
4. Sign in. You are taken to **Set up two-factor sign-in**:
   - confirm your password;
   - in your authenticator app (1Password, Bitwarden, Google or Microsoft
     Authenticator, …) add an account by entering the setup key shown
     (time-based, 6 digits, 30 seconds);
   - store the ten recovery codes somewhere private (they are shown once);
   - enter the current code from the app.
5. From now on every sign-in asks for the password and a code.

Check the state at any time with `npm run owner:status` (no secrets printed).

## Everyday security

- Publishing, unpublishing, approving or deleting images and deleting a
  draft project ask for a fresh authenticator code (valid five minutes).
- Sessions end after 30 minutes without activity and 12 hours after
  sign-in. **Account & Security** lists them; any can be ended.
- Changing the password ends every other session.

## Recovery

**Lost the authenticator, still have a recovery code:** on the sign-in
page choose *Use a recovery code instead*. Each code works once; every
other session ends. Then, under **Account & Security**, generate new
recovery codes and set up the authenticator on your new device.

**Lost the password or every factor:** on a machine with the database
credentials run `npm run owner:recover`. It asks for the owner's e-mail,
the word `recover` and a new password; it removes the authenticator and
recovery codes and ends every session. Sign in and enrol the
authenticator again. The recovery is recorded in the audit trail.

Rehearse both paths once before launch.
