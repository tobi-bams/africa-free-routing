import { CheckoutView } from "@/components/checkout-view";
import { products } from "@/libs/products";

export default function CheckoutPage() {
  return <CheckoutView products={products} />;
}
