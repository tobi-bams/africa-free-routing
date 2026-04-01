import { PaymentStatusView } from "@/components/payment-status-view";
import { products } from "@/libs/products";

export default function PaymentPage({ params }: { params: { paymentId: string } }) {
  return <PaymentStatusView products={products} paymentId={params.paymentId} />;
}
