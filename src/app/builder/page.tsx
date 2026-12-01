import { cookies } from "next/headers";
import { getSiteConfig } from "@/lib/site";
import { resolveIconMap } from "@/lib/icons";
import { Builder } from "./Builder";
import { PAGE_ICONS } from "@/components/page/blocks";
import { collectIconNames } from "./types";
import { UI_COOKIE, parseUiTheme } from "./ui-theme";

export const dynamic = "force-dynamic";

export default async function BuilderPage() {
  const config = await getSiteConfig();
  const ui = parseUiTheme((await cookies()).get(UI_COOKIE)?.value);
  const names = [...new Set([...collectIconNames(config), ...PAGE_ICONS])];
  return <Builder initialConfig={config} initialIcons={resolveIconMap(names)} initialUi={ui} />;
}
