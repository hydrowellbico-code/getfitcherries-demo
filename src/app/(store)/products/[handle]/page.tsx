import type { Metadata } from "next";
import { productMetadata, productPage } from "@/lib/product-page";

type Props = PageProps<"/products/[handle]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return productMetadata((await params).handle);
}

/** /products/<handle>: captured product template + the app layers (gallery, bundles, swatches, reviews). */
export default async function ProductPage({ params }: Props) {
  return productPage((await params).handle);
}
