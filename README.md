# Software Engineering — TSIS #01

This local project is Yelgeldi Zhumagali's multilingual engineering portfolio. It presents education, selected learning, seven projects, a reported achievement and future career goals. The approved concept uses two clearly labeled AI-generated illustrations.

## Run locally

From this directory, serve only the static website:

```powershell
py -3 -m http.server 4176 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:4176/`, then choose Kazakh, Russian or English. Stop the server with Ctrl+C. Python is only a local static preview tool. The website uses no build step and has no package dependencies.

## Architecture

- `site/index.html` gives visitors a language choice. Edit Kazakh, Russian and English page copy in `site/kk/index.html`, `site/ru/index.html` and `site/en/index.html` respectively. Keep the six section IDs consistent across the UTF-8 documents.
- Edit shared styles in `site/assets/css/site.css` and the optional language-navigation enhancement in `site/assets/js/navigation.js`. The pages share WebP artwork. Native links, section fragments and section-local language choices work without JavaScript.
- `site/404.html` provides a recovery page. The planned Apache error mapping applies when the site is hosted at the domain root. Python's preview server does not read the Apache directive.
- `design/diagrams/` contains editable PlantUML models. See [asset provenance](LICENSES.md) for source and usage status.

## Development state

Task #06A records the approved trilingual copy and local quality checks. A participant in an anonymous usability session completed six tasks independently. The full T-08 remains open pending participant-observed route measurements. Remaining browser and hosted checks are pending. For a future approved InfinityFree release, upload the contents of `site/` directly into the selected domain's `htdocs/`, then verify HTTPS, direct locale URLs, essential assets, and the hosted 404 behavior.
