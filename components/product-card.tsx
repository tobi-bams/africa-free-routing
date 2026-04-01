import { Product } from "@/libs/types";
import { formatMoney } from "@/libs/money";

type ProductCardProps = {
  product: Product;
  onAddToCart: (productId: string) => void;
};

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-visual" style={{ background: product.color }}>
        <span className="product-badge">{product.badge}</span>
        <div className="product-orb" style={{ backgroundColor: product.accent }} />
        <div className="product-silhouette" />
      </div>

      <div className="product-content">
        <div className="product-meta">
          <span>{product.category}</span>
          <strong>{formatMoney(product.price)}</strong>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <button className="primary-button" onClick={() => onAddToCart(product.id)}>
          Add to cart
        </button>
      </div>
    </article>
  );
}
