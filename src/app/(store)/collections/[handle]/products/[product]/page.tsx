import type { Metadata } from "next";
import { productMetadata, productPage } from "@/lib/product-page";

type Props = PageProps<"/collections/[handle]/products/[product]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return productMetadata((await params).product);
}

/** /collections/<c>/products/<p>: the product page (product-cart area). */
export default async function CollectionProductPage({ params }: Props) {
  return productPage((await params).product);
}
