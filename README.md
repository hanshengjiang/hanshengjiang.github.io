# Hansheng Jiang's website

A responsive, single-page academic website for GitHub Pages. Plain HTML, CSS, and a small vanilla JavaScript file; no build step or package installation is required.

## Edit the site

- `index.html` contains the biography with nested news, research, recognition, teaching, experience, and personal sections. Edit content here. Welcome pairs a compact profile and labeled contact links with the introduction and a compact News panel; the contact area uses a muted-charcoal, 18px, weight-600 Nunito “Connect with me” heading without a divider and retains the original readable 14px monospaced email address, wrapping after @ when needed. In the two-column layout, a capped flexible spacer allows the Google Scholar row to align with the News panel when space permits. The affiliation-to-contact gap stays within 16–40px as text wraps; mobile and print use natural flow. News has no separate navigation entry and counts under About in section analytics.
- `style.css` controls layout, typography, mobile breakpoints, reduced motion, and printing. Main section headings use Nunito in muted charcoal, inspired by the reference site; second-level groups use the same Nunito font in orange at a smaller size. News and “Connect with me” use matching 18px muted-charcoal headings. Main headings have a compact 10px gap below them; subheadings and the research co-author legend use 6–8px gaps. The compact navigation also uses Nunito, with teal links and orange hover/active states. Department and service labels retain the normal system sans font in muted gray. The original system sans body text, teal/copper palette, and desktop/mobile type scales are preserved. Main sections use a single full-width column with faint dividers, except Research, whose top divider is omitted beside the framed News panel and whose top padding is reduced to 12px. Recognition uses spacing instead of row dividers.
- Paper authors and outlets intentionally share the same sans font, black color, and weight 300 (16px desktop, 18px mobile). Preserve the original per-paper italic markup and the weight-500 title style. Academic Service uses the regular body weight of 400. Paper notes and Awards & Honors use hollow circle bullets. Links have no default underline; hover/focus use the original copper color. On hover or visible keyboard focus, paper titles gain a muted copper background highlight; other content and footer text links, including inline photo disclosures, gain a thin, offset underline. Navigation, paper resource buttons, and social icons retain their existing interaction styles.
- Teaching course details, award years, and experience dates share the same muted 15px metadata style at all screen sizes. Course titles, award names, and experience roles use 17px on desktop and 18px on mobile. Experience teams and locations appear together with the same body font, size, and regular body text color.
- Keep Abstract first in each paper's resource buttons, without a plus/minus icon. The dagger denotes a student or postdoc co-author. On October 26, 2026, only the [surprise-bags](https://pubsonline.informs.org/doi/10.1287/msom.2026.0294) and [multiproduct-pricing](https://pubsonline.informs.org/doi/10.1287/msom.2024.0801) abstracts were refreshed from their published journal versions.
- `site.js` enhances navigation, mobile menus, deep links, news-window sizing, and printing. The banner honors the selected section through smooth scrolling, including when short sections share the bottom scroll position; manual scrolling resumes section tracking and keeps the URL fragment in sync without adding browser history entries or jumping the page. Explicit navigation preserves exact deep links until the reader resumes scrolling. On HTTP(S), it also replaces `/index.html` in the address bar with `/`, preserving query strings and section fragments without reloading. Content, section links, abstracts, and the scrollable news list remain usable without it.
- In Tennis, clicking Iga Świątek’s name toggles her signature photo and caption inline without navigation. The name becomes a keyboard-accessible button with an expanded state; without JavaScript, the photo and caption stay visible.
- `analytics.js` uses the existing **Github Personal Page - GA4** web stream (`G-B92B2ZVMPX`, property `341965603`). It runs only on `hanshengjiang.github.io`, after URL cleanup, so local previews do not count as visits. Archived pages contain no Analytics tag. If the site moves to a custom domain, update the hostname guard.
- Section browsing sends a `section_view` event with `section_id` (for example, `research` or `teaching`) on the initial active section and whenever the navigation's active section changes, through scrolling or section links. Returning to a section counts as another view; remaining in the same section does not. Abstract deep links count toward their parent section. In GA4, create an event-scoped custom dimension named **Section** for the event parameter `section_id` under **Admin → Data display → Custom definitions**. After publishing, verify `section_view` and its parameter in Realtime; allow 24–48 hours for custom-dimension reporting. In Explore, use **Section** as rows, **Event count** as the metric, and filter **Event name** to `section_view`.
- `research.html`, `teaching.html`, `recognition.html`, and `miscellaneous.html` redirect old links to the relevant section at the clean directory URL. With JavaScript enabled, existing fragments and query strings are preserved.
- `files/`, `figures/`, and `icons/` retain the existing downloads and images. `archived/pre-one-page/` preserves the previous multi-page site and its matching stylesheet; `archived/experience.html` retains the earlier experience page. See [archive notes](archived/README.md) for the source commit and archival adjustments. Keep the four root redirect pages for existing bookmarks.

Keep section IDs and existing abstract IDs stable so bookmarks continue to work. Paper abstracts use native `<details>` and `<summary>` elements. News stays visible inside Welcome in an almost-white teal panel with square corners and a faint teal border, its own thin scrollbar, and a muted-charcoal heading that scrolls with the updates, showing three rows when space permits and every update in print. News updates use 16px, weight-300 text with smaller, equally light dates. With JavaScript, wheel and touch gestures scroll the page until the reader clicks anywhere in News or enters it with keyboard focus. The scrollbar turns muted orange when News is active; browsers supporting scrollbar thumb states use the original orange while dragging. Clicking or focusing elsewhere, or pressing Escape, restores the teal scrollbar and returns scrolling to the page; reaching a news-scroll boundary also allows the page to continue. Add new updates to the top of its single list; preserve the `news-archive` bookmark on its existing row. Teaching is followed by Experience and then Personal, with all listed courses visible in compact entries. Experience groups roles by organization, retaining team names and city, state, and country without work descriptions. Group Berkeley courses under the full school or department names. Omit role labels and use subtle spacing between course names and muted course details, without dash separators. Preserve descriptive links, heading order, image alt text, and `rel="noopener noreferrer"` on links that open a new tab.

## CV workspace

The ignored `cv/` workspace is a separate Overleaf checkout with GitHub sync still planned; local setup and PDF-publication notes are in `cv/CV.md` when present and are not included in fresh homepage clones.

## Preview and check

From this directory, run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`. Check desktop and narrow mobile widths, keyboard navigation, the menu, abstracts, news scrolling, and print preview. Confirm old links such as `research.html#bag_food` open the matching abstract. Run `node --check site.js` after JavaScript changes.

## Publish

Whenever `style.css` changes, update its `?v=` version in `index.html` in the same commit so returning visitors fetch the new stylesheet. GitHub Pages caches CSS; reusing the URL can temporarily hide changes such as the LEAN resource button's weight-300 text.

GitHub Pages is configured to deploy from the root of the `master` branch. The existing publishing configuration and Google site-verification file remain in place. Once the reviewed changes are committed locally, publish with:

```sh
git push origin master
```

Watch the repository's **pages build and deployment** workflow, then check `https://hanshengjiang.github.io/` and a legacy paper link such as `https://hanshengjiang.github.io/research.html#bag_food`. In Google Analytics, check Realtime for the existing **Github Personal Page - GA4** property after visiting the published site. Local preview deliberately sends no Analytics traffic.

Stage site files explicitly so unrelated local metadata such as `.DS_Store` is not included.
