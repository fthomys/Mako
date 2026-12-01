/** Light or dark for the editor itself (not the public page). Stored in a cookie so it renders without a flash. */
export type UiTheme = "dark" | "light";

export const UI_COOKIE = "mako_ui";

export function parseUiTheme(value: string | undefined): UiTheme {
  return value === "light" ? "light" : "dark";
}
