# 5by5.live refresh

Concept UI refresh of https://5by5.live, the live production site of 5by5 (Objectified Software Inc., Saskatoon). Real 5by5 content, credits, logo and photos; new design. Delivered two ways:

- `static/` - the full site as fast static HTML, CSS and a little JS (the design reference).
- `wordpress/` - the same site as a hand-written classic WordPress theme, with a Playground blueprint that builds the whole site.

No page builder, no jQuery, no plugins. The site sends `noindex, nofollow`. Concept refresh by Abdullahi Afolabi. Not affiliated with 5by5.

## Folders

| Path | What it is |
|---|---|
| `src/` | Static page sources: `layout.html`, `partials/`, `pages/` |
| `static/` | Built static site (`node tools/build-static.mjs`) and shared assets in `static/assets/` |
| `wordpress/theme/5by5-live/` | The WordPress theme |
| `wordpress/playground/blueprint.json` | Playground blueprint: activates the theme and runs the seed |
| `wordpress/playground/seed/` | `seed.php`, page content (`content/<slug>.html`), photos (`img/`), Playground-only mail log |
| `wordpress/dist/5by5-live.zip` | Installable theme zip (`node tools/build-theme.mjs`) |
| `tools/` | Build scripts (below) |

## Build

Needs Node 20+ (and Python 3 with Pillow only to rebuild images).

```sh
node tools/build-static.mjs          # src/ -> static/*.html and static/assets/css/site.min.css
node tools/build-theme.mjs           # copy CSS, JS, fonts, logos into the theme; photos into the seed; build the zip
python -I tools/make-seed-content.py # src/pages -> wordpress/playground/seed/content/*.html
python -I tools/build-images.py <originals folder> static/assets/img   # only if the source photos change
```

`static/assets/css/site.css` is the single stylesheet source for both builds. `forms.js` differs: the static one confirms locally, the theme's lets the form post to WordPress.

## Run locally

Static site (port 4480):

```sh
node tools/serve.mjs
```

WordPress in Playground (port 8883). Run from **PowerShell** (Git Bash rewrites the `/wordpress/...` paths):

```powershell
npx -y @wp-playground/cli@latest server --port=8883 `
  --mount-dir "C:/Users/USER/Desktop/Japa-SINP/05-Demos/5by5-refresh/live/wordpress/theme/5by5-live" /wordpress/wp-content/themes/5by5-live `
  --mount-dir "C:/Users/USER/Desktop/Japa-SINP/05-Demos/5by5-refresh/live/wordpress/playground/seed" /wordpress/wp-content/fbl-seed `
  --blueprint="C:/Users/USER/Desktop/Japa-SINP/05-Demos/5by5-refresh/live/wordpress/playground/blueprint.json"
```

Or start the `5by5-live-wp` entry in `.claude/launch.json`. Open http://127.0.0.1:8883/ (add `--login` for wp-admin as `admin`). The site is rebuilt from the blueprint on every start. Playground cannot send email, so the blueprint installs a small must-use plugin that writes `wp_mail()` to `wp-content/fbl-mail.log` (readable at `/wp-content/fbl-mail.log` while it runs). That plugin is for Playground only.

## What the seed builds

- Options: site title, tagline, timezone, pretty permalinks (`/%postname%/`), search-engine visibility off, comments closed.
- Photos: six optimised WebP files imported into the Media Library with alt text.
- Pages, each with its slug, content, excerpt (hero text), template and featured image:

| Page | Slug | Template |
|---|---|---|
| Home (front page) | `home` | `front-page.php` |
| Media production | `media-production` | Media production overview |
| 5by5 Touring | `5by5-touring` | Service |
| Webcasting and live streaming | `webcasting` | Service |
| Audio installations | `audio-installations` | Service |
| Audio and video production | `audio-video-production` | Service |
| About 5by5 | `about` | Default |
| Contact us | `contact-us` | Contact |
| Request a quote | `request-a-quote` | Quote request |

- Menus: "Main menu" (Services with the four services and All media production, About, Contact, IT and web services on 5by5.ca) and "Footer site links".

## Install on Hostinger

1. Build the zip: `node tools/build-theme.mjs` (or use `wordpress/dist/5by5-live.zip`).
2. In wp-admin: **Appearance > Themes > Add New > Upload Theme**, choose `5by5-live.zip`, install, then **Activate**.
3. Create the content, either way:
   - **Run the seed (fastest):** upload the `wordpress/playground/seed/` folder to `wp-content/fbl-seed/` (File Manager or SFTP), then over SSH run `wp eval-file wp-content/fbl-seed/seed.php` from the WordPress folder. It is safe to run again. Do not upload `playground-mail.php` to `mu-plugins` on the real site. Delete `wp-content/fbl-seed/` afterwards.
   - **Or create the pages by hand:** create the pages in the table above with those slugs, choose each page's template under **Page > Template**, set a featured image, and put the hero text in **Excerpt**. Service and home fields are page custom fields with an `_fbl_` prefix (see the top of each template and `seed.php` for the list). Then **Settings > Reading**: "A static page", front page = Home. **Settings > Permalinks**: "Post name". Build the two menus under **Appearance > Menus** and assign them to "Main menu" and "Footer site links" (give the "All media production" item the CSS class `sub-all`).
4. **Settings > General**: set "Administration Email Address" to the inbox that should receive quote and contact requests (the forms email that address with `wp_mail()`). Make sure the host can send mail (Hostinger's mail, or an SMTP setup of your choice).
5. **Settings > Reading**: leave "Discourage search engines" on while this is a concept. The theme also sends `noindex, nofollow`.

## Forms

The quote and contact forms post to their own page. `inc/forms.php` checks a nonce, a hidden honeypot field and a per-visitor rate limit (5 per hour, hashed IP), validates every field on the server, then emails the admin address with `wp_mail()`. Nothing goes to an external service. `forms.js` runs the same checks in the browser first (accessible error summary and inline errors); the server checks also work with JavaScript off. Field names are posted as `fbl[...]` so they never clash with WordPress query variables such as `name`.

## Notes

- Font: Archivo variable (SIL Open Font License), self-hosted and subset (47 KB).
- The address links to Google Maps (new tab); no map is embedded.
- In Playground, a missing pretty URL such as `/nope/` redirects to the home page because of how Playground sets `PHP_SELF`; `/?page_id=99999` shows the theme's 404 page. On a normal host, missing URLs get the 404 page.
