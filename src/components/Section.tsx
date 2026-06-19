import { BlockRenderer } from "./blocks";
import type { Section as SectionType } from "@/lib/types";

export function Section({ section, brandColors }: { section: SectionType; brandColors: boolean }) {
  const layout =
    section.layout === "grid" || section.layout === "row" ? section.layout : "stack";
  const blocks = Array.isArray(section.blocks) ? section.blocks : [];
  if (blocks.length === 0 && !section.title) return null;

  return (
    <section className="mako-section">
      {section.title ? <h2 className="mako-section__title">{section.title}</h2> : null}
      <div className={`mako-blocks mako-blocks--${layout}`}>
        {blocks.map((block, i) => (
          <BlockRenderer key={i} block={block} brandColors={brandColors} />
        ))}
      </div>
    </section>
  );
}
