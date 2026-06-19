import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mako-shell">
      <main
        className="mako-main"
        style={{ alignItems: "center", textAlign: "center", justifyContent: "center" }}
      >
        <h1 className="mako-profile__name">404</h1>
        <p className="mako-text">This page does not exist.</p>
        <Link className="mako-btn mako-btn--outline" href="/">
          Back home
        </Link>
      </main>
    </div>
  );
}
