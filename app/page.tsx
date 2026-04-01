import { Storefront } from "@/components/storefront";
import { products } from "@/libs/products";

export default function HomePage() {
  return <Storefront products={products} />;
}
