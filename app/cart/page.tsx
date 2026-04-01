import { CartView } from "@/components/cart-view";
import { products } from "@/libs/products";

export default function CartPage() {
  return <CartView products={products} />;
}
