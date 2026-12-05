# Interactive Portfolio

Software Engineering TSIS #01. A personal engineering portfolio in Kazakh, Russian and English. The static site combines an editable A* pathfinding gateway, a searchable and filterable Explorer with 10 project records, an RPG Skill Tree with 91 self-assessed skills in eight directions, a four-stage Career Roadmap, a Debug Arena with 30 challenges, a footage-based ASCII Runner and an AI Terminal.

- [Live portfolio](https://yelgeldi-portfolio.gt.tc/)
- [Public AI Terminal](https://yelgeldi-portfolio.gt.tc/ru/ai-terminal/)

## Architecture

InfinityFree serves the static HTML, CSS, JavaScript and media. The browser calls a separate Cloudflare Worker directly for authenticated AI questions. The Worker validates access and input, reserves requests through a Durable Object, selects relevant canonical public context and calls Inception Mercury 3. Local Terminal information commands are available with static hosting. Authenticated status reads the Worker without a generation request.

| Path | Purpose |
| --- | --- |
| site/ | Locale pages, shared frontend, media, .htaccess and 404 page |
| site/assets/js/gateway/, arena/, skills/, terminal/ | A*, Arena, interactive skills and Terminal modules |
| site/assets/js/project-data.js, project-explorer.js, project-query.js, roadmap.js | Project catalog and user-facing exploration and roadmap |
| backend/src/ | Worker entry, request validation, quotas, context and provider adapter |
| backend/tools/ | Deterministic public-knowledge and terminal-page generators |
| backend/tests/ | Node and native workerd suites with isolated fixtures |
| codex_tasks/tests/ | Maintained frontend regressions and synthetic or public-data test inputs |
| design/diagrams/, design/roadmap/ | Original editable PlantUML models and canonical roadmap data |

~~~
site/
  en/  kk/  ru/     Home, AI Terminal, Debug Arena and skill redirects
  assets/          Shared CSS, JavaScript and media
  .htaccess        Apache 404 mapping in the local source
backend/
  src/             Worker and Durable Object
  tests/           Node and native workerd suites
  tools/           Knowledge and Terminal generators
  wrangler.toml    Local, disabled-by-default configuration
design/
  diagrams/        Editable original models
  roadmap/         Canonical roadmap data
codex_tasks/
  tests/           Public regression harnesses
~~~

## Run locally on Windows

Use Python 3.12, Node.js 24 and npm for optional test tooling. The static frontend and Worker source import no external runtime packages. There is no project package.json or dependency lockfile. Wrangler 4.170.0 is pinned in the integration harness and invoked with npm's npx. Microsoft Edge and Playwright 1.62.1 are used by the maintained browser suite.

From the repository root in Windows CMD:

~~~cmd
py -3 -m http.server 4176 --bind 127.0.0.1 --directory site
~~~

Open http://127.0.0.1:4176/ and select a language. Keep this exact URL when testing the local Terminal backend. Stop the preview with Ctrl+C. Python serves the static files without processing Apache .htaccess rules.

In a second CMD window, from the repository root:

~~~cmd
npx --yes wrangler@4.170.0 dev --config backend\wrangler.toml --local --ip 127.0.0.1 --port 8787
~~~

The checked-in config has AI generation disabled and accepts the local preview origin. The local provider integration tests use a synthetic token and a fake loopback provider. For separately authorized generation, create an ignored backend/.dev.vars using backend/.dev.vars.example as a template. Set INCEPTION_API_KEY and DEMO_ACCESS_TOKEN from your own authorized accounts, and enable generation only in that private local configuration. A successfully reserved live request consumes quota before provider output is returned. Keep personal credentials out of frontend files, Git and logs.

## Verify the source

Commands below start from the repository root in Windows CMD. Free ports 4176 and 8788 for the harnesses and use a fresh browser session. The native suite uses temporary storage with a local mock provider. It never opens your local or production quota store.

~~~cmd
node --test backend/tests/*.test.mjs codex_tasks/tests/advanced_skill_inventory.mjs codex_tasks/tests/gateway_dynamic_unit.mjs codex_tasks/tests/arena_unit.mjs
node backend/tests/workerd-check.mjs
node --test codex_tasks/tests/gateway_dynamic_unit.mjs
py -3 -B -X utf8 backend/tools/build_knowledge.py --check
node backend/tools/build_terminal_pages.mjs --check
~~~

To run the maintained browser tests, point TSIS_PLAYWRIGHT_DIR to an existing Playwright module directory and keep the browser results outside the repository. For a standalone tool setup, these commands install only test tooling in a temporary directory:

~~~cmd
npm install --prefix "%TEMP%\tsis01-browser-tools" --no-save --no-package-lock playwright@1.62.1
set "TSIS_PLAYWRIGHT_DIR=%TEMP%\tsis01-browser-tools\node_modules\playwright"
node codex_tasks/tests/ai_terminal_browser.mjs "%TEMP%\tsis01-terminal-results"
~~~

The generator reads public project data and locale HTML, the canonical skill inventory and design/roadmap/roadmap.json. The check modes verify that the committed knowledge modules and locale Terminal pages match their sources. Run without --check only when regenerating approved changes intentionally.

| Accepted release evidence | Recorded result |
| --- | ---: |
| Node.js unit and integration tests | 116/116 |
| Native workerd tests | 7/7 |
| AI Terminal browser regressions | 10/10 |
| A* compared with independent breadth-first search | 320/320 sampled configurations |
| Hosted functional checks | 25/25 |
| Owner acceptance criteria across stages | 104/104 |

These figures identify separate populations from the accepted release. Hosted verification and human acceptance are historical release records.

## Production behavior, security and performance

The published frontend was built from these source files with host-specific substitutions for HTTPS redirection, Worker origin, Terminal CSP and cache keys. The backend and its tools are separate from the InfinityFree document root. The active release uses encrypted Worker secrets, mandatory demo authentication, an exact HTTPS CORS origin, bounded request parsing and persistent reservation limits of 1 in a rolling minute, 30 per UTC day and 50 total. The AI context is drawn from approved public portfolio records.

Maximum normal-motion cold-load transfer was 1,430,438 bytes before local optimization, 740,145 bytes afterward and 551,443 bytes during the hosted checks. The matched local reduction was 48.3%. All six optimized local and six hosted cases stayed below 768,000 bytes. The hosted figure reflects a separate delivery environment.

Eight hosted WebP files differ in bytes and decoded pixels from their source references. Their appearance passed owner review, and the source of the transformation is unresolved. The first plain HTTP request may encounter a host verification page before HTTPS. Use the HTTPS URL above. Firefox and screen-reader verification were outside the executed suite. See the [Mercury service notice](https://docs.inceptionlabs.ai/support/wind-down) for the provider lifecycle.

## Attribution and development

The ASCII Runner adapts [KoolShooters footage](https://www.pexels.com/video/side-view-of-a-man-running-at-a-track-8533913/) under the Pexels License. The retained LiDAR and vehicle-classification images are identified as AI-generated concepts. See [LICENSES.md](LICENSES.md) for attribution and rights.

ChatGPT supported planning, specifications and architectural discussion. Codex assisted implementation, debugging, tests and reviews. The student set requirements and public content boundaries, reviewed behavior, approved corrections and accepted the release.
