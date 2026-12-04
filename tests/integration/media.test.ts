import { afterAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { closeDatabase } from "../../lib/db/client";
import { mediaAsset } from "../../lib/db/schema";
import { readBundle } from "../../lib/cms/bundle";
import { importRepositoryContent } from "../../lib/cms/import";
import type { WorkPayload } from "../../lib/cms/payloads";
import { publishItem, saveDraft } from "../../lib/cms/service";
import { publicMediaUrl, toMuseum } from "../../lib/cms/view";
import { imagekit } from "../../lib/media/imagekit";
import { testPng } from "../../lib/media/test-image";
import {
  MediaError,
  assetUsage,
  deleteAsset,
  reconcileMedia,
  replaceInDrafts,
  reviewAsset,
  uploadAsset,
} from "../../lib/media/service";
import {
  SYSTEM,
  db,
  drafts,
  fakeProvider,
  op,
  testOwner,
  workIdBySlug,
} from "./support";

afterAll(async () => {
  await closeDatabase();
});

const upload = (
  provider: Parameters<typeof uploadAsset>[1],
  bytes = testPng(),
  declaredType = "image/png",
) =>
  testOwner().then((owner) =>
    uploadAsset(db(), provider, owner, {
      bytes,
      declaredType,
      originalName: "fixture.png",
      label: "Integration fixture",
      classification: "real-project-media",
      source: "Generated test image",
    }),
  );

async function useAsRepresentative(workSlug: string, assetId: string) {
  const owner = await testOwner();
  const id = await workIdBySlug(workSlug);
  const { payloads, expected } = await drafts(id);
  for (const p of Object.values(payloads) as WorkPayload[]) {
    p.shared.image = { kind: "asset", assetId, focus: [0.5, 0.4] };
    p.text.imageCopy ??= {
      label: "Fixture",
      title: "Fixture",
      alt: "Fixture",
      caption: "Fixture",
      context: null,
    };
  }
  return {
    id,
    saved: await saveDraft(db(), owner, { itemId: id, expected, payloads }),
  };
}

describe("media lifecycle", () => {
  it("prepares content", async () => {
    await importRepositoryContent(db(), SYSTEM);
  });

  it("rejects files by their content, not their name", async () => {
    const { provider } = fakeProvider();
    const svg = new TextEncoder().encode(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    );
    await expect(upload(provider, svg, "image/png")).rejects.toMatchObject({
      code: "rejected",
    });
    await expect(
      upload(provider, testPng(), "image/jpeg"),
    ).rejects.toMatchObject({ code: "rejected" });
    const huge = testPng(9000, 10);
    await expect(upload(provider, huge)).rejects.toMatchObject({
      code: "rejected",
    });
  });

  it("quarantines uploads, refuses to publish them, and publishes once approved", async () => {
    const { provider } = fakeProvider();
    const owner = await testOwner();
    const asset = await upload(provider);
    const [row] = await db()
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, asset.id));
    expect(row.state).toBe("quarantined");
    const { id, saved } = await useAsRepresentative(
      "hospitality-platform",
      asset.id,
    );
    await expect(
      publishItem(db(), owner, {
        itemId: id,
        expected: saved.versions,
        operationId: op(),
      }),
    ).rejects.toMatchObject({ code: "validation" });
    await expect(
      reviewAsset(db(), owner, {
        assetId: asset.id,
        decision: "validate",
        rightsStatus: "unknown",
        redactionState: "verified",
      }),
    ).rejects.toBeInstanceOf(MediaError);
    await reviewAsset(db(), owner, {
      assetId: asset.id,
      decision: "validate",
      rightsStatus: "reviewed",
      redactionState: "verified",
    });
    await publishItem(db(), owner, {
      itemId: id,
      expected: saved.versions,
      operationId: op(),
    });
    const view = toMuseum(
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    const work = view.works.find((w) => w.slug === "hospitality-platform")!;
    expect(work.image?.kind).toBe("raster");
    if (work.image?.kind === "raster") {
      expect(work.image.conceptual).toBe(false);
      expect(
        work.image.variants.every((v) => v.url.startsWith("/media/p/")),
      ).toBe(true);
      expect(JSON.stringify(view)).not.toContain(asset.id); // only opaque public references
    }
  });

  it("refuses to delete media that drafts or publications use; replaces in drafts; deletes once free", async () => {
    const { provider, files } = fakeProvider();
    const owner = await testOwner();
    const first = await upload(provider);
    await reviewAsset(db(), owner, {
      assetId: first.id,
      decision: "validate",
      rightsStatus: "reviewed",
      redactionState: "not-required",
    });
    const { id, saved } = await useAsRepresentative(
      "freight-operations",
      first.id,
    );
    await publishItem(db(), owner, {
      itemId: id,
      expected: saved.versions,
      operationId: op(),
    });
    const blocked = await deleteAsset(db(), provider, owner, first.id).catch(
      (e) => e,
    );
    expect(blocked).toMatchObject({ code: "in_use" });
    expect(
      blocked.details.some((d: string) => d.startsWith("published:")),
    ).toBe(true);

    const second = await upload(provider);
    expect(await replaceInDrafts(db(), owner, first.id, second.id)).toEqual({
      drafts: 2,
    });
    // Still published, so still protected — the draft change has not been published.
    expect((await assetUsage(db(), first.id)).live.length).toBe(2);
    await expect(
      deleteAsset(db(), provider, owner, first.id),
    ).rejects.toMatchObject({ code: "in_use" });
    await reviewAsset(db(), owner, {
      assetId: second.id,
      decision: "validate",
      rightsStatus: "reviewed",
      redactionState: "not-required",
    });
    const again = await drafts(id);
    await publishItem(db(), owner, {
      itemId: id,
      expected: again.expected,
      operationId: op(),
    });
    await deleteAsset(db(), provider, owner, first.id);
    const [row] = await db()
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, first.id));
    expect(row.state).toBe("deleted");
    expect(row.privateLocator).toBeNull();
    expect([...files.values()].some((f) => f.filePath.includes(first.id))).toBe(
      false,
    );
  });

  it("recovers from provider failures and removes only orphaned files of its own", async () => {
    const { provider, files, state } = fakeProvider();
    const owner = await testOwner();
    state.failUpload = true;
    const failed = await upload(provider).catch((e) => e);
    expect(failed).toMatchObject({ code: "provider" });
    state.failUpload = false;

    const stuck = await upload(provider);
    state.failRemove = true;
    await expect(
      deleteAsset(db(), provider, owner, stuck.id),
    ).rejects.toMatchObject({ code: "provider" });
    const [pending] = await db()
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, stuck.id));
    expect(pending.deletionRequestedAt).not.toBeNull();
    state.failRemove = false;

    // An orphan (no row), a foreign file without our tag, and one outside our folder.
    files.set("orphan1", {
      fileId: "orphan1",
      filePath:
        "/billy/media/00000000-0000-4000-8000-000000000000/original.png",
      tags: ["billy-managed"],
      createdAt: new Date(0),
    });
    files.set("foreign1", {
      fileId: "foreign1",
      filePath:
        "/billy/media/11111111-1111-4111-8111-111111111111/original.png",
      tags: [],
      createdAt: new Date(0),
    });
    files.set("outside1", {
      fileId: "outside1",
      filePath: "/other/22222222-2222-4222-8222-222222222222/x.png",
      tags: ["billy-managed"],
      createdAt: new Date(0),
    });
    const report = await reconcileMedia(db(), provider, owner);
    expect(report.retried).toBeGreaterThanOrEqual(1);
    expect(state.removed).toContain("orphan1");
    expect(state.removed).not.toContain("foreign1");
    expect(state.removed).not.toContain("outside1");
    const [done] = await db()
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, stuck.id));
    expect(done.state).toBe("deleted");
  });

  it("stores privately in ImageKit and delivers only signed variants (real provider, test folder)", async () => {
    const owner = await testOwner();
    const folder = process.env.BILLY_IT_FOLDER!;
    expect(folder).toMatch(/^\/billy-it\/billy_it_/);
    const asset = await uploadAsset(db(), imagekit, owner, {
      bytes: testPng(96, 64),
      declaredType: "image/png",
      originalName: "fixture.png",
      label: "Integration fixture (real provider)",
      classification: "conceptual-editorial-illustration",
      source: "Generated test image",
      folder,
    });
    const [row] = await db()
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, asset.id));
    expect(
      row.privateLocator?.filePath.startsWith(`${folder}/${asset.id}/`),
    ).toBe(true);
    const variant = await imagekit.fetchVariant(
      row.privateLocator!.filePath,
      64,
    );
    expect(variant.status).toBe(200);
    expect(variant.headers.get("content-type")).toBe("image/webp");
    const report = await reconcileMedia(db(), imagekit, owner, {
      folder,
      graceMinutes: 0,
    });
    expect(report.removed).toBe(0); // the live asset is explained
    await deleteAsset(db(), imagekit, owner, asset.id);
    expect(await imagekit.remove(row.privateLocator!.fileId)).toBe("missing");
  });
});
