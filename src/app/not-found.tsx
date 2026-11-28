import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mako-shell">
      <main id="main" className="mako-main mako-empty">
        <h1 className="mako-empty__title">Page not found</h1>
        <p className="mako-empty__hint">
          This address has no page. The links are on the <Link href="/">main page</Link>.
        </p>
      </main>
    </div>
  );
}
