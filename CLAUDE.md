# rossgreer.github.io

Personal academic site for Prof. Ross Greer (UC Merced), built with Jekyll and served by GitHub Pages from `master`. Pushing to `master` publishes the site.

## Workflow

- Run `git pull` before editing. Pages are often edited from more than one machine.
- Commit straight to `master`. There are no feature branches or PRs. Commit and push only when asked.
- Commit messages start with the course, e.g. `CSE 185: move HW 3 due date to Nov 18`.
- Jekyll isn't installed locally. To check a page, strip the front matter, replace `{{ ... }}` Liquid tags, wrap the result in a bare HTML shell that links `assets/css/style.css`, and serve it with `python3 -m http.server`. Do this in a scratch folder, not the repo.

## Layout

- One page per file at the root. Each has front matter with `layout: default`, `title` and a `permalink` (courses use `/teaching/<course>/`).
- `teaching.md` lists the courses. Add a link there when you add a course page.
- `_layouts/default.html` and `_includes/` hold the shared page frame. `assets/css/style.css` holds all styles. `assets/js/` holds page scripts such as the CSE 164 project quiz.
- `.claude/settings.local.json` is tracked in git, so changes to it get committed too.

## Course pages

Course pages (`cse164.md`, `cse185.md`, `cse195.md`, `eecs270.md`) are written in HTML inside the Markdown file. Kramdown doesn't parse Markdown inside HTML blocks, so use HTML tags (`<em>`, `<strong>`, `<a>`) there, not `*...*`.

Reuse these building blocks from `style.css`:

- `.course-hero` with `.course-hero-eyebrow` (the "← Teaching" link), `h1` and `.course-hero-sub`
- `.quickfacts` > `.qf-card` (`.qf-label`, `.qf-value`, `.qf-sub`) for instructor, office hours and similar
- `nav.syllabus-nav` with `#anchor` links, matching each `<section id="..." class="syllabus-section">`
- `.staff-grid` > `.staff-card`, and `.staff-note` for callout boxes
- `.dates-grid` > `.date-item` (`.final` to highlight) for key dates
- `.schedule-scroll` > `table.schedule-table`, with `td.sch-date` and `.sch-off` for days with no class
- `.grade-breakdown` > `.grade-row` (`.grade-label`, `.grade-bar` > `.grade-fill` with `width:N%`, `.grade-pct`), with `.bonus` / `.bonus-fill` for extra credit, plus `.grade-scale`
- `details.policy` / `details.faq` / `details.term` for collapsible sections (`details.term` holds the per-semester reading schedules on CSE 195)
- `ul.paper-list` > `li.paper-item` (`.paper-meta` date, `.paper-title`, `.paper-presenter`) for paper presentation schedules
- `.reading-unit` (`.reading-unit-title`, `.reading-unit-num`) for the CSE 164 per-unit reading list
- `.clean-list` for ordinary bulleted or numbered lists, `.muted` for secondary text

Use HTML entities for typography (`&ndash;`, `&mdash;`, `&rsquo;`, `&amp;`, `et&nbsp;al.`). If a script splits text on `;`, entities like `&amp;` will break.

When a course page gets syllabus text from a PDF, the link URLs are usually missing. Ask for them rather than guessing.

## CSE 195 / EECS 295 reading schedules

The newest semester goes first under `#schedules`, as its own `<details class="term">`. All semesters start collapsed. Add dates with `.paper-meta` once they're known.
