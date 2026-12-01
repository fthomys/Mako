"use client";

import type { ButtonBlock, IconRowBlock } from "@/lib/types";
import { CONTACT_LABEL, parseTime } from "@/lib/blocks";
import { iconFromUrl } from "@/lib/url";
import { uid, type EditBlock } from "../types";
import { fromLocalInput, toLocalInput } from "./dates";
import { AssetInput, IconInput, Segmented, TextArea, TextInput, UrlInput, type IconMap } from "./fields";

interface Props {
  block: EditBlock;
  patch: (p: Record<string, unknown>) => void;
  icons: IconMap;
}

/** Fills in the icon from the URL's host, unless the owner already picked one. */
function withDetectedIcon(url: string, currentIcon: string | undefined) {
  const icon = currentIcon ? undefined : iconFromUrl(url);
  return icon ? { url, icon } : { url };
}

export function BlockFields({ block, patch, icons }: Props) {
  switch (block.type) {
    case "link":
    case "button":
      return (
        <>
          <TextInput label="Title" value={block.label} onChange={(v) => patch({ label: v })} />
          <UrlInput label="URL" value={block.url} onChange={(v) => patch(withDetectedIcon(v, block.icon))} />
          {block.type === "link" ? (
            <TextInput
              label="Second line"
              value={block.description}
              onChange={(v) => patch({ description: v || undefined })}
              hint="Optional. Shown smaller under the title."
            />
          ) : (
            <Segmented<NonNullable<ButtonBlock["variant"]>>
              label="Style"
              value={block.variant ?? "solid"}
              onChange={(v) => patch({ variant: v })}
              options={[
                { value: "solid", label: "Filled" },
                { value: "outline", label: "Outline" },
                { value: "ghost", label: "Plain" },
              ]}
            />
          )}
          <IconInput
            label="Icon"
            value={block.icon}
            onChange={(v) => patch({ icon: v || undefined })}
            icons={icons}
            hint={block.type === "link" ? "Picked from the URL when Mako recognises the site." : undefined}
          />
        </>
      );

    case "heading":
      return (
        <>
          <TextInput label="Text" value={block.text} onChange={(v) => patch({ text: v })} />
          <Segmented<"2" | "3" | "4">
            label="Size"
            value={String(block.level ?? 2) as "2" | "3" | "4"}
            onChange={(v) => patch({ level: Number(v) })}
            options={[
              { value: "2", label: "Large" },
              { value: "3", label: "Medium" },
              { value: "4", label: "Small" },
            ]}
          />
        </>
      );

    case "text":
      return <TextArea label="Text" value={block.content} onChange={(v) => patch({ content: v })} rows={5} />;

    case "image":
      return (
        <>
          <AssetInput label="Image" value={block.src} onChange={(v) => patch({ src: v, width: undefined, height: undefined })} />
          <TextInput
            label="Alt text"
            value={block.alt}
            onChange={(v) => patch({ alt: v })}
            hint="Describe the image for people using a screen reader."
            error={block.src && !block.alt?.trim() ? "Missing. Screen readers will skip this image." : undefined}
          />
          <TextInput label="Caption" value={block.caption} onChange={(v) => patch({ caption: v || undefined })} hint="Optional. Shown under the image." />
          <UrlInput label="Opens" value={block.href} onChange={(v) => patch({ href: v || undefined })} hint="Optional. Makes the image a link." />
        </>
      );

    case "embed":
      return (
        <>
          <UrlInput
            label="YouTube or Spotify link"
            value={block.url}
            onChange={(v) => {
              const service = iconFromUrl(v);
              patch({ url: v, provider: service === "spotify" || service === "youtube" ? service : block.provider });
            }}
            hint="Paste the normal share link of a video, track, album, playlist or episode."
          />
          <TextInput
            label="Title"
            value={block.title}
            onChange={(v) => patch({ title: v || undefined })}
            hint="Read out by screen readers for the player."
          />
        </>
      );

    case "iconRow":
      return <IconItems block={block} patch={patch} icons={icons} />;

    case "contact":
      return (
        <>
          <p className="b-hint">Visitors get a .vcf file that their phone or mail app adds to the address book.</p>
          <TextInput label="Name" value={block.name} onChange={(v) => patch({ name: v })} />
          <TextInput label="Text on the page" value={block.label} placeholder={CONTACT_LABEL} onChange={(v) => patch({ label: v || undefined })} />
          <div className="b-grid2">
            <TextInput label="Organization" value={block.org} onChange={(v) => patch({ org: v || undefined })} />
            <TextInput label="Job title" value={block.jobTitle} onChange={(v) => patch({ jobTitle: v || undefined })} />
          </div>
          <div className="b-grid2">
            <TextInput label="Email" type="email" inputMode="email" mono value={block.email} onChange={(v) => patch({ email: v || undefined })} />
            <TextInput label="Phone" type="tel" inputMode="tel" mono value={block.phone} onChange={(v) => patch({ phone: v || undefined })} />
          </div>
          <UrlInput label="Website" value={block.website} onChange={(v) => patch({ website: v || undefined })} />
          <TextArea label="Note" value={block.note} onChange={(v) => patch({ note: v || undefined })} rows={2} hint="Optional. Saved with the contact." />
        </>
      );

    case "divider":
      return <p className="b-hint">A thin line between blocks. It has no settings.</p>;
  }
}

function IconItems({ block, patch, icons }: { block: IconRowBlock; patch: Props["patch"]; icons: IconMap }) {
  const items = block.items ?? [];
  const set = (i: number, p: Partial<IconRowBlock["items"][number]>) =>
    patch({ items: items.map((it, idx) => (idx === i ? { ...it, ...p } : it)) });

  return (
    <div className="b-items">
      {items.map((it, i) => (
        <fieldset key={it.id ?? i} className="b-item">
          <legend className="b-label">Icon {i + 1}</legend>
          <UrlInput label="URL" value={it.url} onChange={(v) => set(i, withDetectedIcon(v, it.icon))} />
          <IconInput label="Icon" value={it.icon} onChange={(v) => set(i, { icon: v })} icons={icons} />
          <TextInput
            label="Name"
            value={it.label}
            onChange={(v) => set(i, { label: v || undefined })}
            hint="Optional. Read out instead of the icon; defaults to the service name."
          />
          <button
            type="button"
            className="b-btn b-btn--quiet b-btn--danger"
            onClick={() => patch({ items: items.filter((_, idx) => idx !== i) })}
          >
            Remove icon {i + 1}
          </button>
        </fieldset>
      ))}
      <button type="button" className="b-btn" onClick={() => patch({ items: [...items, { id: uid(), icon: "", url: "" }] })}>
        Add another icon
      </button>
    </div>
  );
}

/** "Show from" and "Show until" for any block, in the editor's local time. */
export function ScheduleFields({ block, patch }: { block: EditBlock; patch: Props["patch"] }) {
  const from = parseTime(block.showFrom);
  const until = parseTime(block.showUntil);
  const order = from !== null && until !== null && until <= from ? "Must be later than “Show from”." : undefined;
  return (
    <fieldset className="b-field b-schedule">
      <legend className="b-label">Schedule</legend>
      <div className="b-grid2">
        <TextInput
          type="datetime-local"
          label="Show from"
          value={toLocalInput(block.showFrom)}
          onChange={(v) => patch({ showFrom: fromLocalInput(v) })}
          hint="Empty: shown right away."
        />
        <TextInput
          type="datetime-local"
          label="Show until"
          value={toLocalInput(block.showUntil)}
          onChange={(v) => patch({ showUntil: fromLocalInput(v) })}
          hint="Empty: stays up."
          error={order}
        />
      </div>
      <p className="b-hint">In your time zone. Publish once; after that the page switches at these times by itself.</p>
    </fieldset>
  );
}
