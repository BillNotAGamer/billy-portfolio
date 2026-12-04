import { currentOwner } from "@/lib/auth/owner";
import { previewVariant } from "@/lib/media/delivery";

/** The owner's preview of any uploaded image (T4): authenticated on every request, never cached. */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; file: string }> },
) {
  if (!(await currentOwner()))
    return new Response("Unauthorized", {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  const { id, file } = await params;
  return previewVariant(id, file);
}
