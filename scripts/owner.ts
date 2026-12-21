/**
 * Owner account set-up and recovery, run privately on a machine that holds the database credentials:
 *
 *   npm run owner:setup     create the one owner account (asks for e-mail, name and password)
 *   npm run owner:status    show whether the owner exists and has an authenticator
 *   npm run owner:recover   new password, authenticator reset, every session ended
 *
 * Input is typed in the terminal; the password is never echoed, stored in a file or logged.
 */
import { createInterface } from "node:readline";
import {
  closeDatabase,
  closeMaintenanceDatabase,
  describeDatabaseError,
  maintenanceDatabase,
} from "../lib/db/client";
import {
  PASSWORD_RULE,
  ProvisionError,
  ownerStatus,
  provisionOwner,
  recoverOwner,
} from "../lib/auth/provision";
import { ConfigurationError } from "../lib/env";

function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    const out = rl as unknown as {
      _writeToOutput: (s: string) => void;
      output: NodeJS.WriteStream;
    };
    let shown = false;
    if (hidden)
      out._writeToOutput = (s: string) => {
        if (!shown) {
          out.output.write(question);
          shown = true;
        } else if (s.includes("\n") || s.includes("\r")) out.output.write("\n");
      };
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function newPassword() {
  for (;;) {
    const first = await ask(`New password (${PASSWORD_RULE}): `, true);
    const second = await ask("Repeat the password: ", true);
    if (first === second) return first;
    console.log("The passwords differ. Try again.");
  }
}

async function main() {
  const command = process.argv[2];
  if (command !== "status" && command !== "setup" && command !== "recover") {
    console.log("Usage: owner.ts setup | status | recover");
    process.exitCode = 2;
    return;
  }
  const db = maintenanceDatabase({
    requireDirectOrSession: `owner:${command}`,
  });
  if (command === "status") {
    console.log(await ownerStatus(db));
    return;
  }
  if (command === "setup") {
    const status = await ownerStatus(db);
    if (status.provisioned) {
      console.log("An owner account already exists. Nothing was changed.");
      return;
    }
    console.log(
      "Create the museum's owner account. Sign-up is disabled everywhere else.",
    );
    const email = await ask("E-mail address: ");
    const name = await ask("Display name: ");
    const password = await newPassword();
    await provisionOwner(db, { email, name, password });
    console.log(
      "Done. Sign in at /admin/login; you will be asked to set up your authenticator app first.",
    );
    return;
  }
  if (command === "recover") {
    console.log(
      "Recovery sets a new password, removes the authenticator and recovery codes, and ends every session.",
    );
    const email = await ask("Owner e-mail address: ");
    const confirm = await ask('Type "recover" to continue: ');
    if (confirm.trim() !== "recover") {
      console.log("Cancelled.");
      return;
    }
    const password = await newPassword();
    await recoverOwner(db, { email, password });
    console.log(
      "Done. Sign in with the new password and enrol your authenticator again.",
    );
    return;
  }
  console.log("Usage: owner.ts setup | status | recover");
  process.exitCode = 2;
}

main()
  .catch((e) => {
    if (e instanceof ProvisionError || e instanceof ConfigurationError)
      console.error(e.message);
    else console.error("Failed:", describeDatabaseError(e));
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMaintenanceDatabase();
    await closeDatabase();
  });
