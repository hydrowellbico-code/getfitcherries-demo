import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RawHtml } from "@/components/RawHtml";
import { renderListing } from "@/lib/render/listing";
import { renderBody } from "@/lib/shell";
import { enterMarketFrom } from "@/lib/market";
import { headers } from "next/headers";

type Props = PageProps<"/collections/[handle]">;

/** Query string as Shopify sees it (repeated filter params kept, e.g. filter.v.availability=1&filter.v.availability=0). */
function toSearchParams(query: Record<string, string | string[] | undefined>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const v of Array.isArray(value) ? value : value == null ? [] : [value]) params.append(key, v);
  }
  return params;
}

async function listing({ params, searchParams }: Props) {
  enterMarketFrom(await headers());
  const { handle } = await params;
  return renderListing(decodeURIComponent(handle), toSearchParams(await searchParams));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const result = await listing(props);
  return result ? { title: { absolute: result.page.title } } : {};
}

/** /collections/<handle>: captured collection pages (with filter/sort state) and the store's other collections. */
export default async function CollectionPage(props: Props) {
  const result = await listing(props);
  if (!result) notFound();
  return <RawHtml html={await renderBody(result.main)} />;
}
