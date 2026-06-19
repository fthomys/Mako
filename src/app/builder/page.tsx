import { getSiteConfig } from "@/lib/site";
import { resolveIconMap } from "@/lib/icons";
import { Builder } from "./Builder";
import { collectIconNames } from "./types";

export const dynamic = "force-dynamic";

export default async function BuilderPage() {
  const config = await getSiteConfig();
  const names = [...new Set([...collectIconNames(config), "arrow-up-right", "chevron-right"])];
  const initialIcons = resolveIconMap(names);
  return <Builder initialConfig={config} initialIcons={initialIcons} />;
}
