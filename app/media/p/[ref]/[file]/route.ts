import { publicVariant } from "@/lib/media/delivery";

/** Published museum media (same origin). Gated on every request by the current publication. */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ref: string; file: string }> },
) {
  const { ref, file } = await params;
  return publicVariant(ref, file);
}
