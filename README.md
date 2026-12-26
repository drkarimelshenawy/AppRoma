# AppRoma

Official bilingual app storefront for https://approma.pages.dev/.

- Website source: `site/`. Keep the current visual identity, Arabic/English and light/dark appearance.
- CashTracker release metadata and APK links are read from the official public GitHub repository. Only stable releases with the expected uploaded APK asset are accepted. When GitHub is unavailable, known releases remain listed and the download button uses the saved direct APK URL. Store visitors are not linked to repository homepages.
- Tests: `node --test tests/releases.test.cjs`.
- Production hosting: existing Cloudflare Pages project `approma`. Keep its URL and deployment history. Publish only `site/` using Wrangler on the existing production branch; no APK build or AppCore publication is performed by AppRoma.
- To enable GitHub-to-Pages continuous deployment, use the repository's GitHub Actions secrets for a Cloudflare Pages Edit API token and account ID (never commit credentials). See https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/.
