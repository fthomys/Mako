import type { ResolvedTheme } from "@/lib/theme";

export function Background({ theme }: { theme: ResolvedTheme }) {
  const { background, backgroundImage, backgroundOverlay } = theme;

  if (background === "image" && backgroundImage) {
    return (
      <div className="mako-bg mako-bg--image" aria-hidden="true">
        <div
          className="mako-bg__img"
          style={{ backgroundImage: `url("${backgroundImage}")` }}
        />
        <div className="mako-bg__overlay" style={{ opacity: backgroundOverlay }} />
      </div>
    );
  }

  if (background === "grid") {
    return <div className="mako-bg mako-bg--grid" aria-hidden="true" />;
  }

  if (background === "dots") {
    return <div className="mako-bg mako-bg--dots" aria-hidden="true" />;
  }

  return null;
}
