import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RawHtml } from "@/components/RawHtml";
import { pageKeyFor } from "@/lib/pages";
import { capturedPages, readSection, templateSections } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { enterMarketFrom } from "@/lib/market";
import { headers } from "next/headers";

type Props = PageProps<"/[[...slug]]">;

async function keyOf({ params, searchParams }: Props) {
  enterMarketFrom(await headers());
  const { slug } = await params;
  const { q } = await searchParams;
  return pageKeyFor(slug?.map(decodeURIComponent), typeof q === "string" ? q : undefined);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = capturedPages[await keyOf(props)];
  return page ? { title: { absolute: page.title } } : {};
}

/** Every captured template, rendered from the original section markup inside the original <main>. */
export default async function CapturedPage(props: Props) {
  const key = await keyOf(props);
  const page = capturedPages[key];
  if (!page) notFound();
  const sections = templateSections(key).map((s) => readSection(s.file)).join("\n");
  return <RawHtml html={await renderBody(`<main ${page.mainAttrs}>${sections}</main>`)} />;
}
