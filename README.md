# Mako

A self-hostable link page with a drag-and-drop builder.


## Quick start (Docker)

```bash
cp .env.example .env        # optional, sensible defaults work as-is
docker compose up -d --build
```

This starts Postgres and Mako. On first boot Mako generates your admin key,
prints it to the logs, and saves it to the data volume. Grab it with either:

```bash
docker compose logs mako | grep "admin key"
# or
docker compose exec mako cat /app/data/admin-key.txt
```

Open http://localhost:3000. The public page shows an empty state until you
build it. Go to http://localhost:3000/login, paste the key, and you are in the
builder.

To pin your own key instead of auto-generating one, set `MAKO_ADMIN_KEY` (a
32-character hex string) in `.env` before the first run.

## The builder

At `/builder` (after logging in):

- The canvas in the middle is the live page. Click anything to edit it in the
  right-hand inspector; changes preview instantly.
- Drag the handles to reorder sections, and blocks within a section.
- Use the chips under a section to add blocks; "Add section" adds a section.
- The top tabs edit Profile, Theme, SEO and Footer.
- Upload buttons (avatar, images, wallpaper) store files on the server and fill
  in the URL for you.
- Hit Save. The public page reflects it immediately.

### Block types

`link`, `button`, `iconRow`, `heading`, `text`, `image`, `embed`, `divider`.
Embeds accept normal YouTube and Spotify share URLs. Section layouts are
`stack`, `grid` or `row`.

## Custom CSS

Enable the "Custom CSS" toggle in the Theme tab to inject raw CSS into the
public page. It previews live on the canvas. A reference is built into that
panel; the same API is below.

Target classes:

| Class | Element |
| --- | --- |
| `.mako-shell` / `.mako-main` | page wrapper / centered content column |
| `.mako-profile` | profile header |
| `.mako-avatar` | avatar image |
| `.mako-profile__tagline` / `__name` / `__bio` | tagline / name / bio |
| `.mako-section` / `.mako-section__title` | section / its header label |
| `.mako-blocks--stack` / `--grid` / `--row` | block layout containers |
| `.mako-link` | link row (whole card) |
| `.mako-link__icon` / `__label` / `__desc` / `__arrow` | link parts |
| `.mako-iconrow` / `.mako-iconbtn` | icon row / single icon button |
| `.mako-btn` / `--solid` / `--outline` / `--ghost` | button and variants |
| `.mako-heading` / `.mako-text` / `.mako-divider` | text blocks |
| `.mako-image` / `.mako-image__img` / `__caption` | image block |
| `.mako-embed` / `.mako-embed__frame` | embed wrapper / iframe |
| `.mako-footer` / `.mako-footer__links` / `__credit` | footer |

These CSS variables are set on the page root and can be read or overridden:

```
--mako-bg            --mako-fg             --mako-accent
--mako-bg-elev       --mako-fg-muted       --mako-accent-fg
--mako-bg-hover      --mako-border         --mako-ring
--mako-radius        --mako-border-strong  --mako-font-body  --mako-font-display
```

Examples:

```css
.mako-link { border-radius: 999px; }
.mako-profile__name { letter-spacing: 0; text-transform: uppercase; }
:root { --mako-accent: #ff5500; }
```

## Icons

Two sources, resolved by name in any link/button/iconRow:

- Brand marks: any [simple-icons](https://simpleicons.org) slug, e.g. `github`,
  `x`, `mastodon`, `bluesky`, `spotify`, `youtube`, `linkedin`, `instagram`,
  `discord`, `telegram`, `twitch`. `twitter` maps to `x`.
- Built-in line glyphs: `mail`, `link`, `globe`, `rss`, `download`, `phone`,
  `map-pin`, `calendar`, `heart`, `star`, `music`, `play`, `book`,
  `arrow-up-right`, `chevron-right`, `external`.

## Data and backups

Everything lives in two places:

- Postgres: the page document, uploaded-file metadata, and the admin key hash.
- The `/app/data` volume: uploaded files (`uploads/`) and `admin-key.txt`.

Back up the Postgres volume and the data volume together. With compose:

```bash
docker compose exec db pg_dump -U mako mako > mako-backup.sql
```

## Local development

You need a Postgres to point at.

```bash
# start just the database
docker compose up -d db
export DATABASE_URL="postgres://mako:mako@localhost:5432/mako"
export MAKO_DATA_DIR="./data"

npm install
npm run dev
```

Migrations apply automatically on server start. Useful scripts:

```bash
npm run db:generate   # generate a migration after changing src/db/schema.ts
npm run db:migrate    # apply migrations manually
npm run typecheck
npm run lint
```

## Environment variables

| Variable               | Where       | Purpose                                                              |
| ---------------------- | ----------- | -------------------------------------------------------------------- |
| `DATABASE_URL`         | runtime     | Postgres connection string. Required.                                |
| `MAKO_DATA_DIR`        | runtime     | Directory for uploads and the key file. Defaults to `/app/data`.     |
| `MAKO_ADMIN_KEY`       | runtime     | Pin the login key. Empty = auto-generate on first boot.              |
| `MAKO_SESSION_SECRET`  | runtime     | Pin the session signing secret. Empty = auto-generate.              |
| `NEXT_PUBLIC_SITE_URL` | build time  | Absolute base URL for canonical and OG/Twitter tags.                 |
| `PORT`                 | runtime     | Host port for Docker (container serves 3000).                        |
| `POSTGRES_PASSWORD`    | runtime     | Password for the bundled Postgres service.                           |

## Quality notes

- Public page is server-rendered from a per-request cached database read.
- Mobile first, keyboard accessible, visible focus, honors reduced motion.
- Images require alt text; icon-only links carry an aria-label.
- OpenGraph, Twitter and Person JSON-LD are generated from your content.
- The builder ships no `simple-icons` to the client; icons are resolved on the
  server and sent as plain SVG paths.

## License

MIT. See [LICENSE](LICENSE).
