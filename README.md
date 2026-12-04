# Mako

A self-hosted link page, like Linktree, for one person. You edit it in the
browser with a live phone preview and publish with one click.

## Quick start (Docker)

```bash
cp .env.example .env        # optional, the defaults work as they are
make up                     # or: docker compose up -d --build
```

This starts Postgres and Mako. On first start Mako generates your admin key,
prints it to the logs and saves it to the data volume. Read it with:

```bash
make compose-key            # or: docker compose exec mako cat /app/data/admin-key.txt
```

Open http://localhost:3000. The public page says it is empty until you add
something. Go to http://localhost:3000/login, paste the key, and the editor
opens.

To choose the key yourself, set `MAKO_ADMIN_KEY` (32 hex characters) in `.env`
before the first start.

### Prebuilt images

Instead of building, use an image from GitHub's registry: in
`docker-compose.yml`, replace the `build:` block of the `mako` service with
`image: ghcr.io/fthomys/mako:latest`, then `docker compose up -d`.

| Tag | What it is |
| --- | --- |
| `latest` | the newest stable release |
| `1.2.3`, `1.2` | a release, or the newest patch of 1.2 |
| `1.2.3-rc.1` | a pre-release; never becomes `latest` |
| `nightly` | the current `main`, rebuilt on every push |
| `sha-abc1234` | one exact commit of `main` |

Releases are built for amd64 and arm64, nightlies for amd64 only.
`NEXT_PUBLIC_SITE_URL` is empty in these images. Set the page address under
Settings in the editor for canonical and share tags; `robots.txt` and the
sitemap only get absolute URLs when you build the image yourself with it set.

To publish a release, push a tag: `vX.Y` or `vX.Y.Z`, optionally with a
suffix such as `-rc.1` for a pre-release.

```bash
git tag v1.0.0 && git push origin v1.0.0
```

## The editor

`/builder`, after logging in. The phone on the right is your page as visitors
will see it, and it updates as you type. On a phone, tap **Preview** at the
bottom.

**Page** holds your profile and your links.

- Paste a URL into **Paste a link** and press Enter. Mako fills in the title
  and icon for sites it knows (`github.com/you` becomes "GitHub" with the
  GitHub icon). Email addresses and phone numbers work too.
- The buttons under it add the other kinds of blocks: header, text, button,
  social icons, image, YouTube or Spotify player, contact card, divider.
- **Browse** next to any icon field searches every
  [simple-icons](https://simpleicons.org) brand plus Mako's own glyphs. Arrow
  keys move through the results, Enter in the search box takes the first one.
- Click a row to open its settings. The switch on each row shows or hides it
  on your page without deleting it.
- Drag the grip to reorder. With a keyboard: focus the grip, press Space, use
  the arrow keys, press Space again.
- A row that cannot appear yet (a link without a URL, an image without a file)
  says what is missing.
- Each block has a **Schedule**: show it from a date, until a date, or both.
  Publish once and the page switches at those times by itself. The row says
  "Scheduled", "Shown until" or "Ended".
- Click anything in the preview to jump to its settings.
- Deleting shows an **Undo** for a few seconds.

**Design** has the themes, fonts, corner radius, background, brand-colored
icons, your own colors (with a readability check) and custom CSS.

**Stats** shows page views per day and clicks per link for the last 7, 30 or
90 days, and each row on the Page tab shows its clicks for the last 30 days.
See [Statistics](#statistics) for what is stored.

**Settings** has the search and sharing details, the footer and log out.

Nothing reaches the live page until you press **Publish** (or Ctrl+S / Cmd+S).
The editor warns you before you leave with unpublished changes. The half-filled
circle in the top bar switches the editor itself between dark and light.

### Block types

| In the editor | In the config | Notes |
| --- | --- | --- |
| Link | `link` | Title, URL, optional second line and icon |
| Header | `heading` | Three sizes |
| Text | `text` | Line breaks are kept |
| Button | `button` | Filled, outline or plain |
| Social icons | `iconRow` | A row of icon-only links |
| Image | `image` | Upload or URL, alt text, caption, optional link |
| YouTube or Spotify | `embed` | Normal share URLs work |
| Contact card | `contact` | Downloads a vCard (`/contact/<id>`) with name, email, phone, website |
| Divider | `divider` | |

Every block can carry `hidden: true`, which keeps it in the editor but off the
page, and `showFrom` / `showUntil` (ISO date-times) for scheduling. Blocks and
social icons have a stable `id`; stats and contact cards use it, and the editor
adds one on the next publish if it is missing. Sections have a title and a
layout: `stack` (list), `grid` or `row`.

## Statistics

The public page sends a small beacon to `/api/hit` when it opens and when a
visitor clicks a link, button, linked image, contact card or social icon.
Mako stores one counter per UTC day for page views and one per link, in the
`stats_daily` table. That is all: no IP addresses, cookies, user agents or
referrers. It does not count:

- visits while you are logged in to the editor,
- link-preview fetchers, crawlers and scripts,
- requests from other sites, or clicks on ids that are not on the page.

Counts older than about 13 months are deleted when the server starts. Turn
counting off under **Stats → Counting**; it stops when you publish.

## Custom CSS

Turn on **Add custom CSS** in the Design tab. It applies to the public page
and the preview, after the theme, so it can override any variable. The panel
lists the classes; here they are as well.

| Class | Element |
| --- | --- |
| `.mako-shell` / `.mako-main` | page wrapper / centered column |
| `.mako-profile` | profile header |
| `.mako-avatar` | profile photo |
| `.mako-profile__tagline` / `__name` / `__bio` | tagline / name / bio |
| `.mako-section` / `.mako-section__title` | section / its title |
| `.mako-blocks--stack` / `--grid` / `--row` | section layouts |
| `.mako-link` | link row |
| `.mako-link__icon` / `__label` / `__desc` / `__arrow` | parts of a link row |
| `.mako-iconrow` / `.mako-iconbtn` | social icons row / one icon |
| `.mako-btn` / `--solid` / `--outline` / `--ghost` | button and its styles |
| `.mako-heading` / `.mako-text` / `.mako-divider` | header, text, divider |
| `.mako-image` / `.mako-image__img` / `__caption` | image block |
| `.mako-embed` / `.mako-embed__frame` | player wrapper / iframe |
| `.mako-footer` / `.mako-footer__links` / `.mako-footer__link` / `.mako-footer__credit` | footer |

The theme is written to `:root` as these variables:

```
--mako-bg            --mako-fg             --mako-accent
--mako-bg-elev       --mako-fg-muted       --mako-accent-fg
--mako-bg-hover      --mako-border         --mako-ring
--mako-radius        --mako-border-strong  --mako-font-body  --mako-font-display
```

Examples:

```css
.mako-link { border-radius: 999px; }
.mako-profile__name { text-transform: uppercase; }
:root { --mako-accent: #ff5500; }
```

## Icons

Two sources, resolved by name in links, buttons and social icons:

- Brand marks: any [simple-icons](https://simpleicons.org) slug, for example
  `github`, `x`, `mastodon`, `bluesky`, `spotify`, `youtube`, `linkedin`,
  `instagram`, `discord`, `telegram`, `twitch`. `twitter` maps to `x`.
- Built-in line glyphs: `mail`, `link`, `globe`, `rss`, `download`, `phone`,
  `map-pin`, `calendar`, `heart`, `star`, `music`, `play`, `book`,
  `arrow-up-right`, `chevron-right`, `external`.

## Data and backups

Everything lives in two places:

- Postgres: the page, uploaded-file metadata, the admin key hash and the
  daily view and click counts.
- The `/app/data` volume: uploaded files (`uploads/`) and `admin-key.txt`.

Back up both together. For the database:

```bash
make backup                 # or: docker compose exec -T db pg_dump -U mako mako > mako-backup.sql
```

Mako keeps the published page in memory and reloads it only on publish, so
restart it (`docker compose restart mako`) after restoring a backup or changing
the database by hand.

## Local development

Needs Node 20.9 or newer (the Docker image uses Node 26) and Docker or Podman
for the database.

```bash
make install                # npm ci
make dev                    # starts a dev Postgres on port 5432, then next dev
make key                    # prints the admin key from ./data/admin-key.txt
```

`make dev` runs its own Postgres container (`mako-dev-db`), separate from the
Compose stack. Use `DB_PORT=5433 make dev` if 5432 is taken, `make db-down` to
stop it and `make db-reset` to start over. Migrations apply when the server
starts.

Other targets (`make` lists them all):

```bash
make check                  # typecheck and lint
make build && make start    # production build, run locally
make db-generate            # new migration after changing src/db/schema.ts
```

The editor's look is described in [DESIGN.md](DESIGN.md).

## Environment variables

| Variable               | Where       | Purpose                                                              |
| ---------------------- | ----------- | -------------------------------------------------------------------- |
| `DATABASE_URL`         | runtime     | Postgres connection string. Required.                                |
| `MAKO_DATA_DIR`        | runtime     | Directory for uploads and the key file. Defaults to `/app/data`.     |
| `MAKO_ADMIN_KEY`       | runtime     | Pin the login key. Empty = generate on first start.                  |
| `MAKO_SESSION_SECRET`  | runtime     | Pin the session signing secret. Empty = generate.                    |
| `NEXT_PUBLIC_SITE_URL` | build time  | Absolute base URL for canonical and OpenGraph/Twitter tags.          |
| `PORT`                 | runtime     | Host port for Docker (the container serves 3000).                    |
| `POSTGRES_PASSWORD`    | runtime     | Password for the bundled Postgres service.                           |

## Accessibility and privacy

- Public page: server-rendered, a skip link, visible focus, links that open a
  new tab say so to screen readers, and reduced motion is respected.
- All built-in themes meet WCAG AA contrast. Custom colors get a live
  readability check in the editor.
- The editor works by keyboard, including reordering, and on phones.
- Only `http(s):`, `mailto:` and `tel:` links reach the page.
- The preview never loads YouTube or Spotify; players load only on the
  public page.
- Statistics are anonymous daily counts (see [Statistics](#statistics)).
- Icons are resolved on the server, so the editor ships no icon set.
- OpenGraph, Twitter and Person JSON-LD come from your content.

## License

MIT. See [LICENSE](LICENSE).
