import { getSiteConfig } from "@/lib/site";
import { findBlock, isVisible } from "@/lib/blocks";
import { buildVcard, vcardFilename } from "@/lib/vcard";
import { BLOCK_ID } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Serves a contact card block as a .vcf file, only while the block is on the page. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const block = BLOCK_ID.test(id) ? findBlock(await getSiteConfig(), id) : null;
  if (!block || block.type !== "contact" || !isVisible(block)) {
    return new Response("Not found", { status: 404 });
  }

  const filename = vcardFilename(block);
  return new Response(buildVcard(block), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "no-store",
    },
  });
}
