import { DemoView } from "@/components/demo-view";
import { products } from "@/libs/products";

export default function DemoPage() {
  return <DemoView products={products} />;
}
