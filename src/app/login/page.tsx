import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { MakoMark } from "../builder/editor/glyphs";
import { UI_COOKIE, parseUiTheme } from "../builder/ui-theme";
import { login } from "./actions";
import "../admin-styles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Log in · Mako",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect("/builder");
  const { error } = await searchParams;
  const ui = parseUiTheme((await cookies()).get(UI_COOKIE)?.value);

  return (
    <div className="b-root b-login" data-theme={ui}>
      <main className="b-login__card">
        <div className="b-brand b-brand--large">
          <MakoMark size={36} />
          <h1 className="b-brand__name">Mako</h1>
        </div>
        <p className="b-login__lead">Enter your admin key to edit your page.</p>

        <form action={login} className="b-login__form">
          <div className="b-field">
            <label htmlFor="key" className="b-label">
              Admin key
            </label>
            <input
              id="key"
              name="key"
              type="password"
              required
              autoComplete="current-password"
              autoFocus
              spellCheck={false}
              className="b-input b-input--mono"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "key-error key-hint" : "key-hint"}
            />
            {error ? (
              <p id="key-error" className="b-error" role="alert">
                That key did not match. Check for missing characters and try again.
              </p>
            ) : null}
            <p id="key-hint" className="b-hint">
              On first start Mako prints the key to the server log and saves it to <code>admin-key.txt</code> in the data
              directory, unless you set <code>MAKO_ADMIN_KEY</code> yourself.
            </p>
          </div>
          <button type="submit" className="b-btn b-btn--primary b-btn--wide">
            Log in
          </button>
        </form>
        <Link className="b-login__back" href="/">
          Back to the public page
        </Link>
      </main>
    </div>
  );
}
