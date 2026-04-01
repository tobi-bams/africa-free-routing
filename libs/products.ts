import { Product } from "@/libs/types";

export const products: Product[] = [
  {
    id: "atlas-overshirt",
    name: "Atlas Overshirt",
    description:
      "Structured cotton overshirt with oversized utility pockets and a relaxed fit.",
    price: 5000,
    color: "linear-gradient(135deg, #0f172a 0%, #334155 100%)",
    accent: "#f97316",
    badge: "Best seller",
    category: "Outerwear",
  },
  {
    id: "lagos-knit-polo",
    name: "Lagos Knit Polo",
    description:
      "A soft gauge knit polo designed for warm evenings and sharp casual looks.",
    price: 4000,
    color: "linear-gradient(135deg, #14532d 0%, #22c55e 100%)",
    accent: "#fef08a",
    badge: "New drop",
    category: "Tops",
  },
  {
    id: "safari-trouser",
    name: "Safari Pleated Trouser",
    description:
      "Tailored pleated trouser with a cropped ankle break and stretch waistband.",
    price: 3500,
    color: "linear-gradient(135deg, #78350f 0%, #f59e0b 100%)",
    accent: "#fef3c7",
    badge: "Editor pick",
    category: "Bottoms",
  },
  {
    id: "coastline-tee",
    name: "Coastline Heavy Tee",
    description:
      "Premium heavyweight tee with washed finish and a luxury drape.",
    price: 5200,
    color: "linear-gradient(135deg, #1e293b 0%, #0ea5e9 100%)",
    accent: "#cffafe",
    badge: "Easy layer",
    category: "Essentials",
  },
  {
    id: "summit-shell",
    name: "Summit Tech Shell",
    description:
      "Water-resistant shell jacket built for city travel and light weather shifts.",
    price: 4800,
    color: "linear-gradient(135deg, #111827 0%, #6366f1 100%)",
    accent: "#ddd6fe",
    badge: "Limited run",
    category: "Outerwear",
  },
  {
    id: "studio-cap",
    name: "Studio Five-Panel Cap",
    description:
      "Minimal five-panel cap with tonal embroidery and adjustable back strap.",
    price: 3600,
    color: "linear-gradient(135deg, #3f3f46 0%, #a1a1aa 100%)",
    accent: "#fafafa",
    badge: "Accessory",
    category: "Accessories",
  },
];

export function getProduct(productId: string) {
  return products.find((product) => product.id === productId);
}
