# Own Your World

When someone asks for a personal site, read [START_HERE.md](START_HERE.md) first. Use their language. The sample person and every project in `content/example.json` are fictional. Start a new personal profile in ignored `my-world.json` or reuse their existing project. Keep private material outside the repository. Ask before any upload, paid action, DNS change or deployment unless already authorized.

## Working on the framework

- `index.html` is a generated, standalone studio. Edit `src/`, then run `node scripts/build.mjs --demo` and commit the result with its source. Never bake an individual's personal draft into the studio.
- Node 20+ builds with no installation. `node scripts/build.mjs my-world.json` creates the private user's publishable `dist/index.html`. Do not upload the repository or backup as a personal site.
- Keep Node and browser exports on the same code path. Validation, escaping, the content security policy and license notices belong in both outputs.
- Do not add analytics, remote scripts, external fonts or network calls to the standalone site by default. Use ordinary escaped text for content.
- To change the 3D models, edit `src/world/`, regenerate stills with `npm run posters`, review the compositions and rebuild the demo. Retain keyboard and touch interaction, motion controls and stills.
- `node --test tests/*.test.mjs` needs only Node. Run `npm ci` for browser checks, set `CHROMIUM_PATH` to your installed Chrome/Chromium if needed and run `npm run test:browser`. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
- Before publishing code, check the staged files for any personal data and secrets. Use the MIT license for original work and preserve third-party notices in `vendor/NOTICE.txt`.
