"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type HeaderProps = {
  cartCount: number;
};

export function Header({ cartCount }: HeaderProps) {
  const pathname = usePathname();

  return (
    <header className="site-shell nav-shell">
      <Link href="/" className="brand-lockup">
        <span className="brand-mark">M</span>
        <span>
          Maven Atelier
          <small>Bitcoin-native demo commerce</small>
        </span>
      </Link>

      <nav className="nav-links">
        <Link data-active={pathname === "/"} href="/">
          Store
        </Link>
        <Link data-active={pathname === "/checkout"} href="/checkout">
          Checkout
        </Link>
        <Link data-active={pathname === "/demo"} href="/demo">
          Debug
        </Link>
        <Link data-active={pathname === "/cart"} href="/cart" className="cart-pill">
          Cart <span>{cartCount}</span>
        </Link>
      </nav>
    </header>
  );
}
