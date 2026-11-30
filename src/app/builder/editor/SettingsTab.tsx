"use client";

import { useState } from "react";
import type { EditConfig } from "../types";
import type { EditorActions } from "./useEditor";
import { logout } from "../actions";
import { AssetInput, Switch, TextArea, TextInput, UrlInput } from "./fields";

export function SettingsTab({ config, actions }: { config: EditConfig; actions: EditorActions }) {
  const seo = config.seo ?? {};
  const footer = config.footer ?? {};
  const links = footer.links ?? [];
  const [keywords, setKeywords] = useState((seo.keywords ?? []).join(", "));

  const setLink = (i: number, patch: Partial<{ label: string; url: string }>) =>
    actions.patchFooter({ links: links.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) });

  const pageUrlError =
    seo.url && !/^https?:\/\/[^/\s]+/i.test(seo.url) ? "Use the full address, starting with https://" : undefined;

  return (
    <div className="b-stack">
      <section className="b-panel" aria-labelledby="seo-h">
        <h2 id="seo-h" className="b-h2">
          Search and sharing
        </h2>
        <p className="b-hint b-panel__lead">How your page shows up in search results and in link previews on social apps and chats.</p>
        <TextInput
          label="Page title"
          value={seo.title}
          placeholder={config.profile.name || undefined}
          onChange={(v) => actions.patchSeo({ title: v || undefined })}
          hint="Leave empty to use your name."
        />
        <TextArea
          label="Description"
          value={seo.description}
          placeholder={config.profile.bio || undefined}
          onChange={(v) => actions.patchSeo({ description: v || undefined })}
          hint="Leave empty to use your bio."
        />
        <AssetInput
          label="Share image"
          value={seo.ogImage}
          onChange={(v) => actions.patchSeo({ ogImage: v || undefined })}
          hint="Shown in link previews. Without one, your profile photo is used."
        />
        <UrlInput
          label="Page address"
          value={seo.url}
          onChange={(v) => actions.patchSeo({ url: v || undefined })}
          error={pageUrlError}
          hint="The public URL of this page. Link previews need it to show the share image."
        />
        <TextInput
          label="Keywords"
          value={keywords}
          onChange={(v) => {
            setKeywords(v);
            const list = v
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean);
            actions.patchSeo({ keywords: list.length ? list : undefined });
          }}
          hint="Optional, separated by commas."
        />
      </section>

      <section className="b-panel" aria-labelledby="footer-h">
        <h2 id="footer-h" className="b-h2">
          Footer
        </h2>
        <TextInput label="Footer text" value={footer.text} onChange={(v) => actions.patchFooter({ text: v || undefined })} />
        <div className="b-items">
          {links.map((l, i) => (
            <fieldset key={i} className="b-item b-item--inline">
              <legend className="b-label">Footer link {i + 1}</legend>
              <TextInput label="Text" value={l.label} onChange={(v) => setLink(i, { label: v })} />
              <UrlInput label="URL" value={l.url} onChange={(v) => setLink(i, { url: v })} />
              <button
                type="button"
                className="b-btn b-btn--quiet b-btn--danger"
                onClick={() => actions.patchFooter({ links: links.filter((_, idx) => idx !== i) })}
              >
                Remove
              </button>
            </fieldset>
          ))}
          <button type="button" className="b-btn" onClick={() => actions.patchFooter({ links: [...links, { label: "", url: "" }] })}>
            Add footer link
          </button>
        </div>
        <Switch
          label="Show “Built with Mako”"
          checked={footer.credit !== false}
          onChange={(v) => actions.patchFooter({ credit: v ? undefined : false })}
          hint="A small link to the Mako project at the bottom of your page."
        />
      </section>

      <section className="b-panel" aria-labelledby="session-h">
        <h2 id="session-h" className="b-h2">
          Session
        </h2>
        <form action={logout} className="b-session">
          <p className="b-hint">Unpublished changes are lost when you log out.</p>
          <button type="submit" className="b-btn">
            Log out
          </button>
        </form>
      </section>
    </div>
  );
}
