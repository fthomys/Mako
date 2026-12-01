import type { ContactBlock } from "./types";

// vCard 3.0: the version address books on iOS, Android, macOS and Outlook all import.

function escape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

const utf8 = new TextEncoder();

/** Lines longer than 75 bytes continue on the next line after a space (RFC 6350 3.2). */
function fold(line: string): string {
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const ch of line) {
    const size = utf8.encode(ch).length;
    if (bytes + size > 75) {
      out.push(current);
      current = " ";
      bytes = 1;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join("\r\n");
}

export function buildVcard(contact: ContactBlock): string {
  const name = contact.name.trim();
  const parts = name.split(/\s+/);
  const family = parts.length > 1 ? parts[parts.length - 1] : "";
  const given = parts.length > 1 ? parts.slice(0, -1).join(" ") : name;

  const optional: Array<[string, string | undefined]> = [
    ["ORG", contact.org],
    ["TITLE", contact.jobTitle],
    ["EMAIL;TYPE=INTERNET", contact.email],
    ["TEL;TYPE=CELL", contact.phone],
    ["URL", contact.website],
    ["NOTE", contact.note],
  ];
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escape(family)};${escape(given)};;;`,
    `FN:${escape(name)}`,
    ...optional.filter(([, v]) => v?.trim()).map(([key, v]) => `${key}:${escape(v!.trim())}`),
    "END:VCARD",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function vcardFilename(contact: ContactBlock): string {
  const base = contact.name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return `${base || "contact"}.vcf`;
}
