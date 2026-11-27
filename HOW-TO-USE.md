# Cargo891 site: how to use

A static site: plain HTML, one stylesheet and one script, with no build step and no dependencies. Edit files and push to `main`; the site is published at **cargo891.ru** (see `CNAME`).

## Preview locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Opening the HTML files directly by double-clicking won't work, because the header, footer and data are loaded with `fetch`.

## Where things live

| What | File |
|---|---|
| Pages | `index.html`, `services/`, `blog/`, `gallery/`, `reviews/`, `about/`, `contact/`, `privacy/`, `terms/` (each has an `index.html`) |
| Header and menu (shared) | `components/header.html` |
| Footer (shared) | `components/footer.html` |
| All styles | `assets/css/site.css` (colours and fonts at the top, under *Tokens*) |
| All behaviour | `assets/js/main.js` (menu, search, lightbox, data loading) |
| News and activities | `data/updates.json` |
| Gallery photos | `data/gallery.json` + `assets/images/gallery/` |
| Review screenshots | `data/reviews.json` + `assets/images/reviews/` |

## Common tasks

### Add a news / activity post
This is the most frequent update. Posts appear on the homepage (**Cargo891 в работе**), on `/blog/` and in the site search.

1. Put the photo(s) in `assets/images/gallery/` (or a new `assets/images/updates/` folder).
2. Add an entry at the top of the `updates` list in `data/updates.json`:

```json
{
    "date": "2026-12-01",
    "category": "Отгрузка",
    "title": "Short headline",
    "text": "One or two sentences about what happened.",
    "images": ["/assets/images/gallery/7.jpg", "/assets/images/gallery/8.jpg"]
}
```

- The first image is the cover. With several images, the post shows "N фото" and opens a slideshow.
- Add `"featured": true` to pin a post as the large story on the homepage. Without it, the newest post is used.
- Watch the commas between entries: one missing comma breaks the whole feed.

### Add gallery photos
Save the photo as the next number, e.g. `assets/images/gallery/7.jpg`, then add that number to `data/gallery.json`:
```json
{ "images": [1, 2, 3, 4, 5, 6, 7] }
```
New photos appear first on `/gallery/` and in the homepage strip.

### Add a review screenshot
Same pattern: save it as `assets/images/reviews/50.jpg` and add `50` to `data/reviews.json`.
**Crop out client names and phone numbers before publishing** (152-ФЗ).

### Add a team member
Put the photo (square works best) in `assets/images/staff/`, then copy an existing `<li>` in the *Team* section of `about/index.html`. The homepage shows only the first four people (edit them in `index.html`).

### Change phone, email or address
These appear in several places, so search for the old value and replace it everywhere:
`components/footer.html`, `index.html`, `contact/index.html`, `services/index.html`, `privacy/index.html`, `terms/index.html`.
Phone links use the format `tel:+8615174699042`.

### Edit the menu
Edit `components/header.html`; the change applies to every page. If you add a page, also add it to the `PAGES` list in `assets/js/main.js` so it shows up in search.

### Add a new page
Copy an existing page folder (e.g. `gallery/`), rename it, and change the `<title>`, `<meta name="description">`, breadcrumbs and content. Keep the `<head>` links and the empty `#site-header` / `#site-footer` elements.

## Building blocks

Reuse these classes instead of writing new CSS:

- Layout: `wrap` (page width), `section`, `section--soft` (grey background), `page-head` (inner page title)
- Headings: `eyebrow` (small blue label above a title), `section-head`
- Buttons and links: `btn btn--primary`, `btn`, `link-arrow`
- Lists: `check-list`, `spec` (two-column table), `faq` (use `<details>`/`<summary>`)
- `cta-band` (dark call-to-action strip at the bottom of a page)

Fonts: **Montserrat** for headings, **Onest** for body text. Brand blue: `--accent` in `site.css`.

## Before you push

- Check the page in the browser preview, at both desktop and phone widths (browser devtools).
- If the news, gallery or reviews look empty, a JSON file is probably broken: paste it into a JSON validator.
- Use image files under about 500 KB, with long side around 1600 px or less.
