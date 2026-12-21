import Link from "next/link";
import CartLink from "./CartLink";
import { CATEGORIES } from "@/lib/categories";

export default function SiteHeader() {
  return (
    <>
      <div className="announce">Pay by bank transfer or cash on delivery</div>
      <header className="site-header">
        <div className="wrap header-row">
          <Link href="/" className="logo">
            ugadgets<span className="accent">.lk</span>
          </Link>
          <nav aria-label="Main" className="nav">
            {CATEGORIES.map((c) => (
              <Link key={c} href={`/products?category=${encodeURIComponent(c)}`}>
                {c}
              </Link>
            ))}
          </nav>
          <div className="spacer" />
          <CartLink />
        </div>
      </header>
    </>
  );
}
