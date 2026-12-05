# 5by5 refresh concepts

UI refresh concepts for two 5by5 sites, each delivered as a hand-coded custom WordPress theme, plus an event registration app.

Concept by Abdullahi Afolabi. Not affiliated with 5by5 or Objectified Software Inc.

Each WordPress theme also has its own repository: [5by5-ca-theme](https://github.com/Linktoyinka/5by5-ca-theme) and [5by5-live-theme](https://github.com/Linktoyinka/5by5-live-theme).

## The builds

| Build | Today | Rebuild | Mobile PageSpeed |
|---|---|---|---|
| 5by5.ca refresh, in `ca/` | WordPress + Elementor, mobile PageSpeed 25 | Classic theme `5by5-refresh`, no page builder, no jQuery, no plugins | 98 to 100 on every page |
| 5by5.live refresh, in `live/` | Joomla, mobile PageSpeed 70, main content at 19.5 s | Classic theme `5by5-live` (WordPress was chosen over Joomla) | 98 to 100 on every page |
| 5by5 Register, in `registration/` | none | Next.js app: registration, QR tickets, a check-in desk and a dashboard | 100 on every page |

Accessibility and best practices score 100 on both WordPress sites.

## Live test sites (noindex)

- 5by5.ca refresh: https://forward-dimgray-jackal-83.hostingersite.com
- 5by5.live refresh: https://plentiful-beige-duck-00.hostingersite.com
- 5by5 Register: https://5by5-register-concept.vercel.app

## How the themes are built

- **Real 5by5 content**, logo, photos and brand colours, in PHP templates with self-hosted fonts and WebP images.
- **A seed script** (`playground/seed/seed.php`, run with `wp eval-file`) creates the pages, page templates, menus and the front page, and imports the photos into the Media Library. A fresh WordPress becomes the full site in one command.
- **Contact forms** post back to the theme and send with `wp_mail()`, protected by a nonce, a honeypot and a rate limit of 5 per hour.
- **Local preview** runs with WordPress Playground (see `ca/README.md`). Deploys go to Hostinger over SSH with WP-CLI.

See `ca/README.md` for run and install steps.
