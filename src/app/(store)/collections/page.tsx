import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RawHtml } from "@/components/RawHtml";
import { renderCollectionsList } from "@/lib/render/listing";
import { renderBody } from "@/lib/shell";
import { enterMarketFrom } from "@/lib/market";
import { headers } from "next/headers";

type Props = PageProps<"/collections">;

async function list({ searchParams }: Props) {
  enterMarketFrom(await headers());
  const { page } = await searchParams;
  const n = Number.parseInt(typeof page === "string" ? page : "1", 10);
  return renderCollectionsList(Number.isFinite(n) && n > 0 ? n : 1);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const result = await list(props);
  return result ? { title: { absolute: result.page.title } } : {};
}

/** /collections[?page=N] (list-collections template, paginated by 12 like the original). */
export default async function CollectionsListPage(props: Props) {
  const result = await list(props);
  if (!result) notFound();
  return <RawHtml html={await renderBody(result.main)} />;
}
