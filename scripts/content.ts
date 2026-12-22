/**
 * Content operations:
 *
 *   npm run content:import          import the verified repository content (idempotent; never overwrites)
 *   npm run content:import-portrait -- <file.webp>  import and publish the owner's portrait
 *   npm run media:reconcile         finish interrupted deletions; remove orphaned uploads of this app only
 *   npm run content:propose-brand   show the Phase 06 brand copy as changes to the museum profile;
 *                                   with -- --apply, save it as the profile's draft for the owner to
 *                                   review and publish (refused if the draft has unpublished changes;
 *                                   never publishes)
 *
 * After an import, open the admin dashboard and use "Refresh public pages" if the site is running.
 */
import path from "node:path";
import {
  closeDatabase,
  closeMaintenanceDatabase,
  describeDatabaseError,
  maintenanceDatabase,
} from "../lib/db/client";
import { BrandProposalRefused, proposeBrand } from "../lib/cms/brand";
import {
  importPortrait,
  importRepositoryContent,
  importStudioContent,
} from "../lib/cms/import";
import {
  StudioProposalRefused,
  proposeStudioCopy,
} from "../lib/cms/studio-proposal";
import { imagekit } from "../lib/media/imagekit";
import { reconcileMedia } from "../lib/media/service";

async function main() {
  const command = process.argv[2];
  const portraitFile = process.argv[3];
  const validCommands = new Set([
    "import",
    "import-studio",
    "import-portrait",
    "propose-brand",
    "propose-studio",
    "reconcile",
  ]);
  if (!command || !validCommands.has(command)) {
    console.log(
      "Usage: content.ts import | import-studio [--draft-only] | import-portrait <file.webp> | reconcile | propose-brand [--apply] | propose-studio [--apply]",
    );
    process.exitCode = 2;
    return;
  }
  if (command === "import-portrait" && !portraitFile) {
    console.error("Usage: npm run content:import-portrait -- <file.webp>");
    process.exitCode = 2;
    return;
  }
  const db = maintenanceDatabase({
    requireDirectOrSession: `content:${command}`,
  });
  const system = { kind: "system" as const };
  if (command === "import") {
    console.log(await importRepositoryContent(db, system));
    return;
  }
  if (command === "import-studio") {
    const draftOnly = process.argv.includes("--draft-only");
    console.log(await importStudioContent(db, system, { publish: !draftOnly }));
    return;
  }
  if (command === "import-portrait") {
    const result = await importPortrait(db, imagekit, system, {
      file: path.resolve(portraitFile),
      source:
        "Owner-supplied and owner-authorised for The Maker (Phase 05 brief, 2026-12-03)",
    });
    console.log(
      result.skipped
        ? "The Maker already has a portrait; nothing changed."
        : { imported: result },
    );
    return;
  }
  if (command === "propose-brand") {
    const apply = process.argv.includes("--apply");
    try {
      const result = await proposeBrand(db, system, { apply });
      console.log(JSON.stringify(result, null, 2));
      console.log(
        result.applied
          ? "Saved as the profile's draft. Review it at /admin/preview/en and /admin/preview/vi, then publish or revert it in Museum Content."
          : result.unchanged
            ? "The published profile already carries the brand copy; nothing to do."
            : "Dry run: nothing changed. Run again with -- --apply to save this as the profile's draft (it is never published by this command).",
      );
    } catch (e) {
      if (!(e instanceof BrandProposalRefused)) throw e;
      console.log("Refused:", e.message);
      process.exitCode = 3;
    }
    return;
  }
  if (command === "propose-studio") {
    const apply = process.argv.includes("--apply");
    try {
      const result = await proposeStudioCopy(db, system, { apply });
      console.log(JSON.stringify(result, null, 2));
      console.log(
        result.applied
          ? "Saved as the Private Studio draft. Review it at /admin/studio and /admin/preview/{en,vi}/work-with-me, then publish or discard it in Private Studio."
          : result.unchanged
            ? "The Private Studio already carries the v1.2.0 proposed copy; nothing to do."
            : "Dry run: nothing changed. Run again with -- --apply to save this as the Private Studio draft (never publishes automatically).",
      );
    } catch (e) {
      if (!(e instanceof StudioProposalRefused)) throw e;
      console.log("Refused:", e.message);
      process.exitCode = 3;
    }
    return;
  }
  if (command === "reconcile") {
    console.log(await reconcileMedia(db, imagekit, system));
    return;
  }
  console.log(
    "Usage: content.ts import | import-studio [--draft-only] | import-portrait <file.webp> | reconcile | propose-brand [--apply] | propose-studio [--apply]",
  );
  process.exitCode = 2;
}

main()
  .catch((e) => {
    console.error(
      "Failed:",
      e instanceof Error && e.name !== "PostgresError"
        ? e.message
        : describeDatabaseError(e),
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMaintenanceDatabase();
    await closeDatabase();
  });
