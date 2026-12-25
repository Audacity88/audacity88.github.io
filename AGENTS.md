# Portfolio instructions

## Branch & merge workflow

These rules apply to all coding agents and Grok Build threads.

- Default / integration branch: `staging`. Always branch off `staging` and open PRs targeting `staging` by default. GitHub's repository default branch is `staging`.
- Merging to `staging`: Agents may merge feature PRs into `staging` once CI, `npm run build`, and `npm test` pass, so changes can be integrated and tested together. CodeRabbit rate limits and minor non-blocking nits do not block a staging merge.
- Promoting to production (`main`): `main` deploys live to `https://dangilles.dev/` via `.github/workflows/deploy.yml`. Never merge directly into `main` or deploy to production without Dan's explicit approval. Once changes are verified on `staging`, open a promotion PR from `staging` to `main` and wait for Dan's go-ahead.

- Use `/Users/natalie/Development/portfolio-brief/facts.md` as the only source of biographical and experience facts. Preserve the project seeds explicitly supplied in the task. Treat triage as untested context.
- Follow the Branch & merge workflow above for `staging` commits, pushes, and feature PRs. Do not merge into `main`, deploy, mutate production GitHub state, or enable GitHub Pages without Dan's explicit approval.
- Do not publish phone numbers, addresses, family details, private repository links, or Superbuilders project cards, links, or screenshots.
- Keep client and partner names as approval placeholders in `src/data/experience.json`. Render only neutral approved descriptions when `needsDanOk` is true. Never render the placeholder itself.
- Keep projects in `src/data/projects.json`. Dan's 2:10 PM ET content lock supersedes the older project brief: exactly eight visible projects in this order: `eyrie`, `swift-ship`, `witness-lexington`, `model-picker`, `codex-video-vision`, `codex-skills`, `chatgenius`, `tono4`. Preserve all supplied verification claims and numbers. Witness Lexington and Model Picker keep their Eyrie-approved copy. Model Picker must have no repository or demo links, teammate names or quotes, employer name, or employer infrastructure details. Preserve the video tool's credited MIT-port label. ChatGenius is code only with no demo. New projects require approval and default to `pending-verification`. Hide demo links when `demo` is null. A portfolio build does not verify projects.
- Source project case studies only from the verified project list, Eyrie's project reports and READMEs under `/Users/dan/portfolio-triage/`, or public repository READMEs. Keep source provenance in `caseStudy.sourceNotes`; distinguish source-level capabilities from verified behavior and preserve known failures and upstream attribution.
- Never fabricate screenshots or demo images. Keep the existing approved genuine captures, including the two newly visible projects. Use honest first-run, sign-in, title-screen, or start-screen captions. Resize or convert formats without changing content. Leave other media slots empty or use clearly labeled CSS or SVG placeholders.
- Display only the approved total label `750+ merged pull requests`, linked to the upstream search in `facts.md`. Keep `src/data/opensource.json` count `display: true`; never render the exact internal value or another total.
- Keep the site static, accessible, responsive, and lightweight. Respect system color preferences and persist explicit theme choices.
- Run `npm run build` and resolve all build errors before completing a pass. Append its changes and validation limits to `PASS_NOTES.md`.
- For this content-locked deep-work task, Lighthouse is handled outside Codex. Skip Lighthouse and do not start any preview or development server. This supersedes the earlier performance-download instructions.
- Every pass, re-read `facts.md` and reconcile `src/data/experience.json` and all rendered experience copy, including approval flags and explicit demo/pilot, not-production wording.
- Apply the task's hard content exclusions to source files, notes, helper fixtures, and generated output. There are no reserved hidden projects in the current locked list. Keep literal exclusion patterns only in `tests/data.test.mjs`, and validate project IDs and all project text. Retain generic hidden-record safeguards for public data, cards, routes, sitemap, metadata, and verification. Do not open or use the Witness Lexington checkout under `/Users/dan/portfolio-triage/repos/`.
