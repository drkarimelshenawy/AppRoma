# AppRoma

Official bilingual app storefront for https://approma.pages.dev/.

- Website source: `site/`. Keep the current visual identity, Arabic/English and light/dark appearance.
- CashTracker release metadata and APK links are read from the official public GitHub repository. Only the latest stable version with the expected uploaded APK asset is shown. Earlier versions remain in GitHub for rollback, but are not offered in the public store. When GitHub cannot verify a release, the store hides the download until verification is available rather than falling back to an older APK. Store visitors are not linked to repository homepages.
- Tests: `node --test tests/releases.test.cjs`.
- Production hosting: existing Cloudflare Pages project `approma`, connected to GitHub `main`. Framework preset: None; build command: empty; output directory: `site`; root: repository root. Cloudflare deploys directly after a push to `main`; preserve the existing URL and history. No APK build or AppCore publication is performed by AppRoma.
- GitHub Actions deployment is manual-only as a fallback. Normal Cloudflare Git deployments do not require a repository API token or GitHub Actions minutes. Never commit credentials.
