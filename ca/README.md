# 5by5.ca refresh (WordPress theme)

Concept UI refresh of https://5by5.ca as a hand-coded classic WordPress theme. Real 5by5 content, logo, photos and brand colours; no page builder, no jQuery, no plugins.

- `theme/5by5-refresh/` - the theme (PHP templates, `assets/css`, `assets/js`, self-hosted fonts, WebP images).
- `playground/blueprint.json` - activates the theme and runs `playground/seed/seed.php`.
- `playground/seed/` - page content (`content/<slug>.html` block markup, `<slug>.excerpt.txt` intros), photos imported into the Media Library (`img/`), and the seed script that creates pages, templates, menus and the front page.

## Run locally (port 8882)

Needs Node 20+. `wp-now` is broken on Windows; use the Playground CLI:

```sh
npx -y @wp-playground/cli@latest server --port=8882 \
  --mount-dir "ca/theme/5by5-refresh" /wordpress/wp-content/themes/5by5-refresh \
  --mount-dir "ca/playground/seed" /wordpress/wp-content/fbf-seed \
  --blueprint=ca/playground/blueprint.json
```

Run it from the `5by5-refresh` folder (or use absolute paths), then open http://127.0.0.1:8882/. Add `--login` to be signed in to wp-admin as `admin`. The site is rebuilt from the blueprint on every start, so nothing persists between runs.

## Contact form

The Contact page form posts back to itself and sends each valid message to the site's admin email with `wp_mail()` (nonce, honeypot and a 5-per-hour rate limit; nothing is stored or sent elsewhere). Playground has no mail server, so the seed installs a small must-use plugin that captures outgoing mail instead: start with `--login` and open **Tools > Captured mail** in wp-admin to read it. On a real host, remove `wp-content/mu-plugins/fbf-mail-capture.php` and mail goes out normally.

## Notes

- The theme sends `noindex, nofollow` (meta robots and an `X-Robots-Tag` header). It is a concept only.
- Fonts: Bricolage Grotesque and Public Sans (SIL Open Font License), self-hosted as variable WOFF2.
- Concept refresh by Abdullahi Afolabi. Not affiliated with 5by5.
