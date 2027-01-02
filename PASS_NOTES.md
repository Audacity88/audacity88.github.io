# Pass notes

## Pass 1: Scaffold and content, 2026-10-29

Created a static Astro 7.4.4 site with TypeScript, plain CSS, all requested sections, and the ranked eight-project grid. Added editable project, experience, and upstream PR JSON files with build-time validation and a data editing guide. Added system-aware light and dark themes with a persistent toggle, responsive layouts, keyboard focus states, a skip link, and reduced-motion support. The resume link appears only when `public/resume.pdf` exists.

Kept the supplied project verification states, hid null demo links, labeled empty media slots, identified the video plugin as a credited MIT-licensed port, and kept client names behind approval placeholders. The merged-PR count remains internal with `display: false`; it never enters generated page content. Recorded the task's local-only and content rules in `AGENTS.md`.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- `npm install --cache /private/tmp/dan-portfolio-npm-cache` passed, with zero reported vulnerabilities. The initial plain install could not write the existing user cache; no cache permissions were changed.
- `PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Generated canonical and asset paths used the site root.
- Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Static output is in `dist/`, configured for `/portfolio/`.
- Inspected generated markup for the default canonical, favicon, and CSS paths, project statuses, demo links, and hidden resume link. Found no client placeholder, private repository link, or merged-PR total in `dist/`. `git diff --check` passed.

Still pending: browser and phone visual review, interactive theme verification, individual project builds and demo flows, iOS device verification, genuine screenshots or video, an approved resume, and approved client details or additional experience facts. The portfolio build does not verify the projects. All changes remain local; nothing was committed, pushed, or deployed.

## Pass 2: Design polish, 2026-10-29

Added a warm light palette and an ink dark palette with cobalt/periwinkle accents, larger system typography, an italic serif accent, more space between sections, and coordinated abstract SVG illustrations. Polished featured project cards, technology chips, verification badges, buttons, link states, contact section, and footer. Kept mobile section navigation visible, with 44px-tall controls. Added brief entrance motion and hover transitions that respect reduced-motion preferences. No external fonts or new dependencies.

Re-read `facts.md` and reconciled every experience entry and rendered experience claim. Added `reviewStatus: needs-dan-ok`, the employer approval flag, and the client approval placeholder with its neutral `publicFallback`. Clarified demo/pilot and not-shipped wording, the team role on Flying Colors, and the solo role on Civics Time Machine. Added the approved prompt-cache comparison. Updated the data guide and recorded the required per-pass facts check in `AGENTS.md`. Preserved the project seeds, verification states, hidden null demo links, and hidden merged-PR count.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints.
- Inspected static output for eight project cards and badges, unique IDs, working section-anchor targets, approval flags, and local stylesheet assets. No hidden PR total, client placeholder/name, or private links appeared in output.
- Executed the built theme scripts with a mocked DOM and storage. Checked auto/light/dark cycling, persisted choices on reload, invalid stored values, accessible button labels, and unavailable storage.
- Calculated text contrast for the main palette pairs. Minimum checked ratios were 5.02:1 in light mode and 6.49:1 in dark mode. This does not replace a browser accessibility audit.
- `git diff --check` passed. Static HTML, CSS, and favicon total about 38 KB uncompressed.

Browser visual and interactive review remains pending: computer-use access to Chrome was not approved. Responsive layout and reduced-motion behavior were checked in source only. Individual project builds, demo flows, iOS behavior, genuine media, and publication approvals remain pending. All changes are local; nothing was committed, pushed, or deployed.

## Pass 3: Responsive and accessibility audit, 2026-10-29

Reserved the theme control's space before JavaScript reveals it. Fixed skip-link hover contrast, enlarged the contact-email and explore-work targets to at least 44px tall, and excluded decorative SVGs from keyboard focus. Added screen-reader text so the prompt-cache comparison reads "From 81.8% to 93.1%".

Re-read `facts.md` and the untested triage. Reconciled `experience.json` and every rendered experience claim. No content corrections were needed. Employer and client approval flags, neutral partner wording, team and solo roles, and explicit demo/pilot rather than production wording remain intact. Preserved project verification states, hidden null demo links, empty media slots, and the hidden PR total.

Validation ran on `Mac-mini.local` in `/Users/natalie/Development/portfolio`. Used installed headless Chrome with a temporary profile and Node scripts over the Chrome DevTools Protocol against `http://127.0.0.1:4321/portfolio/`:

- Checked all components in CSS and reviewed full-page captures at 360, 768, and 1280px in both light and dark themes. Browser measurements found no horizontal overflow in any of the six combinations. Mobile navigation stays visible, so there is no collapsed menu or menu-toggle interaction.
- Checked `lang="en"`, header/main/footer landmarks, navigation labels, one H1, heading order, unique IDs, and section-anchor targets. All passed. There are no raster images to audit for alt text. All four decorative SVGs are hidden from assistive technology and have `focusable="false"`; future project images still require alt text and declared dimensions.
- Tabbed through all 35 links and buttons in each combination. All were reachable with a visible 2px focus outline. Activated the skip link and four section links with the keyboard at each width. The skip link focused `main`.
- Calculated contrast from computed text colors and ancestor backgrounds, including gradient endpoint colors and the featured-label pseudo-element. The minimum was 5.02:1 in light mode and 6.49:1 in dark mode, above WCAG AA text thresholds. Also checked the focused skip link with pointer hover in both themes.
- Used Enter and Space to cycle the theme control at each width. Checked accessible labels, persistence after reload, live system preference changes, explicit overrides, invalid stored values, and unavailable storage. All passed.
- Verified reduced motion disables entrance animations, transitions, and smooth scrolling. Normal entrance motion remains available. Compared header, navigation, and hero geometry with JavaScript disabled and enabled at each width; revealing the theme control moved none of them. The six measured page loads recorded zero cumulative layout shift.
- Inspected Chrome's accessibility tree for the cache comparison's spoken direction. Generated markup retained eight project cards and omitted client placeholders, private links, and the PR total.
- Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. `git diff --check` passed.

Temporary audit scripts, JSON results, and page captures are in `/private/tmp/dan-portfolio-audit/`. No dependencies or project screenshots were added. Axe was unavailable offline, and its registry request timed out, so no axe result is claimed. This audit does not establish full WCAG conformance; VoiceOver, physical phones, and other browser engines remain untested. Individual projects and demo flows remain unverified. Nothing was committed, pushed, or deployed.

## Pass 4: Performance and SEO, 2026-10-29

Inlined the stylesheet, retained the tiny theme scripts and JavaScript-free navigation, and minified the SVG favicon. Added configurable `PUBLIC_SITE_URL` alongside `PUBLIC_BASE_PATH`, complete Open Graph and Twitter metadata, a text-only 1200 × 630 PNG social card with an SVG source and `npm run generate:og` helper, static `robots.txt` and `sitemap.xml`, and a custom noindex 404 page. Fixed shared navigation to return to home-page sections from the 404. No new dependencies.

Re-read `facts.md` and the untested triage, then reconciled `experience.json` and all rendered experience copy. No experience corrections were needed; approval flags, neutral partner wording, team/solo roles, and explicit demo/pilot rather than production wording remain intact. Applied the newly approved `750+ merged pull requests` label, linked to the upstream search. Updated the data schema, editing guide, and `AGENTS.md` to replace the obsolete hidden-count rule. The exact internal total stays out of markup. Project verification states and null demo links remain unchanged.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- `PUBLIC_SITE_URL=https://portfolio.example PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Verified canonical, social image, favicon, sitemap, robots, and 404 navigation with this alternate origin and root base.
- Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Restored the default origin and `/portfolio/` base. Static checks passed for metadata, sitemap exclusion of the 404, approval fallbacks, project states, and the approved count label. `git diff --check` passed.
- The home HTML is 38,686 bytes, or 10,135 bytes with local gzip compression. It contains 941 bytes of inline JavaScript and 15,673 bytes of inline CSS, with no external scripts, stylesheets, fonts, or hydration runtime. The favicon is 264 bytes. The metadata-only PNG is 31,667 bytes; visually inspected it after correcting an initial renderer that omitted text.
- Headless Chrome against `npm run preview` at 360px and 1280px found no horizontal overflow or runtime exceptions, working theme persistence, and zero measured CLS. Unthrottled local LCP samples were 100ms and 28ms respectively. These are local samples, not Lighthouse scores or field measurements. Normal home visits requested only the document and favicon.
- Verified missing URLs return HTTP 404 with the custom page, `noindex`, no canonical, and correct home/section links. Stopped the preview server started for this pass, PID 99931, and closed the isolated audit browser; confirmed their ports were released.

Lighthouse was not installed or cached. `npx --offline --cache /private/tmp/dan-portfolio-npm-cache lighthouse --version` returned `ENOTCACHED`; the online download choice was still pending. No Lighthouse scores or 95+ result are claimed. Audit results and captures are in `/private/tmp/portfolio-pass4-*`.

Before any separately approved publication, a subpath host needs an origin-root `robots.txt` pointing to the subpath sitemap and must serve `404.html` with status 404. Individual project builds, demos, physical phones, and production hosting remain unverified. All changes are local; nothing was committed, pushed, or deployed.

## Pass 5: README and deployment preparation, 2026-10-29

Expanded `README.md` with the site purpose, stack, Node 24 setup, local commands, project fields, evidence required before changing a project to `verified`, demo-link handling, open-source editing rules, experience approvals, base-path configuration, and deployment instructions. Retained the resume and social-card instructions.

Added `.github/workflows/ci.yml` to run `npm ci` and `npm run build` on `pull_request` with read-only repository permissions. Added `.github/workflows/deploy.yml` with only `workflow_dispatch`, an explicit comment that Pages is not enabled and push triggers await Dan's publishing approval, and `configure-pages` automatic enablement set to false. The build reads Pages origin/base metadata, checks and builds the site, and uploads `dist/`. A dependent job deploys through the `github-pages` environment with Pages write and OIDC permissions. No dependencies changed.

Re-read `facts.md` and the untested triage, then reconciled `experience.json` and all rendered experience copy. No experience corrections were needed. Employer/client approval flags, neutral partner fallback, team/solo roles, and explicit demo/pilot and not-shipped wording remain intact. Project states, null demo links, and the approved linked `750+ merged pull requests` label remain intact.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints, using the installed Node v23.5.0 and npm 11.6.2. The new remote workflows select Node 24; that runner has not been exercised.
- Parsed both workflow files with the installed YAML parser and checked unique keys, exact event triggers, install/build commands, Node selection, disabled Pages enablement, artifact path, job dependency, environment, and permissions. README relative file links resolved.
- Inspected built HTML for neutral client fallbacks, explicit pilot wording, team/solo attribution, unchanged project verification badges, hidden null demo links, and the approved count linked to the upstream search. The client name, placeholder, and exact internal total are absent.
- `git diff --check` passed.

Remote Actions, clean `npm ci` installation, Node 24 execution, and deployment remain untested. Existing dependencies sufficed for local validation. No workflows were dispatched, Pages settings were not changed, and nothing was committed, pushed, or deployed. Individual project builds and demo flows remain unverified.

## Pass 6: Content, data tests, and project details, 2026-10-29

Completed refinement items **a, b, and c**:

- **a:** Re-read `facts.md` and the untested triage, then checked public copy and `experience.json`. Approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording match the facts. Tightened the hero to describe working pilots and agent infrastructure; removed the video plugin's historical CI claim from public copy. The approved linked `750+ merged pull requests` label appears once on the home page. No private links, client placeholders, disallowed student count, or exact internal PR total appear in generated HTML.
- **b:** Added four dependency-free Node tests behind `npm test` for all JSON data shapes, required fields, statuses, HTTPS demo/GitHub URLs, approval flags, count rules, and prohibited links. CI runs them before the build. Updated the editing guides. No dependencies changed.
- **c:** Generated eight `/projects/<id>/` pages from `projects.json`, with descriptions, technologies, links, shared status badges, and a required public `verificationNote`. Cards link to the pages; the sitemap includes them. Internal editing notes stay private. Preserved all project statuses and hidden null demo links.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- `npm test` passed all four tests. Twelve malformed-data fixtures in a temporary copy were rejected, including invalid states, URLs, approval flags, missing fields, and prohibited encoded links.
- `PUBLIC_SITE_URL=https://portfolio.example PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. The final default `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Both base configurations passed static checks for 136 local links, fragment targets, ten HTML pages, eight detail pages, nine sitemap URLs, canonical URLs, experience copy, and privacy rules. Parsed CI YAML and confirmed install/test/build order and read-only permissions. `git diff --check` passed.
- Headless Chrome over CDP checked home and every detail page at 360/768/1280px in light and dark mode, 54 combinations. No horizontal overflow or console/runtime errors. Card/return navigation, theme persistence across pages and reload, and missing-project HTTP 404 passed. Inspected detail-page captures at all three widths in both themes, plus the updated cards. Temporary scripts, captures, and results are in `/private/tmp/portfolio-refinement-qa/`; none were added to the repo.
- Stopped the preview listener PID 21994 and isolated Chrome PID 24580. The npm launcher PID 21959 had already exited. Confirmed ports 4326 and 9346 were released.

Individual project builds, demo flows, genuine media, physical devices, other browser engines, remote CI, clean installation, and Node 24 execution remain unverified. This portfolio build changes no project verification state. All work remains local; nothing was committed, pushed, or deployed.

## Pass 7: Hiring copy, print summary, and link checks, 2026-10-29

Completed refinement items **e, f, and g**:

- **e:** Made the hero explicit about AI agents and developer tools, brought ZeroClaw code ownership into the introduction, and put Dan's review and testing process first in About. Replaced vague open-source headings with the work itself. Fixed the alignment of the two current-work links on phones.
- **f:** Added a print stylesheet with a two-page home summary and compact project detail layouts. Kept every project title and status badge, experience, education, and contact details. Removed decorative graphics and controls from print. Print review caught and fixed joined heading words and Letter pagination overflow.
- **g:** Added a dependency-free `npm run check:links` command and included it at the end of `npm run build`, so existing CI and deployment build steps also run it. It checks built local href/src references, fragments, social images, sitemap entries, and manifest URLs against the built canonical origin and base. Added root/subpath fixtures that reject missing pages, assets, fragments, and incorrect manifest paths. Added a generated manifest that uses the configured base and existing SVG favicon. Documented the commands and print settings.

Re-read `facts.md` and the untested triage. Reconciled `experience.json` and all rendered experience copy. Employer/client approval flags, neutral partner fallback, team/solo attribution, and explicit demo/pilot and not-production wording match the brief. No experience data changes were needed. The approved linked `750+ merged pull requests` label appears once on the home page. Built-copy checks found no client placeholder/name, prohibited links, disallowed student count, or exact internal PR total. Project statuses and demo links remain unchanged.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- `npm test` passed all five tests. `PUBLIC_SITE_URL=https://portfolio.example PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Both base configurations passed 179 local-reference checks across ten HTML pages. `git diff --check` passed. No dependencies changed.
- Used `npm run preview -- --host 127.0.0.1 --port 4337` and isolated headless Chrome over CDP. Checked home and all eight project pages at 360/768/1280px in light and dark, 54 combinations. No horizontal overflow, broken images, or console/runtime errors. Card/return navigation, theme persistence across pages and reload, manifest URLs, and missing-project HTTP 404 with noindex and base-correct return links passed. Inspected updated hero captures and the mobile alignment fix.
- Printed from the dark theme at 100% scale with browser headers/footers disabled. Home output is two pages on both A4 and Letter; the swift-ship detail is one Letter page. Rendered QA PDFs with macOS PDFKit because Poppler was unavailable, and visually inspected the pages for spacing and clipping. Temporary scripts, captures, PDFs, and results are under `/private/tmp/portfolio-pass7-qa/`; none were added to the repo.
- Stopped exactly preview PID `34453` and isolated Chrome PID `34553`. Confirmed ports 4337 and 9347 were released.

Project builds and demo flows, physical devices and printers, other browser engines, remote CI, clean installation, and Node 24 execution remain unverified. The link checker checks static local output, not external service availability. Nothing was committed, pushed, or deployed, and no GitHub or Pages settings changed.

## Pass 8: Verified project update and refinement, 2026-10-30

verified-projects applied

Replaced the project list with the six approved entries in the supplied order. Removed the excluded iOS project and the duplicate ZeroClaw project card; ZeroClaw remains in open source and experience with the approved linked total. Added dated, scoped verification text, honest build/test badges, a full-width Eyrie flagship, and detail-page capture galleries. Added only the five approved genuine captures as responsive WebP files, without cropping or content edits. Captions identify empty first-run screens and the public sign-in page. swift-ship's link says "Live sign-in page"; ChatGenius has no demo link. codex-skills and Tono4 remain pending.

Verified all six repository URLs with read-only `gh repo view <owner/name> --json url`. Re-read facts.md and reconciled experience.json and all rendered experience copy; approval flags, neutral client fallback, team/solo roles, and explicit demo/pilot and not-production wording remain correct. Updated AGENTS.md and the data guides to remove superseded seeds and preserve the supplied verification rules.

Completed refinement items **d and h**:

- **d:** Used Playwright with installed Chrome against `npm run preview -- --host 127.0.0.1 --port 4338`. Captured home, project cards, Eyrie galleries, and swift-ship details at 360/768/1280px in light and dark under `/private/tmp/portfolio-qa/`, which is `/tmp/portfolio-qa` on this host. Inspected all six card captures and representative galleries. Removed the oversized swift-ship card preview after visual review; its genuine capture remains on its detail page. Kept the flagship preview on home. Preserved the MIT-port credit in the printable card copy. The print summary still fits two pages on A4 and Letter, with Letter pages visually inspected.
- **h:** Added documented `npm run project:verify -- <id> --demo <url> --verification "Checks completed"`, with optional limitation, badge, and demo-label arguments. The helper records maintainer evidence and the date, sets verified status and the HTTPS demo link, and preserves other projects. It requires evidence and rejects unknown IDs, credentials, HTTP URLs, and prohibited project links before writing. It does not run remote checks or prove project behavior. Added a focused test for those safeguards and sign-in-label preservation, plus a CLI smoke in a temporary copy. Real project data was not changed by helper tests.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- `npm test` passed all six tests. `PUBLIC_SITE_URL=https://portfolio.example PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints; its link checker passed 155 local references across eight HTML pages. `git diff --check` passed. No repository dependencies changed. Playwright was installed only in `/private/tmp/portfolio-playwright/`, with no browser download.
- Extended data checks for dated verification evidence, status/demo labels, image dimensions, captions, and both image assets. All ten responsive WebP files total 228,502 bytes, converted only from the five approved PNGs. No image content was cropped or retouched.

Project build and test evidence comes from the supplied Eyrie report dated Oct 29, 2026. This pass verified the portfolio, repository URL resolution, and supplied media, not the projects themselves. swift-ship authenticated workflows, ChatGenius backend/live flows, codex-skills native test failures, Tono4 simulator/device behavior, physical phones, other browser engines, remote CI, clean installation, and Node 24 execution remain outside this validation. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.


Final Playwright run passed all 42 page/width/theme combinations with no horizontal overflow, broken images, console errors, or runtime exceptions. Card/detail navigation, theme persistence across pages and reload, the approved count/link, client fallback, and missing-project HTTP 404 passed. Final screenshots were inspected at all three widths in both themes. Stopped exactly preview listener PID `61073`, confirmed port 4338 was released, and closed Playwright's isolated browser. The npm launcher was PID `61043`; Astro detached the preview listener. QA files remain only in `/private/tmp/portfolio-qa/`.

## Pass 9: Content exclusions and current-output QA, 2026-10-30

Confirmed that Pass 8 already records "verified-projects applied". All refinement items a through h were previously completed. Rechecked **a and b** for this pass and fixed the remaining exclusion-policy gaps.

Removed excluded references from the verification helper and its fixtures. Extended the permitted data-test guard to cover project IDs and every project text field. Added a repository text check for source files, guides, and pass notes, with literal guard patterns confined to the permitted test file. Existing CI runs these checks through `npm test`. Recorded the content-exclusion rule in `AGENTS.md`. Updated both editing guides to distinguish the helper's URL checks from the full content checks in `npm test`.

Re-read `facts.md`, the untested triage, the verified project list, and the supplied support-desk README. Reconciled `experience.json` and every rendered experience claim. No biographical or experience corrections were needed. Employer and client approval flags, neutral partner wording, team and solo roles, and explicit demo or pilot rather than production wording remain correct. Preserved the six approved projects, supplied images, evidence limits, pending statuses, hidden null demo links, credited-port attribution, and sign-in-only label.

Validation on `Mac-mini.local`, working directory `/Users/natalie/Development/portfolio`:

- `npm test` passed all seven tests, including the new repository content check.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link checker passed 155 local references across eight HTML pages.
- Checked the built HTML against the current data. All six detail pages contain their descriptions, verification summaries, limitations, and repository links. The home page contains every experience summary and highlight, the neutral client fallback, and exactly one approved linked merged-PR label. Client placeholders and the internal total are absent from rendered text.
- `git diff --check` passed. No dependencies, project evidence, media, or visual layouts changed.

Browser screenshots and external project checks were not repeated for these policy, test, and documentation changes. Pass 8's project evidence remains a supplied report dated Oct 29, 2026, not a result of this portfolio build. Authenticated workflows, native test failures, simulator and device behavior, remote CI, and production hosting retain their recorded validation limits. All changes remain local; nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 10: Current content and browser QA, 2026-10-30

Confirmed that "verified-projects applied" is already recorded and refinement items a through h were completed in earlier passes. Rechecked **a, d, and g** against the current checkout. No source, content, data, dependency, or layout changes were needed; this pass adds the current validation record only.

Re-read facts.md, the untested triage, and v2/verified-projects.md. Reconciled experience.json and all rendered experience copy. Employer/client approval flags, the neutral partner fallback, team/solo attribution, and explicit demo/pilot and not-production wording still match the facts. Preserved the exact six-project list and order, approved genuine captures, scoped verification evidence, pending statuses, null demo links, credited-port attribution, and sign-in-only label. The approved merged-PR label appears once on home and links to the supplied upstream search. Exclusion checks pass.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- `npm test` passed all seven tests. `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link checker passed 155 local references across eight HTML pages.
- Ran `npm run preview -- --host 127.0.0.1 --port 4339`, listener PID 73049. Playwright used installed Chrome in an isolated profile against localhost. The sandboxed browser launch aborted; the authorized retry outside the sandbox succeeded. No packages or browsers were downloaded.
- All 42 home/detail-page combinations at 360/768/1280px in light and dark passed with no horizontal overflow, broken images, console errors, or runtime exceptions. Card/detail return navigation, saved theme across pages and reload, flagship width, sign-in-only label, hidden ChatGenius demo, approved count/link, neutral client fallback, and missing-project HTTP 404 with noindex passed.
- Captures and JSON results are only in /private/tmp/portfolio-qa/pass10/, equivalent to /tmp/portfolio-qa/pass10/ on this host. Visually inspected project-card captures at every requested width and theme, plus the mobile dark Eyrie gallery. No spacing, clipping, or alignment fixes were needed.
- Closed the isolated browser and stopped exactly preview PID 73049. No unrelated process was stopped.

Project verification remains the supplied report dated Oct 29, 2026. Authenticated service workflows, native-test failures, simulator/device behavior, physical phones, other browser engines, remote CI, and production hosting retain their earlier validation limits. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 11: Project case studies, 2026-10-30

deep item 1 done

Added a short case study to each of the six project detail pages, with the problem, Dan's contribution, architecture, reported verification, and remaining limits. Used only v2/verified-projects.md and the corresponding local project reports and READMEs under /Users/dan/portfolio-triage/. Stored file and section references in caseStudy.sourceNotes, which are never rendered. The shared page attributes verification to Eyrie's dated report. Existing project order, statuses, evidence, demo links, and approved captures remain unchanged.

The copy preserves the video tool's credited MIT-port attribution and Tono4's upstream foundation. It explains swift-ship's sign-in-only link, skipped build checks and failing standalone checks, ChatGenius's separate vector-retrieval package and frontend-only test evidence, codex-skills' native schema incompatibility, and Tono4's failed simulator build. No claims of users, adoption, or production outcomes were added.

Extended the existing data schema and data test to require complete case-study fields and source references. Documented editing and sourcing in src/data/README.md and AGENTS.md. Re-read facts.md and reconciled experience.json and all rendered experience copy. No experience corrections were needed; approval flags, neutral client fallback, team/solo attribution, and demo/pilot and not-production wording remain correct.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- `npm test` passed all seven tests, including project text and repository exclusion checks.
- Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link checker passed 155 local references across eight HTML pages.
- Inspected generated HTML for all six complete case studies, original verification copy, unique heading IDs, one H1 per page, repository/demo links, and absence of internal source paths. Compared project data against HEAD to confirm existing project fields were preserved. Home checks passed for all experience copy, neutral partner wording, and exactly one approved linked merged-PR label.
- `git diff --check` passed. No dependencies, CSS, media, or client JavaScript were added.

Project build and test results remain Eyrie's October 29 evidence; they were not repeated in this portfolio pass. Browser visual, axe, and Lighthouse rounds were not run. Authenticated services, native integrations, and physical-device behavior retain the stated limits. All changes remain local; nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 12: Architecture diagrams, 2026-10-30

deep item 2 done

Added simplified inline SVG diagrams to the Eyrie and swift-ship detail pages. Eyrie's diagram follows the embedded React dashboard, local Go server, discovery and adapter interface, and framework runtimes. Its description distinguishes local JSON stores from the ZeroClaw adapter's SQLite history access. swift-ship's diagram follows the main AI route through Next.js and Supabase Edge Functions to OpenAI and document retrieval. It identifies the separate application paths and retains the sign-in-only and unverified-workflow limits.

Traced the diagrams through read-only source inspection in the two project checkouts. Recorded files and symbols in caseStudy.sourceNotes. Added shared rendering, optional build-time data validation, SVG titles and descriptions, visible text explanations, theme-aware colors, and phone and print layouts. No new dependencies, images, or client JavaScript. Existing project fields, verification evidence, statuses, and demo links are unchanged.

Re-read facts.md, the untested triage, and verified-projects.md. Reconciled experience.json and all rendered experience copy. No corrections were needed. Approval flags, neutral client fallback, team and solo roles, demo/pilot and not-production wording, and the single approved linked merged-PR total remain correct.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- `npm test` passed all seven tests, including content exclusions. Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints; 155 local references passed across eight HTML pages. `git diff --check` passed.
- Playwright with installed Chrome checked both updated pages at 360/768/1280px in light and dark, twelve combinations. No horizontal overflow, clipped SVG text, console errors, or runtime exceptions. SVG accessible names and descriptions resolve. Reviewed mobile, tablet, desktop, and print captures; print diagram labels remain above 8pt. A Chrome element-capture artifact disappeared with a taller capture viewport; normal viewport captures showed no overlay.
- QA captures and results remain only in /private/tmp/portfolio-qa/pass12/. The isolated browsers are closed. Stopped exactly preview PID 92691 and verified port 4340 was released. Browser launch and preview shutdown required sandbox escalation.

The diagrams describe selected source paths, not verified runtime behavior. Project evidence remains Eyrie's October 29 report. Full-site visual, axe, Lighthouse, physical-device, and remote checks remain for their respective passes. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 13: Hidden records and open-source explanations, 2026-10-30

hidden placeholders added

Added the two reserved draft records with `hidden: true` and empty or null content fields. The shared public project export excludes them before cards, static routes, sitemap entries, and page metadata are generated. The social card remains a static approved asset with no project-data input. The verification helper refuses hidden records. Added a generated-output guard to the build's link check, covering hidden titles, IDs, paths, HTML, sitemap, metadata, and serialized text. Tests require the exact two empty placeholders, preserve the six public projects in their approved order, reject content or visibility changes, and check the actual built output. Updated AGENTS.md and the editing guide to preserve this policy without repeating the reserved names outside their allowed files.

deep item 3 done

Added three short problem-and-fix explanations to the linked ZeroClaw cards in `opensource.json`. Read PRs #10801, #11725, and #11617 directly with `gh pr view <number> -R zeroclaw-labs/zeroclaw --json title,body,mergedAt,additions,deletions`. Their returned merge dates match the existing data. The copy explains notification-lag recovery without cancelling running turns, next-step steering delivery, and closing the late-message race. It preserves reconnect cancellation behavior, the long-tool-call limit, and the client's ordinary-prompt fallback. No adoption, user, or production metrics were added. The other PR cards and the approved linked total remain unchanged.

Re-read facts.md, the untested triage, and verified-projects.md. Reconciled experience.json and all rendered experience copy. No experience corrections were needed. Employer and client approval flags, the neutral partner fallback, team and solo roles, and explicit demo/pilot and not-production wording remain correct. Existing public project content, verification evidence, links, and approved captures are unchanged.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- `npm test` passed all ten tests, including malformed hidden-record fixtures, generated-output leak fixtures, verification-helper refusal, and the built-output exclusions.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Only the six public project detail pages were generated. The output guard and all 155 local-reference checks passed across eight HTML pages. `git diff --check` passed. No dependencies or media were added.
- Ran `npm run preview -- --host 127.0.0.1 --port 4341`, listener PID 14074. Playwright with installed Chrome checked the updated home section at 360/768/1280px in light and dark, six combinations. All three explanations match their data and source links, with no horizontal overflow, clipped paragraphs, console errors, or runtime exceptions. Reviewed all six final viewport captures. An element-capture artifact was absent from normal viewport captures; the skip link's bounds remained above the viewport when unfocused.
- Browser checks confirmed both hidden project URLs return 404 with no hidden content, six public cards remain, every experience summary and highlight is present, client placeholders are absent, and the approved linked total appears exactly once. Captures, the audit script, and results remain only in /private/tmp/portfolio-qa/pass13/, equivalent to /tmp/portfolio-qa/pass13/ on this host.
- Closed the isolated browser, stopped exactly preview PID 14074, and confirmed port 4341 was released. Browser launch and preview shutdown required sandbox escalation.

This pass verified the portfolio output and read merged PR descriptions; it did not rerun ZeroClaw or project tests. The full-site visual, axe, and Lighthouse rounds remain pending, starting with deep item 4. Existing authenticated-service, native-test, device, remote-CI, and hosting limits remain. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 14: Full-site visual QA, 2026-10-30

deep item 4 done

Tightened the hero's spacing and replaced its repeated subtitle with the approved brief-to-pilot theme. Gave Eyrie's flagship card a larger title and a restrained accent border. Stacked its content and genuine first-run capture through tablet widths so the image is easier to inspect. Fixed the mobile card's inherited center alignment, the detached period in the footer wordmark, and the doubled top border on the 404 page. No dependencies, media, or client JavaScript were added.

Re-read facts.md, the untested triage, and verified-projects.md. Reconciled experience.json and all rendered experience copy. No experience corrections were needed. Approval flags, neutral client wording, team and solo attribution, demo/pilot and not-production wording, the approved linked merged-PR label, public project order, verification limits, and hidden-record exclusions remain intact.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. All 155 local references across eight HTML pages passed, including the generated-output exclusion guard. `npm test` passed all ten tests. `git diff --check` passed.
- Ran `npm run preview -- --host 127.0.0.1 --port 4342`, listener PID 19238. Playwright used installed Chrome with isolated profiles. Captured and visually reviewed home, all six detail pages, and the custom 404 at 360/768/1280px in light and dark, 48 combinations. Reviewed full-page captures as tiles and inspected normal viewport captures of the hero and flagship card. All captures were refreshed after the final layout change.
- All 48 combinations passed browser checks for horizontal overflow, off-screen content, clipped text, broken images, overlapping controls, header alignment, and unexpected console/runtime errors. Ten additional home-page checks at 320/760/761/960/961px in both themes passed the responsive card transition and mobile alignment checks.
- Theme choice persisted across reload and navigation; returning to system mode passed. Card/detail return navigation, six public cards, missing-page HTTP 404 and noindex, hidden-route 404 responses with no hidden content, experience text, neutral client fallback, and exactly one approved linked total passed.
- Captures, audit scripts, and JSON results remain only in /private/tmp/portfolio-qa/pass14/, equivalent to /tmp/portfolio-qa/pass14/ on this host. No packages or browsers were downloaded. Closed the isolated browsers, stopped exactly preview PID 19238, and confirmed its listener was gone. Browser launch and preview shutdown required sandbox escalation.

This was a local Chrome visual review. Axe and Lighthouse remain for their respective passes, starting with deep item 5. It does not verify physical phones, other browser engines, project runtime behavior, authenticated workflows, remote CI, or production hosting. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 15: Accessibility round 2, 2026-10-30

deep item 5 done

Fixed the shared theme button's accessible name. Its visible Auto label previously conflicted with the word system in its accessible name, which failed axe's label-content-name-mismatch rule on every page. Both labels now use the same theme name, with an explanation that Auto follows the system preference. The accessible name still announces the next theme. No visual styles, site dependencies, or content facts changed.

Re-read facts.md, the untested triage, and verified-projects.md. Reconciled experience.json and all rendered experience copy. No experience corrections were needed. Approval flags, neutral client wording, team and solo attribution, explicit demo/pilot and not-production wording, the approved linked merged-PR total, project verification limits, and hidden-record exclusions remain intact.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- Ran axe-core 4.14.0 through the existing Playwright installation and isolated headless Chrome 158.0.8117.2 against the built site. Tested home, six project pages, and the custom 404 at 360/768/1280px in both system-selected themes, 48 combinations. All default-enabled rules ran with no disabled rules or excluded elements. The baseline reproduced the button failure in all 48 scans; the final scans reported zero violations.
- Axe retained color-contrast review items for gradients, SVG text, decorative arrows, and the short X link label. Reviewed all 450 element instances separately using computed text colors, actual SVG rectangle fills, and conservative color bounds across gradient stops and underlying backgrounds. All exceeded 4.5:1, with minima of 5.11:1 in light and 6.49:1 in dark. These are supplemental checks; the raw axe reports retain their incomplete results.
- In all 48 combinations, checked keyboard skip-link focus, Enter/Space theme cycling, visible focus outlines, accessible names containing Auto/Light/Dark, and persistence after reload. An additional 144 control-level axe scans passed across the three theme states. Diagram accessible names and descriptions resolved. Browser checks also confirmed experience summaries/highlights, neutral client fallbacks, six public cards, hidden-content exclusions, the approved linked total, and no runtime exceptions.
- Final `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. All 155 local references across eight HTML pages and the generated-output exclusion guard passed. `npm test` passed all ten tests. `git diff --check` passed.
- Installed only axe-core into /private/tmp/portfolio-a11y with a temporary npm cache. Audit scripts and baseline/final reports remain only in /private/tmp/portfolio-qa/pass15/, equivalent to /tmp/portfolio-qa/pass15/ on this host. Closed the isolated browsers, stopped exactly preview PID 38702, and confirmed port 4343 was released. Browser launch and preview shutdown required sandbox escalation.

This local automated audit and supplemental review do not establish full WCAG conformance. VoiceOver, actual voice-control software, physical devices, and other browser engines remain untested. Project runtime behavior, remote CI, and hosting were outside this pass. Deep item 6 is next. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 16: Responsive image performance, 2026-10-30

Deep item 6 remains in progress. Lighthouse is not installed or cached; the offline version check returned ENOTCACHED. Requested Dan's download-runner choice as required by the session instructions. No Lighthouse download or audit has run, so no score or completion is claimed.

Added 360px and 960px WebP versions of the five approved captures, converted directly from their original PNGs without cropping or content edits. Retained the existing 720px and 1440px versions, full-size links, dimensions, alt text, and honest captions. Replaced the two-size data field with an explicit responsive sources array. Added automatic lazy-image sizing with accurate breakpoint fallbacks, including the stacked tablet flagship. Updated the data guides and existing tests; the build now checks every srcset candidate and rejects a missing variant.

Re-read facts.md, the untested triage, and verified-projects.md. Reconciled experience.json and all rendered experience copy. No experience corrections were needed. Approval flags, neutral partner wording, team and solo roles, explicit demo/pilot and not-production wording, project evidence limits, and hidden-record exclusions remain intact.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- Root-path and final default `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Each build passed 179 local-reference checks across eight HTML pages, including hidden-output exclusions. `npm test` passed all ten tests. `git diff --check` passed.
- Isolated Chrome checked home, Eyrie, and swift-ship at eight widths from 360px to 1440px and both 1x and 2x display densities. All 48 automatic-sizing combinations and 48 fallback combinations passed. Fallback hints matched rendered image content widths within 3px. Verified all 20 WebP files' dimensions and unchanged aspect ratios.
- Compared selected file bytes with the baseline. At 360px and 1x density, the flagship image decreased from 7,974 to 2,630 bytes, a 67% reduction. At 1280px and 1x density, Eyrie's four gallery images decreased from 146,340 to 82,014 bytes, a 44% reduction. These are image-file comparisons, not Lighthouse or field measurements.
- Checked the three affected pages at 360/768/1280px in both themes, 18 combinations. Zero axe violations, zero measured layout shift, no horizontal overflow, broken images, or runtime exceptions. Existing axe contrast-review limits still apply. Captured all combinations and visually inspected representative flagship and gallery captures. Experience copy, neutral client fallback, six public cards, hidden-content exclusions, and the approved linked total passed.
- Reports, scripts, and captures remain only in /private/tmp/portfolio-qa/pass16/, equivalent to /tmp/portfolio-qa/pass16/. No repository dependencies changed. Closed the isolated browsers, stopped exactly preview PID 47019, and confirmed port 4344 was released. Browser launch and preview shutdown required sandbox escalation.

Next: after Dan selects the download runner, install Lighthouse outside the repo, run mobile audits on home and Eyrie's detail page, fix scores below 95, and record actual results before marking deep item 6 complete. Project runtime behavior, physical devices, other browser engines, remote CI, and hosting remain outside this pass. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 17: Performance audit prerequisites, 2026-10-30

Deep item 6 remains the first unfinished item. Confirmed that Lighthouse is absent from the dedicated temporary install and existing npx installations. Requested the required download-runner choice; no answer arrived during this pass. No download, preview server, browser, or Lighthouse audit was started. No scores or completion are claimed. Existing responsive WebP variants remain unchanged.

Re-read facts.md, the untested triage, and verified-projects.md. Reconciled experience.json and every rendered experience summary and highlight against facts.md. No corrections were needed. Employer/client approval flags, neutral partner wording, team/solo attribution, and demo/pilot and not-production wording remain correct. Hidden placeholders and deep items 1 through 5 were already completed in prior passes.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. All 179 local references across eight HTML pages and the hidden-output guard passed.
- `npm test` passed all ten tests. No source, media, dependencies, or project evidence changed.

The pending download command, to run on Mac-mini.local in /private/tmp, is `npm install --prefix /private/tmp/portfolio-lighthouse --cache /private/tmp/portfolio-lighthouse-cache --no-audit --no-fund lighthouse`. After Dan chooses the runner and the install succeeds, continue item 6 with mobile Lighthouse audits of home and Eyrie, fix scores below 95, and stop any preview server by its recorded PID. All existing validation limits remain. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 18: Performance readiness check, 2026-10-30

Deep item 6 remains unfinished. Reconfirmed Lighthouse is absent from the temporary install and checked temporary and npx installations. Asked for the download-runner choice required by the supplied global AGENTS.md instructions. The choice remains pending; no download, preview server, browser, or Lighthouse audit ran. No score or item completion is claimed. Site source, media, and dependencies are unchanged.

Re-read facts.md, the untested triage, and verified-projects.md. Reconciled experience.json and all rendered experience copy against facts.md. No corrections were needed. Employer/client approval flags, neutral partner fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The existing hidden placeholders, public project list, and verification limits remain intact.

Validation on Mac-mini.local, working directory /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. All 179 local references across eight HTML pages and the hidden-output guard passed.
- `npm test` passed all ten tests. `git diff --check` passed before this notes append.
- Inspected built home and Eyrie markup: no external scripts; all five image instances have lazy loading. Home HTML is 45,747 bytes, or 11,798 bytes with local gzip; Eyrie HTML is 38,835 bytes, or 9,508 bytes with local gzip. Confirmed all five approved captures have 360/720/960/1440px WebP variants and declared dimensions. These static checks are not Lighthouse scores or runtime measurements.

Next action remains the install command in Pass 17, after Dan selects the runner, followed by mobile Lighthouse audits of home and Eyrie and fixes for scores below 95. No project runtime, physical-device, remote-CI, or hosting validation is claimed. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 19: Performance prerequisite and current validation, 2026-10-30

Deep item 6 is still the first unfinished item. Re-read facts.md, triage.md, verified-projects.md, and prior pass notes. Confirmed the hidden-record safeguards already cover public data, cards, detail routes, sitemap, metadata, link checking, verification, and generated output. Reconciled experience.json and all rendered experience copy against facts.md. Approval flags, neutral partner wording, team/solo roles, and demo/pilot and not-production wording remain correct. No site-content changes were needed.

Lighthouse remains absent from the dedicated temporary install and checked npx installations. Asked who should run the exact download command recorded in Pass 17, as required by the supplied global AGENTS.md instructions, and left the choice pending. No download, server, browser, or Lighthouse audit ran. No scores or item completion are claimed.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio: `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. The build checked 179 local references across eight HTML pages and passed the hidden-output guard. `npm test` passed all ten tests. Source, media, dependencies, and project-verification evidence remain unchanged. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 20: Performance prerequisite and validation, 2026-10-30

Deep item 6 remains the first unfinished item. Lighthouse is absent from the temporary install. Requested a download-runner choice with the exact command, host, and directory, as required by the supplied global AGENTS.md instruction to wait for that choice. No answer arrived during validation and the subsequent wait. The choice remains pending. No download, preview server, browser, or Lighthouse audit ran; no scores or completion are claimed.

Re-read facts.md, the untested triage, verified-projects.md, and prior pass notes. Reconciled experience.json and rendered experience copy; approval flags, neutral partner wording, team/solo roles, and demo/pilot and not-production wording need no corrections. Existing hidden placeholders and their consumer/output safeguards remain intact. No source, media, dependency, or project-evidence changes were needed.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio: `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints, including the hidden-output guard and 179 local references across eight HTML pages. `npm test` passed all ten tests. Only this pass record changed. Nothing was committed, pushed, deployed, or changed on GitHub or Pages. Continue item 6 after the pending runner choice; the exact install command is recorded in Pass 17.

## Pass 21: Mobile Lighthouse performance, 2026-10-30

deep item 6 done

Dan explicitly selected the assistant to run remaining performance downloads. Recorded that decision and the install-failure continuation rule in AGENTS.md. Ran the approved `npm install --prefix /private/tmp/portfolio-lighthouse --cache /private/tmp/portfolio-lighthouse-cache --no-audit --no-fund lighthouse` on Mac-mini.local from /private/tmp. It succeeded with 119 packages added in 25 seconds. No repository dependencies changed.

Ran Lighthouse 13.6.0 with installed headless Chrome 158.0.8117.2 against the built home and Eyrie pages. Used the default mobile preset, a 412 by 823 viewport at 1.75 device scale, simulated mobile network throttling and 4x CPU slowdown. Both pages scored 100 for performance, accessibility, best practices, and SEO. Neither report has run warnings or failed scored audits. Home measured FCP/LCP 0.7 seconds and speed index 1.0 seconds; Eyrie measured FCP/LCP and speed index 0.6 seconds. Both measured total blocking time 0 ms and cumulative layout shift 0. These are local simulated lab measurements, not field or production-hosting results. Lighthouse's manual accessibility and structured-data checks remain manual; a 100 accessibility score does not establish full WCAG conformance.

Existing responsive captures needed no further changes. Confirmed all five approved captures have 360/720/960/1440px WebP variants, 20 files total, with matching widths and original aspect ratios. The shared image component retains declared width/height, responsive srcset/sizes, lazy loading, genuine content, alt text, and first-run or sign-in captions. No source content, media, or project-verification evidence changed during this pass.

Re-read facts.md, the untested triage, verified-projects.md, and pass notes. Reconciled experience.json and all rendered experience summaries and highlights with facts.md. No corrections were needed. Employer/client approval flags, neutral partner fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. Existing hidden-record guards cover public data, cards, static routes, sitemap, metadata, link checking, verification, and generated output.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. The generated-output exclusion guard and 179 local references across eight HTML pages passed. `npm test` passed all ten tests. `git diff --check` passed.
- Started `npm run preview -- --host 127.0.0.1 --port 4345`, recorded listener PID 89532, and audited /portfolio/ and /portfolio/projects/eyrie/. The CLI used `--chrome-flags='--headless --no-first-run' --only-categories=performance,accessibility,best-practices,seo --output=json --output=html --no-enable-error-reporting --quiet` with the installed Chrome executable selected through CHROME_PATH.
- The first sandboxed Chrome launch failed with `Runtime error encountered: waiting for dynamic debugging port in chrome-err.log`. Retried with sandbox escalation; both audits succeeded. Stopped exactly preview PID 89532 with sandbox escalation and confirmed port 4345 was released. Lighthouse closed its isolated browser instances.
- Full HTML/JSON reports, extracted settings and metrics, and image-dimension evidence remain only in /private/tmp/portfolio-qa/pass21/, equivalent to /tmp/portfolio-qa/pass21/. The report names retain the baseline suffix because the initial successful scores already met the target and no site optimization was needed.

Deep item 7 is next. Physical-device performance, production network/hosting, other browser engines, project runtime behavior, authenticated services, and remote CI remain untested in this pass. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 22: How I work, 2026-10-30

deep item 7 done

Gave the existing agent-assisted workflow statement its own short, labeled home-page section. The wording comes directly from facts.md, with the semicolon split into two sentences: coding agents write much of Dan's code; he specifies the problem, reviews every change, tests it live, and decides what ships. Kept biography and education in a separate About section and updated section numbering. Both sections share the existing responsive layout and print styling. No dependencies or project evidence changed.

Re-read facts.md, the untested triage, verified-projects.md, and prior pass notes. Reconciled experience.json and all rendered experience copy with facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. Hidden placeholders and their consumer/output safeguards were already complete and remain intact.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints, including 179 local references across eight HTML pages and the generated-output exclusion guard. `npm test` passed all ten tests. `git diff --check` passed.
- Used installed Playwright and isolated headless Chrome against `npm run preview -- --host 127.0.0.1 --port 4346`. Home-page checks passed at 360/768/1280px in both system-selected themes: the workflow matches the supplied facts, appears once, has a labeled section and heading, stacks on phones, fits side by side at wider widths, and causes no horizontal overflow or runtime errors. Rechecked rendered experience summaries, highlights, and approval fallbacks.
- Six full-home-page axe scans, with all default rules and no exclusions, reported zero violations. Existing color-contrast incomplete results remain in the reports; this pass does not claim full WCAG conformance. Captured both affected sections in all six combinations and visually inspected representative phone, tablet, desktop, and print-style captures. The print smoke check confirms the workflow remains visible in block layout, but does not verify pagination.
- Reports, captures, and the temporary audit script remain only in /private/tmp/portfolio-qa/pass22/. The first sandboxed browser launch failed with `Target page, context or browser has been closed` and `Error: kill EPERM`; the isolated audit succeeded with sandbox escalation. Closed the audit browser, stopped exactly preview PID 94538 with sandbox escalation, and confirmed port 4346 was released.

Deep item 8, the HTML resume, is next. Physical devices, other browser engines, project runtime behavior, authenticated services, remote CI, and hosting were outside this pass. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 23: HTML resume, 2026-10-30

deep item 8 done

Added `/resume/` under the configured base path, linked from the home-page hero and main navigation and included in the sitemap. Its summary, skills, education, languages, and contact links come only from facts.md. Extracted the existing experience timeline into one component shared by home and resume, preserving every summary, highlight, employer approval flag, neutral client fallback, and explicit demo/pilot and not-production qualification. Added a built-output test for experience parity and client-name privacy on both pages. Updated the editing guides. No dependencies or project evidence changed.

The resume has a progressively enabled Print / save PDF button and remains readable without JavaScript. Its print layout removes site controls, displays profile URLs, uses black text and bullet markers, and groups skills beside education and languages. Initial proofs exposed a sparse second page and fragmented text extraction with the system font. Adjusted the layout and selected Arial for print. The final A4 and Letter proofs each fit one page at 100% scale with browser headers and footers disabled. Rendered both with macOS PDFKit, visually inspected them, and confirmed readable extracted text. No PDF was added to the site. Other print settings, browsers, physical printers, and applicant-tracking systems remain untested.

Re-read facts.md, the untested triage, verified-projects.md, and prior pass notes. Reconciled experience.json and all home and resume experience copy; no factual or approval-flag corrections were needed. Existing hidden placeholders, public project evidence limits, and all consumer/output exclusions remain intact.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` and the final default `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Each checked 204 local references across nine HTML pages and passed the generated-output exclusion guard. `npm test` passed all eleven tests. `git diff --check` passed.
- Playwright checked home, resume, and Eyrie at 360/768/1280px in both system-selected themes, 18 combinations. All had zero axe violations, horizontal overflow, or runtime errors. Axe retains color-contrast incomplete results; this does not establish full WCAG conformance. Checked rendered experience parity and fallbacks, hidden-output exclusions, the approved linked total, resume navigation state, keyboard skip link, theme persistence, print-button behavior, and the no-JavaScript fallback. Captured all six resume combinations and inspected representative phone, tablet, desktop, and both final print proofs. The final print-font change received focused print verification.
- Reports, screenshots, temporary scripts, and print proofs remain only in /private/tmp/portfolio-qa/pass23/. Used the existing Playwright, Chrome, and axe-core installations. The initial sandboxed Chrome launch failed with `Target page, context or browser has been closed` and `Error: kill EPERM`; isolated browser checks succeeded with sandbox escalation. PDFKit rendering used a temporary Swift module cache after the default cache was denied. Closed the browsers, stopped exactly preview PIDs 98745 and 3936 with sandbox escalation, and confirmed port 4347 was released.

Deep item 9 is next. Project runtime behavior, authenticated services, physical devices, other browser engines, remote CI, and hosting were outside this pass. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 24: Code quality, 2026-10-30

deep item 9 done

Extracted the repeated repository/demo links into `ProjectLinks.astro`, shared by cards and detail pages. Preserved null-demo hiding, sign-in labels, pending labels, and card detail links. Detail-page links now include the same screen-reader project context as card links. Cards use Astro's trailing-slash base URL consistently with other page links. Moved the theme button and its behavior into `ThemeToggle.astro`, replaced repeated label conditions with a typed lookup, and retained the head script that restores saved choices before painting. Removed two obsolete print selectors and combined the flagship card's duplicate CSS rule. Corrected README descriptions of hidden records, the resume sitemap entry, and browser scripts. No dependencies, media, project evidence, or factual copy changed.

Re-read facts.md, the untested triage, verified-projects.md, and prior pass notes. Reconciled experience.json and all home/resume experience copy with facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, explicit demo/pilot and not-production wording, the approved linked merged-PR label, and hidden-record safeguards remain intact.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- Baseline `ASTRO_TELEMETRY_DISABLED=1 npx --no-install astro check` passed with zero errors, warnings, or hints. Root-path `PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` and final default `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Each build passed 204 local-reference checks across nine HTML pages and the generated-output exclusion guard. `npm test` passed all eleven tests. All scripts and test modules passed `node --check`. `git diff --check` passed.
- Started `npm run preview -- --host 127.0.0.1 --port 4348`, listener PID 10274. Playwright with installed isolated Chrome checked home, resume, all six project pages, and the missing-page response at 360/1280px in both system-selected themes, 36 combinations. Rendered headings, paragraphs, captions, education, link destinations, visible link labels, and image attributes matched the baseline build. All combinations had no horizontal overflow or runtime exceptions. Every page passed keyboard theme cycling and matching accessible labels. All 36 default-rule axe scans reported zero violations. Axe's color-contrast incomplete results remain in the reports; this does not establish full WCAG conformance.
- Additional checks passed saved-theme reload/navigation, live system preference changes, invalid stored values, blocked storage in both themes, print control hiding, and the no-JavaScript resume fallback. Compared stylesheet class names with the rendered DOM across all pages. The only absent class is the supported pending-demo label, retained for future verified-data changes. Existing tests passed experience parity, approval fallbacks, hidden-output exclusions, and verification-helper safeguards.
- Baseline files, temporary audit script, and JSON reports remain only in /private/tmp/portfolio-qa/pass24/. The initial sandboxed Chrome launch failed with `Target page, context or browser has been closed` and `Error: kill EPERM`; the isolated audit succeeded with sandbox escalation. Corrected the temporary audit to request a missing URL rather than expect the directly served 404.html file to return HTTP 404. Closed all audit browsers, stopped exactly preview PID 10274 with sandbox escalation, and confirmed port 4348 was released.

Deep item 10, final content consistency, is next. This pass does not reverify project runtime behavior, authenticated services, physical devices, other browser engines, print pagination, performance scores, remote CI, or hosting. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 25: Final content consistency, 2026-10-30

deep item 10 done

Re-read facts.md, the untested triage, verified-projects.md, and prior pass notes. Applied Dan's later 2:10 PM ET content lock over the older six-project brief. All eight projects were already visible in the correct order. Preserved every project claim, number, status, link, capture, and attribution; all three JSON data files remain unchanged. Reconciled home and resume experience, summaries, education, skills, and languages with facts.md. Employer/client approval flags, neutral client fallback, team/solo roles, and demo/pilot and not-production wording need no corrections.

Updated AGENTS.md and both editing guides to record the locked order, approved visible entries, Model Picker privacy/link restrictions, and the no-server and external-Lighthouse instructions. Removed one excluded project name from an old pass note. Model Picker now omits its empty Links section. Its repository/demo fields are guarded by the build schema, and the verification helper refuses to add a demo. Replaced inactive hidden-record test loops with synthetic fixtures. Added generated-output checks for card order, exact routes and sitemap, evidence and limitations, pending badges, hidden null demos, MIT-port attribution, private source notes, approval placeholders, and the approved linked PR total.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `PUBLIC_SITE_URL=https://portfolio.example PUBLIC_BASE_PATH=/ ASTRO_TELEMETRY_DISABLED=1 npm run build` and final default `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Both checked 254 local references across 11 HTML pages.
- `npm test` passed all 12 tests against each build, with no skips. The stronger checks first caught the historical exclusion reference and empty Links section in the previous output; both are resolved. `git diff --check` passed.

No preview or development server, browser, download, or Lighthouse run was started. This pass checks portfolio source and static output; it does not reverify the projects, authenticated workflows, devices, browser visuals, accessibility, performance, print pagination, remote CI, or hosting. The prohibited checkout was not opened or used. No dependencies or media changed. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 26: Current-page navigation polish, 2026-10-30

All ten deep items are already recorded as done. Limited this pass to a small navigation improvement. The Resume navigation link now keeps its accent color and underline on the resume page, using its existing `aria-current="page"` attribute. Hover and keyboard focus retain the same underline. No content, data, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the completion records in these pass notes. Reconciled experience.json and the shared home/resume experience component, plus the home and resume summaries, workflow, education, skills, and languages, against facts.md. No corrections were needed. Approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock still supersedes the older verified-project list.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link and generated-output checks passed across 254 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. A temporary inline Node check confirmed that only the resume page marks Resume as current and that the compiled accent and underline rules appear in all 11 HTML pages. `git diff --check` passed.

No preview or development server, browser, download, or Lighthouse run was started. Browser appearance and assistive technology behavior were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print pagination, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 27: Case-study navigation polish, 2026-10-30

All ten deep items are already recorded as done. Added `aria-current="location"` to the Projects navigation link on all eight case-study pages. It uses the existing accent and underline styling so readers can identify the section they are browsing. The Resume link retains its current-page marker.

Re-read facts.md, the untested triage, verified-projects.md, and the pass notes. Reconciled experience.json, the shared experience timeline, and home/resume copy against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative. Project data, verification claims, numbers, links, attribution, and media are unchanged.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link and generated-output checks passed across 254 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. A temporary inline Node check verified the current-location marker on all eight project pages, the current-page marker on Resume, no current marker on home or 404, and compiled highlight styling in all 11 pages. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and assistive technology behavior were not rechecked. This pass does not reverify project runtime behavior, accessibility conformance, performance, print pagination, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 28: Case-study return link, 2026-10-30

All ten deep items are already recorded as done. Added an All projects link after each case study so readers can return to the project grid without scrolling to the top. Reused the existing link styling and keyboard focus treatment, with a divider and spacing after the case-study content. No factual copy, project data, verification claims, numbers, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and all home/resume experience, summary, workflow, education, skills, and language copy against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link and generated-output checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. A temporary inline Node check confirmed exactly one closing return link on each of the eight case-study pages, its destination at the project grid, its position after the limitations section, and compiled divider/spacing styling. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance, keyboard interaction, assistive technology behavior, and print layout were not rechecked. This pass does not reverify project runtime behavior, accessibility conformance, performance, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 29: Keyboard focus on open-source cards, 2026-10-30

All ten deep items are already recorded as done. Added the existing hover background to keyboard-focused PR cards so the active card is highlighted while readers tab through the open-source section. Retained the global focus outline. No content, project data, claims, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the pass notes. Reconciled experience.json, the shared experience timeline, and home/resume summaries, workflow, education, skills, and languages against facts.md. No corrections were needed. Approval flags, neutral client fallback, team/solo attribution, and demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link and generated-output checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. A temporary inline Node check confirmed the compiled shared hover/focus background rule, the retained focus outline, and the expected PR cards in the built home page. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 30: Keyboard underlines for project links, 2026-10-30

All ten deep items are already recorded as done. Added the existing hover underline to keyboard-focused project titles and project action links. Retained the global focus outline. No content, project data, verification claims, numbers, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and home/resume summaries, workflow, education, skills, and languages against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. A temporary inline Node check confirmed the compiled hover/focus underline rules and retained global focus outline in all 11 HTML pages. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 31: Keyboard underlines for contact profiles, 2026-10-30

All ten deep items are already recorded as done. Added the existing hover underline to keyboard-focused GitHub, LinkedIn, and X links in the contact section. Retained the global focus outline. No content, data, claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the completion records. Reconciled experience.json, the shared experience timeline, and home/resume summaries, workflow, education, skills, and languages against facts.md. No corrections were needed. Employer/client approval flags, the neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link and generated-output checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. A temporary inline Node check verified the compiled contact hover/focus underline rule and retained global focus outline across all 11 HTML pages, plus the three existing contact profile destinations. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 32: Keyboard focus on the theme control, 2026-10-30

All ten deep items are already recorded as done. Added the theme button's existing hover text and border accents to its keyboard-focus state. Retained the global focus outline. No content, data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the completion records. Reconciled experience.json, the shared experience timeline, and home/resume summaries, workflow, education, skills, and languages against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link and generated-output checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. A temporary inline Node check confirmed the compiled theme hover/focus accent rule, retained global focus outline, and theme control across all 11 HTML pages. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 33: Keyboard focus on secondary buttons, 2026-10-30

All ten deep items are already recorded as done. Added the secondary buttons' existing hover border accent to their keyboard-focus state. This applies to the home-page GitHub and Resume buttons and the resume print button. Retained the global focus outline. No content, data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and home/resume summaries, workflow, education, skills, and languages against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 34: Footer link polish, 2026-10-30

All ten deep items are already recorded as done. Added underlines to footer links on hover and keyboard focus, retaining the existing focus outline and touch-target sizes. No factual copy, project data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and home/resume summaries, workflow, education, skills, and languages against facts.md. No corrections were needed. Approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link and generated-output checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 35: Current-work link polish, 2026-10-30

All ten deep items are already recorded as done. Added hover and keyboard-focus underlines to the Eyrie and ZeroClaw links in the hero's current-work panel. Kept the existing focus outline and touch-target sizes. No factual copy, project data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the pass history. Reconciled experience.json, the shared experience timeline, and home/resume summaries, workflow, education, skills, and languages against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team/solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 36: Explore-work link polish, 2026-10-30

All ten deep items are already recorded as done. Added an underline on hover and keyboard focus to the hero's Explore selected work link. Kept the existing focus outline and touch-target size.

Re-read facts.md, the untested triage, verified-projects.md, and the pass notes. Reconciled experience.json, the shared experience timeline, and the home and resume copy against facts.md. No corrections were needed. Approval flags, neutral client fallback, team and solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative. No factual copy, project data, verification claims, media, dependencies, or JavaScript changed.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 37: Contact email focus polish, 2026-10-30

All ten deep items are already recorded as done. Added the contact email's existing hover underline accent to keyboard focus. Kept the global focus outline and touch-target size. No factual copy, project data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the pass completion records. Reconciled experience.json, the shared experience timeline, and the home and resume copy against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team and solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Browser appearance and keyboard interaction were not rechecked. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 38: Printed paragraph breaks, 2026-10-30

All ten deep items are already recorded as done. Added print-only paragraph rules requesting at least three lines on either side of a page break. This reduces isolated lines in printed resumes and case studies where the browser supports these rules. Screen styles and factual content are unchanged.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and the home and resume copy against facts.md. No corrections were needed. Employer/client approval flags, neutral client fallback, team and solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative. Project data, verification claims, numbers, links, attribution, and media are unchanged.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Its link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips.

No server, browser, download, or Lighthouse run was started. Print pagination was not checked in a browser, so the requested line counts are verified only in the stylesheet. This pass does not reverify project behavior, accessibility conformance, performance, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 39: Capture link feedback, 2026-10-30

All ten deep items are already recorded as done. Added an accent border on hover and keyboard focus to the genuine screenshot links, which open full-size captures. Kept the existing focus outline. No content, project data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and the home and resume copy against facts.md. No corrections were needed. Employer/client approval flags, neutral client wording, team and solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. The border rule was checked in source and generated CSS; its appearance was not checked in a browser. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 40: Header home-link feedback, 2026-10-30

All ten deep items are already recorded as done. Added an underline on hover and keyboard focus to the header's home link, matching the footer link treatment. Retained the global focus outline and existing touch-target size. No content, project data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and the home and resume copy against facts.md. No corrections were needed. Employer/client approval flags, neutral client wording, team and solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips against the rebuilt output. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. The underline rule was checked in source and generated CSS; its appearance was not checked in a browser. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 41: Mobile navigation wrapping, 2026-10-30

All ten deep items are already recorded as done. Added wrapping to the mobile navigation so links can move onto another row when space is tight or text is enlarged. Existing link spacing, touch-target sizes, and focus styling remain intact. No factual copy, project data, verification claims, numbers, media, dependencies, or JavaScript changed.

Re-read facts.md, the untested triage, verified-projects.md, and the completion records. Reconciled experience.json, the shared experience timeline, and home and resume copy against facts.md. No corrections were needed. Employer and client approval flags, neutral client wording, team and solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips against the rebuilt output. `git diff --check` passed.
- Confirmed the wrapping rule in the generated home, resume, and Eyrie HTML.

No server, browser, download, or Lighthouse run was started. Navigation wrapping with enlarged text was checked only in source and generated CSS, not in a browser. This pass does not reverify project behavior, accessibility conformance, performance, print layout, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass 42: Printed case-study navigation, 2026-10-30

All ten deep items are already recorded as done. Hid the top and bottom All projects return links when printing case studies, using the existing print-only control-hiding rule. The screen navigation remains available.

Re-read facts.md, the untested triage, verified-projects.md, and the deep-item completion records. Reconciled experience.json, the shared experience timeline, and home and resume copy against facts.md. No corrections were needed. Employer/client approval flags, neutral client wording, team and solo attribution, and explicit demo/pilot and not-production wording remain correct. The later eight-project content lock remains authoritative. No factual copy, project data, verification claims, numbers, links, media, dependencies, or JavaScript changed.

Validation on Mac-mini.local in /Users/natalie/Development/portfolio:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed with zero errors, warnings, or hints. Link checks passed across 262 local references and 11 HTML pages.
- `npm test` passed all 12 tests with no skips against the rebuilt output. Confirmed all eight built case studies include the print-only hiding rule and retain both return links in the markup. `git diff --check` passed.

No server, browser, download, or Lighthouse run was started. Print appearance and pagination were not checked in a browser. This pass does not reverify project behavior, accessibility conformance, performance, remote CI, or hosting. The prohibited checkout was not opened or used. Nothing was committed, pushed, deployed, or changed on GitHub or Pages.

## Pass: In-card interactive demos (Nov 6, 2026)

### Changes
- Added `inCardDemo` configuration to `projects.json` supporting three types:
  - `iframe`: embedded hosted demos (swift-ship)
  - `simulacrum`: in-card mockups (Witness Lexington, Model Picker, ChatGenius)
  - `stub`: project info cards (Eyrie, codex-video-vision, codex-skills, Tono4)
- Created `ProjectDemo.astro` component with all demo variants
- Updated `ProjectMedia.astro` to support interactive preview activation
  - Idle state shows static screenshot
  - "Run Demo" button appears on hover (always visible on mobile/reduced-motion)
  - Activated demos run inside card preview pane
  - "Close" button returns to screenshot
- Updated schema in `content.ts` to validate `inCardDemo` types
- Preserved shareable desktop (#desktop) functionality - unchanged

### Demo implementation per project
- swift-ship: iframe to https://swift-ship-pi.vercel.app
- Witness Lexington: 3D scene simulacrum with title overlay and disabled buttons
- Model Picker: mocked ranking UI with 3 sample results
- ChatGenius: Slack-like chat interface with sidebar, channels, and messages
- Eyrie, codex-video-vision, codex-skills, Tono4: stub cards with icons and project info

### Build validation
- Build: 0 errors, 0 warnings, 0 hints
- Pages: 14 built successfully
- Links: 534 checked and valid
- Desktop shell files unchanged (DesktopShell.astro, portfolio-shell.ts)

### Accessibility & UX
- Keyboard navigation supported with focus indicators
- Screen reader announcements for activate/close actions
- Mobile: buttons always visible (not hover-dependent)
- Reduced motion: static button visibility
- Demos stay on same page, no navigation or desktop windows

### Remaining work
- Cyclops click-test required for activation flow
- Ada (Coding) spec-check required
- PR #18 remains open - do not merge without approval

### Constraints respected
- No DesktopShell expansion
- No L4 project-windows modifications
- Static site (GitHub Pages compatible)
- Minimal diff approach
- Existing visual language preserved


### Fix: Ada blocker (Nov 6, 2026 06:03 UTC)

**Blocker fixed**: ProjectCard only mounted ProjectMedia when `project.featured` was true. Non-featured cards with inCardDemo (swift-ship, Witness Lexington, Model Picker, ChatGenius) received static thumbs instead of interactive previews.

**Changes**:
- Added `hasMediaSection` variable: `project.featured || project.inCardDemo`
- Updated thumb logic: only render thumb if NOT hasMediaSection
- Updated media section gate: render if hasMediaSection AND images.length > 0
- Result: any card with inCardDemo gets interactive ProjectMedia, regardless of featured status

**Additional fixes (Ada nits)**:
- Added iframe `sandbox` attribute with safe permissions for swift-ship
- Added iframe load-fail fallback with 10s timeout
- Fallback shows link to open demo in new tab if iframe fails
- Error handling checks iframe load events and content access

**Build validation**:
- Build: 0 errors, 0 warnings, 0 hints
- Pages: 14 built successfully
- Links: 534 checked and valid

## Audit: links, sitemap, narrow layout, and consulting positioning

`facts.md` is not in this workspace, so `experience.json` and the resume were left unchanged. Offer package names, prices, and the consulting-strip package paragraph were not edited.

- Homepage terminal and desktop terminal now link to `https://github.com/zeroclaw-labs/zeroclaw`.
- The private Maintainers URL is plain text: "Member of the GitHub Maintainers community."
- The two ZeroCode blurbs now say ZeroClaw.
- `sitemap.xml` includes `/offers/` and `/now/` after the home page.
- Below 420px the hero and featured titles are smaller, the nav stays on one row at 360–400px, and repo-pulse pills can wrap inside their column.
- Homepage hero, default title, meta description, Open Graph and Twitter title, description, and image alt, contact line, and the desktop About window use "I set up AI agents your team can trust." The primary CTA goes to `/offers/`. ZeroClaw and Eyrie stay as supporting proof.

Validation:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` completed with astro check at 0 errors, 0 warnings, and 0 hints, 14 pages, and 552 local references. A later nav-gap rebuild used `astro build` plus `npm run check:links` (552 references).
- `npm test` passed all 14 tests against that build, with no skips. Built-output checks now count project cards only, look for empty Model Picker links inside `<main>`, and match `/Users/` case-sensitively so the GitHub API path `/users/` is not treated as a local path.
- Built HTML has no `ZeroCode`, `github.com/ZeroClaw/zeroclaw`, or `github.com/community/maintainers`. HEAD requests for the GitHub links in the built pages returned 200.
- Chrome at 360, 375, 400, and 760px: homepage `scrollWidth` equaled `clientWidth`. `/offers/` at 375px matched as well. The visible primary CTA opened `/offers/`.
- The build's pulse fetch updated `src/data/repo-pulse.json`; that file was restored so this pass does not include an unrelated refresh. CI fetches pulse during build.
- No Lighthouse run. A local static server was used only to measure overflow and capture the requested screenshots.

## Pass: Offers page packages, 2026-11-18

Updated `src/pages/offers.astro` only. `src/data/content.ts` has no offers copy, so it was not changed. `src/data/experience.json` was re-read and left as published: the approved 39-student pilot figure stays on the experience record and is not repeated on the offers page. `facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine.

Public offers are now AI Workflow Audit, Agent Team Setup (renamed from Agent Fleet Setup; the page does not use the word fleet), Agent Reliability and Cost Review, and Fractional AI Engineer, followed by the existing $500 AI phone-line setup and Grok Bot assistant setup. Removed the coming-soon self-building fleet card. No placeholder prices. No Not offered section, Superbuilders line, product-track copy, or internal bot names on this page. Omitted the unconfirmed 39-student and 17-agent claims, and the undecided time-zone coverage note.

Validation on this workspace, working directory `/agent/repos/audacity88.github.io`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check: 0 errors, 0 warnings, 0 hints. 14 pages. `check:links` checked 535 local references. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome rendered `/offers/` in light mode at 375×5342 and 1280×4158. No horizontal overflow. The $500 line, demo number, and quote lines were present. Lighthouse was not run.
- `npm test` with `dist/` present fails one pre-existing home-page check: `data-project` ids are listed twice. This pass did not change the home page. CI runs `npm test` before the build, so that dist-only check is skipped there.

The portfolio build does not verify the projects. Screenshots are of the built page, not a Lighthouse or phone-device audit.

## Pass: Consulting strip copy and section jump menu, 2026-11-18

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

- The homepage consulting strip heading is now "Where I can help." The paragraph names an AI workflow audit, agent team setup, an agent reliability and cost review, a fractional AI engineer, AI phone lines ($500 one-time), Grok Bot assistants, and handover documentation. The Explore consulting link, section id, heading id, classes, and `aria-labelledby` are unchanged. The hero, contact section, `DesktopShell.astro`, and `offers.astro` were not edited.
- The section chip is a button with `aria-haspopup`, `aria-expanded`, and `aria-controls`. `pointer-events: none` is gone. Hover and focus-visible use the surface, tint, line, accent, and accent-text tokens, with a pointer cursor. The menu opens above the chip and lists the six tracked sections as links to `#id`, labeled with their number and name. The current section has `aria-current="true"`. Choosing an item smooth-scrolls, or jumps instantly when `prefers-reduced-motion: reduce` is set, moves focus to that section's heading, and closes the menu. Escape closes the menu and returns focus to the chip. A second click on the chip and a click outside also close it. Arrow keys move between the items and wrap. Scroll tracking still calls `setActiveSection`.

Validation in `/agent/repos/audacity88.github.io`:

- `npm ci` installed 274 packages.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check reported 0 errors, 0 warnings, and 0 hints. 14 pages. `check:links` checked 552 local references. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npx astro check` after that build reported 0 errors, 0 warnings, and 0 hints.
- `npm test` passed all 19 tests, with no failures and no skips. No existing test asserted the old strip sentence. New tests cover the six section labels, reduced-motion scroll behavior, arrow-key wrapping, the button attributes, and the built home-page button.
- Headless Chrome on the built home page: `scrollWidth` equaled `clientWidth` at 375px and 1280px in light and dark, including with the menu open. At 375×812 the open menu was inside the viewport (left 207, right 355, top 573, bottom 762). Checked six `#id` links, `aria-current`, arrow wrap to the last item, Escape returning focus to the chip, outside click, a second chip click, smooth scroll onto the open-source heading, and instant scroll onto the contact heading under reduced motion. Light and dark surfaces resolved to `#fcfbf8` and `#1b1f28`.
- Lighthouse was not run. A local static server was used only for this overflow and menu check.

The portfolio build does not verify the projects. This pass does not reverify accessibility conformance, performance, print layout, remote CI, or hosting.

## Pass: Section menu Escape stays in the widget, 2026-11-18

Escape now closes the section menu and returns focus to its button only when focus is already on that button or in the menu. Escape from another control, including the command palette, no longer moves focus to the chip. `aria-haspopup` stays on the button because the requested markup includes it, along with `aria-expanded` and `aria-controls`.

- `npm test` passed all 19 tests before and after the rebuild, with no skips. `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed: astro check 0 errors, 0 warnings, 0 hints; 14 pages; 552 local references. The pulse refresh was restored and is not part of this change.

## Pass: Rename visible Offers label to Consulting, 2026-11-20

Visible "Offers" labels now read "Consulting". The `/offers/` URL, `src/pages/offers.astro`, `data-app="offers"`, `id="offers"`, and `loadOffersContent` are unchanged. The phone-line sentence "Offers your services the way you want them offered" is unchanged. No test asserted the old label, so the tests were not edited. `facts.md` is not on this machine. `src/data/experience.json` was not part of this label change.

- `npm ci` installed 274 packages.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check: 0 errors, 0 warnings, 0 hints. 14 pages. `check:links` checked 552 local references. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 19 tests, with no failures and no skips.
- Built `/offers/` uses the title and nav label "Consulting", the eyebrow "Consulting", and the desktop dock, window title, and loaded window copy. Lighthouse was not run.

## Pass: Move consulting from /offers/ to /consulting/, 2026-11-20

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

The consulting page is now `src/pages/consulting.astro` at `/consulting/`. `src/pages/offers.astro` is a standalone noindex page, without the main layout, that refreshes to `/consulting/`, sets the canonical URL to `https://dangilles.dev/consulting/`, and shows a fallback link. The sitemap lists `/consulting/` and leaves `/offers/` out. The nav (including its `aria-current` check), homepage hero and consulting-strip buttons, desktop About link, desktop consulting-window link, and command palette now go to `/consulting/`. The palette command is `:consulting`. Desktop mode still skips this page. `data-app="offers"`, `id="offers"`, and `loadOffersContent` are unchanged.

Validation in `/agent/repos/audacity88.github.io`:

- `npm ci` installed 274 packages.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check: 0 errors, 0 warnings, 0 hints. 15 pages. `check:links` checked 553 local references across 15 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 20 tests, with no failures and no skips.
- Built `offers/index.html` is 381 bytes and contains the refresh, canonical, `noindex`, and fallback link, without the site header. Built `/consulting/` sets `aria-current="page"` on the Consulting nav link. The sitemap includes `https://audacity88.github.io/consulting/` and does not list `/offers/`. Lighthouse was not run, and no preview server was started.

The portfolio build does not verify the projects.

## Pass: Add noindex /tested/ page, 2026-12-01

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

Added `/tested/` from `src/data/tested.json`. The page reuses the shared layout, sets `noindex`, and stays out of the sitemap and the main nav. `:tested` opens it from the command palette. The sitemap page list in `tests/data.test.mjs` is the indexable URL list, so `/tested/` was not added there. Each review is one card with the date, commit, PASS verdict, and the four recorded counts. Single reviews link to their pull request. The combined review links to pull requests 23 and 24.

- `npm ci` installed 274 packages.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check: 0 errors, 0 warnings, 0 hints. 16 pages. `check:links` checked 572 local references across 16 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 21 tests, with no failures and no skips.
- Headless Chrome: `scrollWidth` equaled `clientWidth` at 375px and 1280px in light and dark. Lighthouse was not run.

The portfolio build does not verify the projects.

## Pass: Move tested results into Workflow, 2026-12-21

Rebased onto current `origin/main`. Dan's December edits to `src/pages/index.astro`, `src/pages/consulting.astro`, `src/pages/property.astro`, and `src/layouts/Layout.astro` are unchanged. `facts.md` is not on this machine. `src/data/experience.json` was left unchanged.

Removed `/tested/`, the `:tested` command, and the layout robots override that existed only for that page. The same recorded reviews now sit in `#how-i-work`, directly under the existing workflow paragraph, in a collapsed `<details>` control. Pull-request links still go to GitHub. Nothing links to `/tested/`.

- `npm ci` installed 274 packages.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check: 0 errors, 0 warnings, 0 hints. 16 pages. `check:links` checked 589 local references across 16 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 21 tests, with no failures and no skips.
- Headless Chrome: `scrollWidth` equaled `clientWidth` at 375px and 1280px with the disclosure collapsed and expanded. Lighthouse was not run.

The portfolio build does not verify the projects.

## Pass: Rebase tested results onto main, 2026-12-21

Rebased onto `origin/main` at `2d62e14`. The Where I am line, the inline caching breakdown, and the Work with me page stay as merged. `src/layouts/Layout.astro` matches `main`, including the `robots` prop used by Work with me. The collapsed Last verified builds disclosure remains in `#how-i-work`.

Dropped the unmerged Hire page review. The limits heading is now "What this section is not". The unused `pageTitle` field is gone. `facts.md` is not on this machine. `src/data/experience.json` was left unchanged.

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check: 0 errors, 0 warnings, 0 hints. 17 pages. `check:links` checked 611 local references across 17 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 43 tests, with no failures and no skips.
- Headless Chrome: `scrollWidth` equaled `clientWidth` at 375px and 1280px with the disclosure collapsed and expanded. Lighthouse was not run.

The portfolio build does not verify the projects.


## Pass: Footer clears fixed section chip, 2026-12-21

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

At 375×812 scrolled to the bottom of `/`, the fixed section chip (`06 / contact`) overlapped the footer "Back to top" link and intercepted taps. The same overlap appeared at 1280×800. Added a CSS-only clearance: when `.section-status` is visible, `.site-footer` uses `padding-bottom: 5.5rem` via `body:has(.section-status:not([hidden]))`. Pages where the chip stays hidden keep the original `1.75rem` footer padding.

- `npm test` passed all 46 tests, with no failures and no skips. Added a source assertion for the clearance rule.
- `ASTRO_TELEMETRY_DISABLED=1 npx astro check` reported 0 errors, 0 warnings, and 0 hints.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. Astro check: 0 errors, 0 warnings, 0 hints. 18 pages. `check:links` checked 632 local references across 18 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome on the built home page: at 375×812 and 1280×800 scrolled to the bottom, `document.elementFromPoint` at the center of "Back to top" hit the link (not the chip), bounding boxes did not overlap, and `scrollWidth` equaled `clientWidth`. On `/consulting/` the chip stayed hidden and footer padding stayed `28px`. Lighthouse was not run. A local static server served `dist/` only for this check.

The portfolio build does not verify the projects.

## Pass: Particle-field home page (local branch `local/universe`), 2026-12-22

An independent version of the home page, started from `origin/main` at `d79a163`. Built and reviewed locally first. `facts.md` is not on this machine. `src/data/` is unchanged, and the service text condenses the published consulting page.

The hero and atom drawing are replaced by a nine-stop WebGL tour with an original Web Audio score. The consulting strip and sections 01 to 06 follow unchanged. The terminal strip and "What I work on" links moved below the tour. No packages were added.

- `npm run build` passed: 0 errors, 0 warnings, 0 hints, 18 pages. After the last edits, `astro check` and `astro build` were run again and passed. `check:links` checked 655 local references. `src/data/repo-pulse.json` was restored after the build.
- `npm test` passed all 51 tests, 5 of them new. This machine has Node 23.5, so the run used `NODE_OPTIONS=--experimental-strip-types`. Node 24 does not need it.
- Headless Chrome at 320, 390, 820, 1280, and 1920px: every tour stop drew, with no console errors. No audio context existed before a click. Mute suspended the audio. Reduced motion, no WebGL, and no JavaScript all kept the text and links.
- The score was measured, not listened to: about -21 LUFS, peak 0.58.
- Not checked: Safari, Firefox, a physical phone, and Lighthouse. The 41px overflow at 820px and the four-page print length match the live site and were left alone.

The portfolio build does not verify the projects.

## Pass: Simpler controls on `local/universe`, 2026-12-22

Dan's feedback on the pass above.

- The theme selector shows icons only. Each control has an accessible name and a matching tooltip on hover and keyboard focus. The five palettes and the saved preference are unchanged.
- The bottom tour bar, its stop markers, "Next", "Portfolio", and the hero's "Tour with music" button are gone. Visitors scroll normally. This replaces the controls described in the pass above.
- Two small controls remain at the bottom left: one "Play music" / "Mute music" button and an icon button that pauses motion. Music still starts only from a click. Past the tour, the music button shows only if music has been used. Under reduced motion the motion button is hidden, because nothing moves.
- Service links on short phones no longer sit under the controls.
- `astro check`, `astro build`, `check:links` (645 references), and all 52 tests passed. Headless Chrome covered mouse, keyboard, 320 to 1280px widths, and reduced motion, with no console errors.

The portfolio build does not verify the projects.

## Pass: The tour is the whole home page, on `local/universe`, 2026-12-22

Dan's feedback on the passes above. `facts.md` is not on this machine, and `src/data/*.json` is unchanged.

- The home page ends after the tour. The sections below it repeated the tour, `/consulting/`, `/resume/`, `/now/`, or the project pages, so they were removed, not moved.
- `/background/` is new. It holds only what no other page covers in full: background and education, and the open-source notes with the cache breakdown. It is in the main navigation, command palette, and sitemap.
- `#projects` and `#contact` now name tour scenes. A small script forwards `#consulting`, `#open-source`, `#experience`, `#how-i-work`, and `#about` from the home page. LinkedIn and X moved into the contact scene.
- "Last verified builds" is no longer rendered. It says an independent tester checks every change, and no independent tester has checked this work. `src/data/tested.json` is kept.
- The section chip, terminal strip, project cards, and in-card demos are kept in the source but not rendered.
- Dan approved the demo phone number on the home page on 2026-12-22.
- The cache figures (81.8%, 93.1%, 51%, 30 prompts) rest on `experience.json` alone. No public source was found.
- `astro check`, `astro build`, `check:links`, and all 53 tests passed. Headless Chrome covered 320, 390, 820, and 1280px. Not checked: Safari, Firefox, a physical phone, screen readers, and Lighthouse.

The portfolio build does not verify the projects.

## Pass: Consulting wording and old links without JavaScript, on `local/universe`, 2026-12-22

Dan approved the merge on 2026-12-23.

- `/consulting/` now carries the sentence "Every setup comes with handover documentation you can run and modify yourself.", word for word from the published home page. For Dan to confirm: the Grok Bot offer does not itself list any documentation.
- The agent reliability and cost review was not restored. Dan removed it from `/consulting/` in `cbb366a` (2026-12-10). The page's meta description still named it, so that phrase was removed.
- Without JavaScript, the five old home page anchors now land on matching links at the end of the tour. With JavaScript they are forwarded as before.
- `astro check`, `astro build`, `check:links`, and all 54 tests passed. Headless Chrome covered the old anchors with and without JavaScript. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Shorter homepage tour scroll, 2026-12-23

Dan reported that the merged particle-field home page felt stuck on each visual. `facts.md` is not on this machine, and `src/data/*.json` is unchanged. Computer mode and project demos were left in place.

Each live scene used a sticky pin inside a 165vh track, so the copy and particles held still for about 65vh before the pin released. The morph then ran over the following screen. Scene tracks are now 128vh, the hero is `calc(122vh - 100px)`, projects are 136vh, and contact is 110vh. The field morphs after a short hold across the rest of the current scene, so the visual follows the scroll. The home page uses native `scroll-behavior: auto`. Scroll listening stays passive. All nine scenes, music, pause, reduced motion, and existing links remain.

- `npm test` passed all 55 tests, including a new source check for the shorter tracks and native scroll.
- `ASTRO_TELEMETRY_DISABLED=1 npx astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints on the inline hash-forward script.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. 19 pages. `check:links` checked 600 local references. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome on the built home page at 1280×800 and 375×812: WebGL field live, 0 console or page errors, 0 horizontal overflow, wheel scrolling moved `scrollY` by the wheel delta, all 9 scenes appeared, and reduced motion hid the pause button while keeping every heading. Lighthouse was not run. A local static server served `dist/` only for this check. Safari, Firefox, and a physical phone were not checked.
- Follow-up: project labels stay on the resting island pose, so the projects scene keeps its particles still until that pin releases. Other scenes still morph after the short hold.

The portfolio build does not verify the projects.

## Pass: Rebase hire page onto current main, 2026-12-24

Rebased `hire-page` onto `origin/main` at `7585f58`, keeping the particle-field homepage, Work with me page, and later main routes. `facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

`/hire/` now says Dan is based in San Francisco and looking for US on-site, hybrid, or US-remote roles, especially in San Francisco, Austin, and New York City, as a US citizen willing to relocate. The project aside reads "Need help with a project instead?" and links to `/work-with-me/`. The homepage hero and contact scene, the noscript homepage links, `/now/`, and the command palette all link to `/hire/`. The sitemap includes `/hire/` with the current main routes.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 56 tests, with no failures and no skips after the build.
- `ASTRO_TELEMETRY_DISABLED=1 npx astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints on the inline hash-forward script.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. 20 pages. `check:links` checked 630 local references. GitHub repo-pulse fetches hit a 403 rate limit; `src/data/repo-pulse.json` was restored and is not part of this change.
- Headless Chrome on the built `/hire/` page at 1280×800 and 375×812: 0 console or page errors, 0 horizontal overflow. Full-page screenshots are `hire-desktop-1280.png` and `hire-mobile-375.png`. The built homepage also showed the `/hire/` links with 0 overflow at those widths. Lighthouse was not run. A local static server served `dist/` only for this check. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Publish Witness Lexington as a free playable game, 2026-12-24

Dan asked to publish the current Witness Lexington build on dangilles.dev. Deployment was confirmed first: GitHub Pages for `Audacity88/audacity88.github.io` uses the Pages workflow on `main`, custom domain `dangilles.dev`, HTTPS enforced, and `https://audacity88.github.io/` redirects to `https://dangilles.dev/`. There is still no CNAME file in the repo; the custom domain is configured in Pages settings.

Copied the current playable static game from `Audacity88/witness-lexington` at `63143ad` into `public/witness-lexington/`: `index.html`, `src/`, `vendor/`, `assets/`, `data/`, `SOURCES.md`, and `CREDITS.md`. The Witness Lexington project demo URL is `https://dangilles.dev/witness-lexington/` with the label `Play the game`. The desktop-shell card and simulacrum note now link to that hosted game. Other projects, verification claims, and the locked eight-project list are unchanged. `tsconfig.json` excludes the hosted game files so `astro check` stays on the site sources.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 56 tests after the build.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 20 pages. `check:links` checked 631 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Lighthouse was not run. No preview or development server was started. Browser play of the hosted game is unverified in this pass. The portfolio build does not verify the projects.

## Pass: Agent-readable discovery files, 2026-12-23

Added a curated `llms.txt`, Markdown copies of the indexable public pages, HTML `rel="describedby"` and `rel="alternate" type="text/markdown"` links, Person/WebSite JSON-LD, and CreativeWork JSON-LD on project pages. Discovery files use the locked eight-project list and existing public copy. Model Picker still has no repository or demo links. noindex demo pages stay out of `llms.txt` and have no Markdown copies. Phone numbers stay out of the new discovery files. Unpublished candidate work stays off the site.

These files can help an agent that already fetches the site find project pages. They cannot make Google Search use a special AI index, force ChatGPT or other assistants to cite the site, or add `Accept: text/markdown` negotiation on GitHub Pages. Live `https://dangilles.dev/llms.txt` still returns 404 until a later approved publish.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording. Project verification claims and the locked list were not changed.

Validation in `/agent/repos/audacity88.github.io`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 20 pages. `check:links` checked 755 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 58 tests after the build, including discovery-file checks for the locked project list, Model Picker link limits, and omitted noindex pages.
- A `/portfolio/` subpath build wrote `llms.txt` and project Markdown with the subpath URLs. `check:links` then failed on pre-existing root `/resume/` and `/resume.pdf` links in the shared shell, which this pass did not change.
- Local validation used Node 22; CI uses Node 24. Lighthouse was not run. No preview or development server was started. Live agent fetches were not tested. The portfolio build does not verify the projects.

## Pass: Publish the daily business journal, 2026-12-25

Added a public read-only Daily Business Challenge journal at `/daily-business/`, with Day 1 at `/daily-business/day-1/`. Entries live in `src/data/daily-business.json` and are validated by `src/data/daily-business.ts`, so a later day is a new JSON object. The journal keeps the source paper background, Georgia headings, rust accents, asterisk mark, and Day 1 flower illustration. Local editing controls, hash routes, and empty demo or notes placeholders are gone. The index explains the 80/20 software-factory framing. Journal pages link back to `/`, `/work-with-me/`, and `/hire/`. The locked eight-project list, main nav, and project pages are unchanged. The sitemap includes the new routes.

Day 1 keeps the supplied title, description, `Work in progress` status, and summary, except one excluded project name from the source snapshot. That name stays out of source files and generated output.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 59 tests after the build, including journal source and built-page checks.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 22 pages. `check:links` checked 667 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome opened the built `/daily-business/` and `/daily-business/day-1/` files at 375×812 and 1280×800. The journal layout, nav, Day 1 card, and summary were visible, with no obvious horizontal overflow in those captures. Lighthouse was not run. No preview or development server was started. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects. This pass does not merge or deploy.

## Pass: Live-site polish from QA, 2026-12-25

Fixed five live-site QA items on the particle-field homepage, command palette, theme menu, and art page. `facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording.

- Command palette ranking now prefers exact and prefix command-name matches over description matches. Typing `:work` and pressing Enter opens `/work-with-me/` instead of the experience heading, whose description is "View work experience".
- At widths up to 760px the header now pushes the desktop and theme controls to the right, matching the existing 420px rule. The theme menu stays inside the viewport. The live site clipped about 4px off the left edge between 600px and 760px because those controls sat on the left and the 230px menu opened leftward.
- With `prefers-reduced-motion: reduce`, homepage scenes drop the sticky pin and long `vh` runway. The still particle field can remain, but the page reads as stacked sections. Pause stays hidden.
- On viewports up to 899px, the projects scene is 112vh instead of 136vh, and the contact pin uses less top padding and more bottom padding so the projects-to-contact handoff stays readable.
- The `/art/` lightbox source link no longer uses `href="#"`. It starts with the first work's original URL and updates when a piece is opened.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 63 tests after the build, with no failures and no skips.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 20 pages. `check:links` checked 630 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome on the built site: desktop 1280×800 and mobile 375×812 homepage, `:work` + Enter to `/work-with-me/`, theme menu at 375, 600, 680, 720, 760, and 1280 with no horizontal overflow, reduced-motion homepage height about 4350px with static pins, `/art/` with no `href="#"` and a working lightbox source link. Lighthouse was not run. A local static server served `dist/` for this check. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: QA follow-up for mobile labels and reduced motion, 2026-12-25

QA on PR #45 found that shortening the mobile projects scene to 112vh released the sticky project labels about 195px before the particle icons left their resting pose, so the labels slid onto the icons at widths up to 899px. The projects-to-contact blank gap also barely changed. Under `prefers-reduced-motion: reduce`, the still canvas still drew project icons and later "Let's talk." over the stacked project names.

The mobile projects scene is 136vh again, matching the island morph window. Contact copy now enters from the top of its pin (`3.25rem` top padding, including the short-height overrides). Once the sticky label overlay releases, those labels hide so they cannot slide onto the still-pinned icons. Reduced motion hides the canvas, including the inline visibility the field script sets while drawing.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 63 tests after the build, with no failures and no skips.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 20 pages. `check:links` checked 630 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome on the built homepage scrolled projects through contact at 375×667, 375×812, 680×800, 820×900, and 1280×800. While the island overlay stayed pinned, labels remained under their icons. After the overlay released, labels hid instead of crossing the icons. Contact copy appeared about 128px after that release on the mobile widths. With `prefers-reduced-motion: reduce` at 375×812 and 1280×800, the canvas stayed hidden and the stacked project names had no particle overlap. Lighthouse was not run. A local static server served `dist/` for this check. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Reduced-motion short-screen padding, 2026-12-25

A review of PR #45 found that the reduced-motion padding reset lost to the short-screen rules. At 375×667 with `prefers-reduced-motion: reduce`, ordinary homepage sections kept `padding-top: 31svh` instead of `3rem`. Below 600px height, the `22svh` and cache `12svh` rules did the same.

The reduced-motion reset now includes those short-screen selectors, so stacked scenes keep `3rem` top padding. The pinned tour still uses the viewport padding when reduced motion is off.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 63 tests, with no failures and no skips.
- `npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 20 pages. `check:links` checked 630 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome with reduced motion measured `48px` top padding on the audit, agent-team, phone-line, fractional, cache, and contact pins at 375×667, 375×812, 375×580, and 1280×800. At 375×667 without reduced motion, those ordinary pins stayed at `206.77px` (`31svh`) and contact stayed at `52px`. The earlier projects-to-contact label check still passed at 375×667, 375×812, 680×800, 820×900, and 1280×800. Lighthouse was not run. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Keep desktop project labels after the island overlay releases, 2026-12-25

Round-2 QA found that `.islands-leaving` hid project labels on desktop after the sticky overlay released, while the particle icons were still on screen. On `main`, those labels stay visible and clickable.

The hide rule now lives only inside `@media (max-width: 899px)`. `stage.ts` also refuses to set `islands-leaving` above that width, and it clears the class on resize. Mobile still hides the labels after release so they cannot slide onto the icons.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 64 tests, with no failures and no skips.
- `npx astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints.
- `npm run build` passed. 20 pages. `check:links` checked 630 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Headless Chrome at 1280×800 and 900×900 kept all eight project labels visible and clickable after the overlay released, including 360px and 520px into the projects scene. Clicking Eyrie opened `/projects/eyrie/`. At 375×812, labels still hid after release and did not overlap the icons. Lighthouse was not run. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Merge staging daily-business journal into live-site polish, 2026-12-25

Merged `origin/staging` (`403c6f3`, including the `/daily-business/` journal from PR #46) into `cursor/live-site-polish-1261`. The only conflict was `PASS_NOTES.md`. Both the journal pass and the four live-site polish passes are kept. Polish files, including the mobile-only `.islands-leaving` hide, and the journal routes, data, sitemap entries, and tests are unchanged from their respective branches.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 67 tests after the build, with no failures and no skips.
- `npx astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints.
- `npm run build` passed. 22 pages. `check:links` checked 666 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Lighthouse was not run. No preview or development server was started. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Merge agent discovery onto staging, 2026-12-24

Merged `origin/staging` at `403c6f3cda638be71c761ebe111668d1af6d8c51` into `cursor/agentic-seo-discovery-cb41` so PR #44 can land on staging. The only conflict was `PASS_NOTES.md`; both the agent-discovery pass and the daily-business journal pass were kept. The journal routes, sitemap entries, and discovery files are all present. `llms.txt` still lists the pre-journal indexable pages from PR #44 and does not yet include `/daily-business/`. Main nav is unchanged.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged.

Validation in `/agent/repos/audacity88.github.io`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 22 pages. `check:links` checked 791 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 61 tests after the build, including discovery-file checks and journal checks.
- Lighthouse was not run. No preview or development server was started. This pass does not merge into `main`, deploy, or enable GitHub Pages. The portfolio build does not verify the projects.

## Pass: Merge latest staging into live-site polish, 2026-12-25

Merged `origin/staging` at `dd358e7`, which includes PR #46 (`/daily-business/`) and PR #44 (agent-readable discovery files), into `cursor/live-site-polish-1261`. The only conflict was `PASS_NOTES.md`. Journal, discovery, and all four live-site polish passes are kept. Polish files, including the mobile-only `.islands-leaving` hide, journal routes, and discovery files are unchanged from their respective branches.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 69 tests after the build, with no failures and no skips.
- `npx astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints.
- `npm run build` passed. 22 pages. `check:links` checked 790 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Lighthouse was not run. No preview or development server was started. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Restore credited MIT-port label on desktop work list, 2026-12-23

The locked `codex-video-vision` card in `src/data/projects.json` already used `Video tools for Codex. A credited port of an MIT-licensed project.` The desktop-mode Work list in `src/components/DesktopShell.astro` shortened that line to `Video tools for Codex.` and dropped the credited-port label. This pass restored the approved one-liner on that list. Verification claims, the 108-test count, the public repository link, the null demo, and the existing test-run capture were left unchanged.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording. Public README for `EyrieCommander/codex-video-vision` still describes a Codex-oriented port of Jordan Vasconcelos's MIT-licensed `claude-video-vision`. Local triage reports under `/Users/dan/portfolio-triage/` were not available here. This pass did not re-run the project's own tests.

Validation in `/agent/repos/audacity88.github.io`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 hints on the inline hash-forward script. 20 pages. `check:links` checked 631 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 56 tests after the build, including a check that the homepage, project page, desktop source, and built desktop script keep the credited MIT-port label.
- Lighthouse was not run. No preview or development server was started. Desktop-mode interaction was checked in generated HTML and the built script, not in a browser. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Scope homepage MIT-port check to the project entry, 2026-12-23

Code review found that `home.includes('credited port of an MIT-licensed project')` could pass from the DesktopShell card even if the homepage `codex-video-vision` one-liner lost that label. The built homepage contains the label twice: once in the desktop card and once in the island entry. The test now reads the `data-island="codex-video-vision"` list item and checks that one-liner. Desktop source and built-script checks are unchanged. Project copy and verification claims were not changed.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged.

Validation in `/agent/repos/audacity88.github.io`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 hints on the inline hash-forward script. 20 pages. `check:links` checked 631 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 56 tests after the build.
- Lighthouse was not run. No preview or development server was started.

The portfolio build does not verify the projects.

## Pass: Merge MIT-port label onto staging, 2026-12-24

Merged `origin/staging` at `dd358e79c4c96b9fb3eed3aba4c2fa924f419ec8` into `cursor/codex-video-vision-mit-label-0940` so PR #41 can land on staging. The only conflict was `PASS_NOTES.md`; staging's agent-discovery, daily-business journal, and staging-merge notes were kept, and PR #41's MIT-port notes were kept. The desktop work list still uses `Video tools for Codex. A credited port of an MIT-licensed project.` The homepage check still reads the `data-island="codex-video-vision"` entry.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording. Project verification claims and the locked list were not changed.

Validation in `/agent/repos/audacity88.github.io`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 22 pages. `check:links` checked 791 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 61 tests after the build, including the scoped MIT-port checks, discovery-file checks, and journal checks.
- Lighthouse was not run. No preview or development server was started. This pass does not merge into `main`, deploy, or enable GitHub Pages. The portfolio build does not verify the projects.

## Pass: Restore Tono4 in desktop mode, 2026-12-24

Desktop mode listed seven of the locked eight projects and omitted Tono4. Added the Tono4 desktop window, work-list entry, and window ID using the existing approved Tono4 copy: title, one-liner, description, GitHub link, and the pending simulator note. No screenshots or demo were added. The desktop work-list one-liner for codex-video-vision now keeps the credited MIT-port label. The eight-project lock, Model Picker link rules, ChatGenius code-only presentation, and other approved copy are unchanged. No new project cards were added.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 57 tests after the build, including a new desktop lock check.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 20 pages. `check:links` checked 631 local references across 21 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Lighthouse was not run. No preview or development server was started. Desktop-mode interaction was checked in source and built HTML only. The portfolio build does not verify the projects.

## Pass: Merge Tono4 desktop restore onto staging, 2026-12-24

Merged `origin/staging` at `b0fba5ca3238b57eedb93218cf595b03006cd2f6` into `cursor/desktop-tono4-lock-c4d1` so PR #43 can land on staging after PR #41. The only conflict was `PASS_NOTES.md`. Staging's agent-discovery, daily-business journal, MIT-port, and staging-merge notes were kept, and the Tono4 desktop notes were kept. Desktop mode still lists the locked eight projects, including Tono4. The desktop work list still uses `Video tools for Codex. A credited port of an MIT-licensed project.`

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording. Project verification claims and the locked list were not changed.

Validation in `/agent/repos/audacity88.github.io`:

- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 22 pages. `check:links` checked 791 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` passed all 62 tests after the build, including the desktop lock check, MIT-port checks, discovery-file checks, and journal checks.
- Lighthouse was not run. No preview or development server was started. This pass does not merge into `main`, deploy, or enable GitHub Pages. The portfolio build does not verify the projects.

## Pass: Merge MIT-port and Tono4 desktop restore into live-site polish, 2026-12-25

Merged `origin/staging` at `0ead1af`, which includes PR #41 (credited MIT-port label) and PR #43 (Tono4 in desktop mode), into `cursor/live-site-polish-1261`. The only conflict was `PASS_NOTES.md`. Polish, journal, discovery, MIT-port, and Tono4 desktop notes are all kept. Desktop mode still lists the locked eight projects, including Tono4. The desktop work list still uses `Video tools for Codex. A credited port of an MIT-licensed project.` Polish files, including the mobile-only `.islands-leaving` hide, and the `/daily-business/` routes are unchanged.

`facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 70 tests after the build, with no failures and no skips.
- `npx astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints.
- `npm run build` passed. 22 pages. `check:links` checked 790 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Lighthouse was not run. No preview or development server was started. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Pass: Document the staging branch and merge workflow, 2026-12-25

Added a **Branch & merge workflow** section at the top of `AGENTS.md` for coding agents and Grok Build threads. Feature work branches off `staging` and opens PRs targeting `staging`. Agents may merge those PRs into `staging` after CI, `npm run build`, and `npm test` pass, including when CodeRabbit is rate-limited or only minor non-blocking nits remain. `main` still deploys live to `https://dangilles.dev/` through `.github/workflows/deploy.yml`. Merging into `main` or deploying to production still needs Dan's explicit approval; after `staging` is verified, agents open a promotion PR from `staging` to `main` and wait. The earlier keep-work-local bullet now follows that workflow so staging commits, pushes, and feature PRs are allowed.

The content lock, exclusions, `facts.md` provenance, static/accessible/lightweight rules, and build/test checks are unchanged. `facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io`:

- `npm test` passed all 70 tests after the build, with no failures and no skips.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 2 pre-existing hints. 22 pages. `check:links` checked 790 local references across 23 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- Lighthouse was not run. No preview or development server was started. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects. This pass does not merge into `main` or deploy.

## 2026-12-27: Reconcile Universe for promotion #50

Kept the staging tour and tests in all six add/add conflicts with main. The resolved site matches staging at 128b940. Experience copy retains the October 29 publication approvals recorded in the data, which supersede the earlier brief, and the explicit demo/pilot, not-production limitation.

Validation scope: clean Mac mini archive, Node 24.24.0, portfolio tests before and after the static build. No browser or Lighthouse checks. The install reported seven existing advisories (four moderate, two high, one critical). No dependency changes.

## 2026-12-31: Tokens to Burn, issue 01

Added the unlisted, noindex issue at `/tokens-to-burn/`, with separate pages for the village replay and puzzle editor, a link to the worm simulation, and expandable usage totals. Readers review an email draft with a required project URL and an optional token estimate. No submissions are sent automatically.

Built from staging at 58f53be with Node 24.24.0. All 83 post-build tests passed. The link check covered 840 references across 27 HTML pages. All eight built files matched the approved draft byte for byte. Verified the token sums, form requirements and absence from the homepage, sitemap and llms.txt. Reviewed the brief, experience flags and both resume formats; the later publication approvals and demo/pilot limits remain unchanged. No new browser, Lighthouse or live-site checks.

## 2027-01-01: Restore `main` as the default branch

Updated the **Branch & merge workflow** in `AGENTS.md`. GitHub's repository default branch is `main`. Small changes are committed and pushed to `main` directly. `staging` is kept for larger integrations. `main` still deploys live to `https://dangilles.dev/` through `.github/workflows/deploy.yml`. The eight-project lock, content exclusions, `facts.md` provenance, and the other existing rules are unchanged. `facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

Validation in `/tmp/audacity88-default-branch-main` with Node 24.24.0:

- `npm test` before the build: 75 passed, 8 skipped because there was no build yet, 0 failed.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 3 hints. `check:links` checked 840 local references across 27 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` after the build passed all 83 tests, with no failures and no skips.
- Lighthouse was not run. No preview or development server was started. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## 2027-01-01: Day 1 Eve and journal restyle

Replaced the Day 1 florist placeholder with Eve, grounded in the public Meet Eve and consulting copy. The journal introduces Eve as an AI assistant before the phone-line details, links the demo to `/meet-eve/`, and leaves the phone number and private details out. The summary repeats the public Meet Eve status that a browser version is a work in progress and isn't publicly available yet. Learnings stay empty. The Eve demo notice on the entry page is shown only when the demo is `/meet-eve/`.

Restyled `/daily-business/` and Day 1 to match the rest of dangilles.dev and the Meet Eve page: site header, palette, and footer; mono eyebrows; calm surface cards; and a small assistant mark in place of the paper-and-flower journal look. `src/layouts/Layout.astro` now accepts optional Open Graph type and image alt text so Day 1 can stay an article. The eight-project lock and content exclusions are unchanged. `facts.md` at `/Users/natalie/Development/portfolio-brief/facts.md` is not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and the published demo/pilot, not-production wording.

Validation in `/agent/repos/audacity88.github.io` with Node 24.24.0:

- `npm test` before the build: 75 passed, 8 skipped because there was no build yet, 0 failed.
- `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed. `astro check` reported 0 errors, 0 warnings, and 3 hints. `check:links` checked 859 local references across 27 HTML pages. The build refreshed `src/data/repo-pulse.json`; that file was restored and is not part of this change.
- `npm test` after the build passed all 83 tests, with no failures and no skips.
- Built journal pages were checked in headless Chrome at desktop and mobile widths. Lighthouse was not run. No preview or development server was started. Safari, Firefox, and a physical phone were not checked.

The portfolio build does not verify the projects.

## Daily Business Challenge — 2027-01-01

Rebuilt the two journal pages around an original SVG receipt printer and Eve switchboard. The three controls change the illustration and caption, including a clearly labelled sample call. Motion is finite and respects reduced motion. Removed private workflow and unreleased product references from Day 1. Kept the public demo disclaimer once. Rechecked the portfolio brief and experience approval and pilot wording. The project list, homepage and both SME directories are unchanged.

On Node 24.24.0, npm run build passed with 0 errors, 0 warnings and 10 hints. The link checker covered 953 local references across 29 pages. All 83 tests passed. Headless Chrome loaded built files via request interception at 1440, 768, 390 and 320 px. Checked keyboard and click interaction, overflow, dark palette and reduced motion. No development server, Lighthouse, physical device or phone service test.

## Day 1 summary — Eve’s vision

Updated only the Day 1 summary on the public site. The example of two personal assistants coordinating through A2A describes a goal. Rechecked the brief and experience wording. Node 24.24.0 build and 83 tests passed. Verified both rendered paragraphs locally. No agent service or call was exercised.

## 2027 ship calendar and reader feedback

Added an annual ship calendar, totals for logged metrics, a prediction slot and challenge rules. The printer explains the challenge. Feedback is local to the browser. A second positive press offers an email draft for project updates. No email is stored by the site and no subscription is created. The Eve entry data is unchanged from c033f7e.

The Node 24.24.0 build checked 954 references across 29 pages. All 83 tests passed. The optional public repository activity refresh was rate limited and its generated changes were discarded. Reviewed the experience approval and pilot wording against the brief. Checked both built routes in headless Chrome at 320, 390, 768 and 1440 px, including the build-log jump, all 365 dates, reduced motion, saved choices, blocked storage and draft URL. No email was sent. No physical device or Lighthouse run.

## Portfolio restyle and navigation

Added a screen-only portfolio stylesheet, a Beijing–Chicago illustration, a service index with a direct brief-builder link, and Consulting and Hire in the portfolio header and footer. Kept the brief URL, journal layout, print stylesheet and standalone demos intact. Updated the tour palette and exits.

Node 24 build and link check passed. All 83 tests passed. Local Chrome checked generated pages at 320, 375, 800 and 1300 CSS pixels and exercised the brief form. Compared generated journal HTML with the pre-edit build. No physical device or Lighthouse run. The public repo-pulse refresh encountered API rate limiting on a repeat build, so its generated change was excluded.

## Portfolio previews and public Eve page

Added 20 route-specific social cards. Run `node scripts/generate-social-cards.mjs` with local Chrome to regenerate the checked-in PNGs and Eve illustration. Bump the filename version in src/data/social-cards.mjs when replacing cards. The journal retains its own preview settings. The public /eve/ page and noindex /meet-eve/ alias share one component. The live line and setup links replace the disabled demo control. Assistant-to-assistant scheduling remains an idea.

Node 24.24.0 build checked 1,072 references in 30 HTML pages. All 85 tests passed. Checked both Eve routes in local Chrome at 320, 375, 800 and 1300 CSS pixels and reviewed the card sheet. No calls, emails, social posts, physical devices or Lighthouse runs. Rechecked the experience approval and pilot wording. Excluded rate-limited repo-pulse output.

## Day 1 figures, live Eve links and reader votes

Recorded estimated time, allocated spend and cash net separately. Both journal routes share a 1200 × 630 card and distinguish Eve’s website launch from the existing assistant. Added the live app beside Eve’s setup link. Votes use the public Worker, remember only confirmed choices and keep the email request in a dialog.

Node 24.24.0 build checked 1,072 local references across 30 pages. All 85 tests passed. The optional repository activity refresh hit public API rate limits and its generated changes were excluded. Reviewed experience flags and pilot wording against the brief. Headless Chrome at 320, 390, 768 and 1440 px verified fixed control positions, overlay, switching, reload and offline handling with simulated votes. Live GET and CORS preflight passed. No production votes or emails submitted. No physical device or Discord client check.

## Background stack, folded resume, and route cleanup

Stacked the selected ZeroClaw pull requests on `/background/` with click, tap, keyboard, and a counter. Folded the resume into `/background/#resume` and redirected `/resume/` there. Moved consulting onto `/work-with-me/`, redirected `/consulting/` and `/offers/`, and removed `/hire/`. Turned `/property/` into `/working-on/` with the existing property copy as one section. Kept Work with me in the top nav and removed Consulting and Hire from the footer. Replaced the homepage phone-line number with a Meet Eve link. Reworked the homepage service scenes into one progression: sort the work, two to four weeks, then an agent with limits. Kept the original portfolio layout.

`facts.md` was not on this machine, so experience copy was checked against `src/data/experience.json` only. Approval flags and demo/pilot wording were left unchanged. `/work-with-me/` still lists the earlier track lengths of one to two weeks and three to six weeks.

Node 24.24.0 `npm test`, `npx astro check`, and `npm run build` passed. The link check covered 913 local references across 30 HTML pages. `astro check` reported 0 errors, 0 warnings, and 10 existing hints. The repository activity refresh succeeded and its generated `repo-pulse.json` change was excluded. Headless Chrome checked the homepage, background, working-on, and work-with-me pages at 1280×800 and 375×812, including the PR stack, resume expand, Meet Eve link, nav, and footer. No Lighthouse run, physical device, call, or email.

## Review follow-up: print, focus, headings, and redirect canonicals

Keyboard navigation on the ZeroClaw stack now moves focus to the newly active pull-request link when the previous card link had focus. Previous and Next keep focus when those buttons change the card. Printing `/background/` hides the About and Open-source sections, keeps the name and resume, and shows the full resume even when the details element is closed. Working-on section headings for Eve and property keep their local sizes; the Meet Eve page title is unchanged. `/consulting/`, `/resume/`, and `/property/` canonicals now use the configured site origin and base path.

The homepage still says “Two to four weeks” for the first service step, as requested. `/work-with-me/` still lists the earlier published track lengths of one to two weeks and three to six weeks.

`facts.md` was still unavailable. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot wording.

Node 24.24.0 `npm test`, `npx astro check`, and `npm run build` passed again. The link check covered 916 local references across 30 HTML pages. Headless Chrome measured working-on headings at 1280 and 375, confirmed Eve page title sizing, moved stack focus with ArrowRight, kept button focus on Next, and confirmed print media shows the closed resume body while hiding About and Open-source. No Lighthouse run.

## Site links, redirects, and Day 1 ledger

Pointed the Desktop control and the `:desktop` command at `/universe/`. Updated the three old Universe homepage forwards so cache and open-source go to `/background/#open-source` and How I work goes to `/background/#resume`. Added Daily business and Eve to the header and homepage links. Merged the stale `/now/` copy into `/working-on/` and redirected `/now/` there. Redirected `/meet-eve/` to `/eve/`. Kept `/work-with-me/` indexable and in the sitemap, pointed `/offers/` at it, and preserved or mapped `/consulting/` hashes onto the matching Work with me sections.

Day 1 extra cash spend is `$0`. The ledger now shows 36.7M tokens used in Eve coding threads on Jan 1, 2027, covered by existing subscriptions including 1,796 GitHub Copilot AI credits, and the same tokens at published API prices as `~$28.20`. The note covers the 6 measured T3 Code threads in the Eve project; one failed thread recorded no tokens, and staging voice tests and Grok Bot are separate. The original non-notebook portfolio layout is unchanged.

`facts.md` was not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot wording.

Node 24.24.0 `npm test` passed 86 tests. `npx astro check` reported 0 errors, 0 warnings, and 10 existing hints. `npm run build` passed, and the link check covered 924 local references across 30 HTML pages with zero broken links. The repository activity refresh succeeded and its generated `repo-pulse.json` change was excluded. Headless Chrome at 1280×800 and 375×812 confirmed the Desktop toggle and `:desktop` open `/universe/`, both daily-business ledgers show `$0` spend plus the token figures, `/now/` lands on `/working-on/`, `/meet-eve/` lands on `/eve/`, `/work-with-me/` has no `noindex`, `/consulting/#ai-phone-line` keeps that hash, `/consulting/#offers-title` maps to `#work-title`, and the top nav stays unclipped. At 1280 the nav is one row; at 375 it wraps to two rows with no horizontal overflow. No Lighthouse run, physical device, call, or email.

## 2027-01-02: Homepage style choices

Restored Classic as the homepage default, kept the grid design as Grid, and added Press with serif headings and paper tones. The theme menu saves homepage style separately from the color palette. Other routes keep their previous styling. Reviewed experience flags and pilot wording against the brief and recorded approvals; no content changes.

Mac mini: npm ci, npm run build, 916 link checks across 30 pages and all 85 tests passed. Offline Chrome confirmed the default, switching and persistence, menu bounds, Escape and Background isolation at 320, 390, 768 and 1440px with light and dark system preferences represented. No physical device or Lighthouse checks. Generated activity data excluded.

## Day 1 approval-card screenshots

Added Dan's cropped before-and-after captures of Eve's in-chat approval flow to `/daily-business/day-1/`. The files live in `public/images/daily-business/` at 1175px width: `approval-card-before-cropped.png` and `approval-card-after-cropped.png`. Each figure has alt text and a caption for Bob's test message. Merged `origin/main` (`018f8d3`) so the branch stays current with the homepage Classic, Grid, and Press styles.

`facts.md` was not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot wording.

Node 24.24.0 `npm test` passed 86 tests. `npx astro check` reported 0 errors, 0 warnings, and 10 existing hints. `npm run build` passed, and the link check covered 926 local references across 30 HTML pages with zero broken links. The repository activity refresh succeeded and its generated `repo-pulse.json` change was excluded. Headless Chrome at 1280×800 and 375×812 loaded both screenshots, showed the captions, and found no horizontal overflow. No Lighthouse run, physical device, call, or email.

## Review follow-up: tablet header wrap and ledger nits

Raised the `global.css` header wrap breakpoint to 1180px so Daily Business pages and Classic/Press homepages wrap the seven-link nav before tablet widths. Nav labels stay on one line. The consulting redirect now uses `Object.hasOwn` for hash lookup. The Desktop control’s accessible name includes “Desktop”. The Day 1 token date label is derived from the entry day.

`facts.md` was not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot wording.

Node 24.24.0 `npm test` passed 86 tests. `npx astro check` reported 0 errors, 0 warnings, and 10 existing hints. `npm run build` passed, and the link check covered 926 local references across 30 HTML pages with zero broken links. The repository activity refresh succeeded and its generated `repo-pulse.json` change was excluded. Headless Chrome checked the homepage and `/daily-business/` at 1280×800, 820×800, 768×800, and 375×812: no horizontal overflow, no multi-line nav labels, and the theme control stayed inside the header. `/consulting/#offers-title` still maps to `/work-with-me/#work-title`. No Lighthouse run, physical device, call, or email.

## Day 1 screenshot tap-to-zoom

Made the Day 1 approval-card screenshots on `/daily-business/day-1/` tap-to-zoom. Each figure keeps its caption and alt text, and the image is wrapped in a link to the full PNG so the capture still opens without JavaScript. With JavaScript, a native `<dialog>` lightbox follows the `/art/` pattern: close button, backdrop click, Escape, and focus return to the thumbnail. The lightbox shows the 1175px capture at full size in a scrollable, pinch-friendly stage, plus an Open full size link. Reduced-motion preferences disable dialog animation. The original non-notebook portfolio design is unchanged.

`facts.md` was not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot wording.

Node 24.24.0 `npm test` passed 86 tests. `npx astro check` reported 0 errors, 0 warnings, and 10 existing hints. `npm run build` passed, and the link check covered 928 local references across 30 HTML pages with zero broken links. The later repository activity refresh hit GitHub rate limits; the generated `repo-pulse.json` change was excluded. Headless Chrome opened `/daily-business/day-1/` at 1280×800 and 375×812, opened both screenshots in the lightbox, closed with Escape, the close button, and the backdrop, restored focus, found no console errors, and found no horizontal page overflow. On mobile the full-size image stayed 1175px wide and the stage scrolled sideways so the chat text could be read. No Lighthouse run, physical device, call, or email.

Follow-up: the lightbox now resets the stage scroll after `showModal()`, so reopening a screenshot at 375px starts at the top-left instead of the previous pan offset. Headless Chrome confirmed that reset for the same screenshot and the other screenshot. `npm test`, `npx astro check`, and `npm run build` still passed.

## Irreducible explainer at `/irreducible/`

Added the standalone Vite/React Irreducible source under `apps/irreducible/`. The portfolio build installs that app, sets Vite `base` to `/irreducible/`, and copies the static output into `public/irreducible/` so Astro publishes it at `/irreducible/`. Hashed JS/CSS load from `/irreducible/assets/`. Favicon and Open Graph image use relative paths. The bundled PyPhi 2.0 `site_data.json`, dark-mode default, Light/Dark toggle, animations, and interactive scenes stay in the app. The locked eight-project list, sitemap, and `/daily-business/day-1/` are unchanged. Like `/witness-lexington/`, the standalone page is served from `public/` and stays out of the sitemap.

`facts.md` was not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot wording.

Node 24.24.0 `npm test` passed 88 tests. `npx astro check` reported 0 errors, 0 warnings, and 10 existing hints. `npm run build` passed, and the link check covered 929 local references across 31 HTML pages with zero broken links. The repository activity refresh succeeded and its generated `repo-pulse.json` change was excluded. Headless Chrome loaded `/irreducible/` at 1280×800 and 375×812: dark mode by default, Light/Dark toggle worked, Ping A / snip / Flip A updated the live captions and stage, Nerd mode opened, hashed assets returned 200, console errors were empty, and the page had no horizontal overflow. The nerd-mode table scrolls inside its wrapper on a 375px viewport. No Lighthouse run or physical device.

## Day 1 ledger token columns

Folded the Day 1 token figures into the shared daily-business ledger strip. `/daily-business/day-1/` and `/daily-business/` now show seven columns in one card: Build day or Days shipped, Hours, Spend, Revenue, Net, Tokens (`36.7M`), and API equiv. (`~$28.20`). The separate second token bar is gone. The footnote still records the 2 estimated hours, `$0` extra cash, 36.7M Eve-thread tokens including 1,796 GitHub Copilot AI credits, the ~$28.20 published API equivalent, and the 6 measured T3 Code threads. Seven-column strips stay in one row on a 1280px desktop and wrap to the existing two-column score-strip grid below 1100px.

`facts.md` was not on this machine. `src/data/experience.json` was re-read and left unchanged, including approval flags and demo/pilot wording.

Node 24.24.0 `npm test` passed 88 tests. `npx astro check` reported 0 errors, 0 warnings, and 10 existing hints. `ASTRO_TELEMETRY_DISABLED=1 npm run build` passed, and the link check covered 930 local references across 31 HTML pages with zero broken links. The repository activity refresh hit GitHub rate limits; the generated `repo-pulse.json` change was excluded. Headless Chrome checked `/daily-business/day-1/` and `/daily-business/` at 1280×800, 820×800, and 375×812: seven ledger columns in one row at 1280, a balanced wrap with Build day or Days shipped spanning the first row at 820 and 375, matching uppercase mono headers, the footnote intact, no leftover token bar, and no horizontal overflow. No Lighthouse run, physical device, call, or email.

## Rowan to now at /rowan/

Published the self-contained "Rowan to now" interactive timeline as a static page at `public/rowan/index.html`. It adds a home link, meta description and favicon, and uses public-friendly source wording with no local usernames. Added a Rowan link to the main nav after Eve. The sitemap was left unchanged, matching the `/irreducible/` convention.

Node 24.24.0 `npm test`: 78 passed, 10 skipped. `astro check` reported 0 errors and 0 warnings. `astro build` passed, and the link check covered 949 references across 31 HTML pages with no broken links. Headless Chromium checked the homepage at 1280, 820, 768 and 375 px: 8 nav links, no overflow and no multi-line labels. `/rowan/` loaded from the nav with no page errors. No Lighthouse run and no physical device.

## Rowan page in the site style

Moved "Rowan to now" from a standalone static file (`public/rowan/index.html`) into an Astro route, `src/pages/rowan.astro`, that uses the shared Layout. The page now has the site header, nav, footer, command palette and theme control. The hero matches `/working-on/` and `/eve/`: a mono eyebrow, a display headline with a Georgia italic accent, and a lede. The interactive timeline sits in a bordered card with a hard offset shadow. All widget colors come from `.rowan-page` custom properties for the default, light, mono and ocean palettes, so the SVG follows theme changes. The widget script is wrapped in an IIFE that exposes only `window.rowan` as a test hook. Its CSS is scoped to `.rowan-page` so it can't collide with site chrome. On portrait screens the scrubber's tick marks have no labels because the stage tabs already name each stage. `/rowan/` now sets `aria-current` in the nav and is in the sitemap, and the sitemap test includes it. It uses the default social card.

Node 24 `npm test`: 87 passed, 0 failed. `astro check` reported 0 errors and 0 warnings. `astro build` passed, and the link check covered 973 references across 31 HTML pages with no broken links. Headless Chromium checked every stage at 1280×900 and 390×844: no clipped or overlapping labels, no horizontal overflow, the tooltip shows, Play works, and there are no page errors. Tick labels do not collide at 320, 375, 390, 768 or 1280 px. Screenshots were checked in the default, light, mono and ocean palettes. No Lighthouse run and no physical device.
