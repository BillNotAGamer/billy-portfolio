/**
 * npm run media:check — provider connectivity check (no product data): uploads one generated 64×48 PNG as a private
 * file into a uniquely named test folder, verifies that signed transformed delivery works and that
 * unsigned delivery is refused, then deletes exactly that file. Prints no keys, no signed URLs.
 */
import {
  imagekit,
  signedUrl,
  variantTransformation,
} from "../lib/media/imagekit";
import { inspectImage } from "../lib/media/inspect";
import { testPng } from "../lib/media/test-image";
import { serverEnv } from "../lib/env";
import { removeTestFolder } from "../lib/db/testing";

async function main() {
  const run = Math.random().toString(36).slice(2, 10);
  const folder = `/billy-it/probe-${run}`;
  const bytes = testPng();
  console.log("inspect:", inspectImage(bytes));
  const stored = await imagekit.upload(bytes, {
    fileName: "probe.png",
    folder,
    tags: ["billy-managed", "billy-it"],
  });
  console.log("upload: ok (private file in a test folder)");
  try {
    const variant = await imagekit.fetchVariant(stored.filePath, 32);
    const type = variant.headers.get("content-type");
    const body = new Uint8Array(await variant.arrayBuffer());
    console.log(
      "signed variant:",
      variant.status,
      type,
      body.length,
      "bytes",
      "RIFF/WEBP:",
      String.fromCharCode(...body.subarray(0, 4)) === "RIFF",
    );
    const endpoint = serverEnv().IMAGEKIT_URL_ENDPOINT.replace(/\/+$/, "");
    const unsigned = await fetch(
      `${endpoint}/tr:${variantTransformation(32)}${stored.filePath}`,
    );
    console.log(
      "unsigned delivery:",
      unsigned.status,
      unsigned.ok ? "SERVED (unexpected)" : "refused",
    );
    const original = await fetch(`${endpoint}${stored.filePath}`);
    console.log(
      "unsigned original:",
      original.status,
      original.ok ? "SERVED (unexpected)" : "refused",
    );
    const expired = signedUrl(stored.filePath, variantTransformation(32), -60);
    const late = await fetch(expired);
    console.log(
      "expired signature:",
      late.status,
      late.ok ? "SERVED (unexpected)" : "refused",
    );
    const listed = await imagekit.list(folder);
    console.log("listed in test folder:", listed.length, listed[0]?.tags);
  } finally {
    console.log("delete:", await imagekit.remove(stored.fileId));
    console.log("delete again:", await imagekit.remove(stored.fileId));
    console.log(
      "test folder removed:",
      (await removeTestFolder(serverEnv().IMAGEKIT_PRIVATE_KEY, folder)).folder,
    );
  }
}

main().catch((e) => {
  console.error("probe failed:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
