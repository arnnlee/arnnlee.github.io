# Design proposals for arnnlee.com

These mockups are **design proposals only**. They are not meant to be merged as the live site.

The current GitHub Pages files (`index.html`, `css/`, `images/`, `CNAME`) are unchanged.

## Current direction

Aaron rejected the first three portfolio mockups. The active concepts are motion-forward:

- `concept-1/` Lattice — WebGL cursor field and scroll-pinned career journey
- `concept-2/` Shell — interactive terminal and command palette
- `concept-3/` Chapters — kinetic type and scroll-driven career chapters

`option-a/`, `option-b/`, and `option-c/` are the rejected first round.

## Preview

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080/design-options/

## Content

Source of truth is Aaron’s December 2026 resume. Public contact is email, LinkedIn, and GitHub. Phone number is not published. No portrait is required.

## Stack

Static HTML/CSS/JS. Concept 3 loads GSAP from a CDN. All three can be served from GitHub Pages with no build step. A later production build could vendor those libraries.
