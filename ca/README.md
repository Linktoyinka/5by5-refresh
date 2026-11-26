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

The Contact page form posts back to itself and sends each valid message to the site's admin email with `wp_mail()` (nonce, honeypot and a 5-per-hour rate limit; nothing is stored or sent elsewhere). Playground has no mail server, so the **blueprint** (not the seed) installs a small must-use plugin that captures outgoing mail instead: start with `--login` and open **Tools > Captured mail** in wp-admin to read it.

## Install on a real WordPress (for example Hostinger)

1. Upload `theme/5by5-refresh/` to `wp-content/themes/5by5-refresh/` and activate it (`wp theme activate 5by5-refresh`).
2. Upload `playground/seed/` anywhere on the server, for example `~/fbf-seed/`. Leave out `seed/mu-plugins/`: it is only for Playground.
3. Run the seed once with WP-CLI from the WordPress root: `wp eval-file ~/fbf-seed/seed.php`. It creates the pages, page templates, menus, front page and pretty permalinks, imports the photos into the Media Library and turns search-engine visibility off. It deletes the default "Hello world!" post and "Sample Page", and it does not change the admin email.
4. Contact-form mail goes to the admin email in **Settings > General**. Set that to the address that should receive it, and make sure the host can send mail (Hostinger's mail, or an SMTP plugin).
5. The seed folder can be deleted from the server after it has run.

## Notes

- The theme sends `noindex, nofollow` (meta robots and an `X-Robots-Tag` header). It is a concept only.
- Fonts: Bricolage Grotesque and Public Sans (SIL Open Font License), self-hosted as variable WOFF2, subset to the Latin characters the site uses and limited to the weights it uses (Bricolage 500-800, Public Sans 400-700). `font-display: optional` with preload, so text never shifts.
- Concept refresh by Abdullahi Afolabi. Not affiliated with 5by5.
