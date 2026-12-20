import Link from "next/link";

export default function SiteFooter() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div>
          <div className="logo light">ugadgets.lk</div>
          <p className="small">Your online gadget store in Sri Lanka.</p>
          {wa && (
            <p className="small">
              <a href={`https://wa.me/${wa}`}>Chat with us on WhatsApp</a>
            </p>
          )}
        </div>
        <div className="small col">
          <strong>Shop</strong>
          <Link href="/products">All products</Link>
          <Link href="/cart">Cart</Link>
        </div>
      </div>
      <div className="wrap small muted-light">&copy; {new Date().getFullYear()} ugadgets.lk. All rights reserved.</div>
    </footer>
  );
}
