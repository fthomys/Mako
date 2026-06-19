import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { login } from "./actions";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getSession()) redirect("/builder");
  const { error } = await searchParams;

  return (
    <div className="mako-shell">
      <main className="mako-main mako-login">
        <h1 className="mako-login__title">Mako</h1>
        <p className="mako-login__sub">Enter your admin key to edit this page.</p>

        <form action={login} className="mako-login__form">
          <label htmlFor="key" className="mako-login__label">
            Admin key
          </label>
          <input
            id="key"
            name="key"
            type="password"
            autoComplete="off"
            autoFocus
            spellCheck={false}
            className="mako-login__input"
            placeholder="32-character hex key"
            aria-describedby={error ? "key-error" : undefined}
          />
          {error ? (
            <p id="key-error" className="mako-login__error" role="alert">
              That key was not accepted.
            </p>
          ) : null}
          <button type="submit" className="mako-btn mako-btn--solid">
            Unlock
          </button>
        </form>
      </main>
    </div>
  );
}
