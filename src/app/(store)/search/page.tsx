import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages, readSection, templateSections } from "@/lib/sections";
import { renderSearchMain, searchTitle } from "@/lib/render/shell-search";
import { renderBody } from "@/lib/shell";
import { enterMarketFrom } from "@/lib/market";
import { headers } from "next/headers";

type Props = PageProps<"/search">;

function toSearchParams(query: Record<string, string | string[] | undefined>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const v of Array.isArray(value) ? value : value == null ? [] : [value]) params.append(key, v);
  }
  return params;
}

async function search({ searchParams }: Props) {
  enterMarketFrom(await headers());
  const params = toSearchParams(await searchParams);
  const q = params.get("q") ?? "";
  return { q, result: renderSearchMain(q, params) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { q, result } = await search(props);
  if (!result) return { title: { absolute: capturedPages.search?.title ?? "Search" } };
  return { title: { absolute: searchTitle(q, result.count) } };
}

/** /search and /search?q=… — the Stiletto search template, results answered from the local catalogue. */
export default async function SearchPage(props: Props) {
  const { result } = await search(props);
  const key = result ? "search__q_q-bra" : "search";
  const page = capturedPages[key];
  const main = result ? result.html : templateSections("search").map((s) => readSection(s.file)).join("\n");
  return <RawHtml html={await renderBody(`<main ${page?.mainAttrs ?? 'id="main" class="main"'}>${main}</main>`)} />;
}
