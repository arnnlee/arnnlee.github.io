# Design proposals for arnnlee.com

These mockups are **design proposals only**. They are not meant to be merged as the live site.

The current GitHub Pages files (`index.html`, `css/`, `images/`, `CNAME`) are unchanged.

## Preview

Open `design-options/index.html` in a browser, or serve the repo root:

```bash
python3 -m http.server 8080
```

Then visit:

- Gallery: http://localhost:8080/design-options/
- Option A — Folio: http://localhost:8080/design-options/option-a/
- Option B — Signal: http://localhost:8080/design-options/option-b/
- Option C — Hearth: http://localhost:8080/design-options/option-c/

Each mockup is static HTML/CSS with a small theme script. No build step. GitHub Pages compatible.

## Content sources

- Current site: name, portrait, tagline, LinkedIn, GitHub
- This repository’s history: earlier titles, Towson University bio, Washington, DC / Los Angeles / Anaheim locations
- Request brief: Director of Engineering, AI product engineering, previously Hulu and Disney, Ashburn / Northern Virginia
- Public GitHub profile README: Ashburn, VA

No projects, metrics, current employer, or resume were invented. Those gaps are listed in the pull request.

## Suggested final stack

Stay static for GitHub Pages. Plain HTML/CSS is enough for a personal homepage. If the rebuild grows (writing, case studies), Astro or Eleventy can still emit static files.
