# Algo Archive — System Design & DSA

An interactive static website that teaches data structures, algorithms and system design, organised like a filing cabinet: drawers → folders → lesson files.

- **58 lessons** — 24 on data structures & algorithms, 34 on system design
- **Master Checklist** — a third drawer with 37 folders and 1,248 roadmap topics (programming fundamentals → staff-level system design) to tick off; 826 topics link to the lesson that covers them
- Every lesson has a **hands-on lab** (visualisers, simulators, calculators or step-through request-flow diagrams), an explanation, a complexity / trade-off cheat sheet, code, key takeaways, a quiz and a notes box
- **Progress, quiz answers and notes are saved in the browser** (`localStorage`), with backup/restore
- Responsive from phones to desktops, light and dark themes, keyboard search (`/`)
- Plain **HTML, CSS and JavaScript** — no build step, no dependencies

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Structure

```
index.html          app shell
css/styles.css      all styles
js/data.js          cabinets, folders and the first lessons
js/content-*.js     more lessons (DSA and system design)
js/roadmap.js       the 37-part master checklist
js/roadmap-links.js rules linking checklist topics to lessons
js/labs-*.js        interactive labs, including the reusable flow-diagram engine
js/app.js           routing, file tree, search, quiz and progress storage
render.yaml         Render static-site blueprint
```

## Deploy

Deployed as a Render static site: publish directory `.`, no build command.
