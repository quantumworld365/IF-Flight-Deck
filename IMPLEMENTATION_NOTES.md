# IF Flight Deck — implementation update

## Changes in this build

- Kept the existing performance calculator and its current outputs.
- Added a prominent simulator-estimate / not-validated notice to the performance tab.
- Removed dispatch approval language and replaced it with a fixed not-validated estimate label plus descriptive model flags.
- Relabelled takeoff thrust, trim, landing speeds/distances and descent outputs as estimates.
- Added a non-operational disclaimer to copied takeoff briefings.
- Added a caution to the holding-entry helper and quick route fuel estimator.
- Corrected PWA icon declarations to use real 192×192 and 512×512 PNG files.
- Made service-worker registration relative to the deployed project-site path.
- Added versioned app-shell/runtime caching with an offline navigation fallback.
- Changed sound-effect URLs from GitHub raw-content URLs to local repository assets so they can be cached with the app.

## Important limitations

- Performance formulas have **not** been validated against aircraft manufacturer data or Infinite Flight test flights. All such outputs remain simulator estimates.
- The service worker has been syntax-checked, but offline behaviour still needs browser/Android testing after deployment.
- Remote aircraft photographs, live METAR requests, SimBrief imports and other third-party services still require an internet connection unless separately cached or stored.
- Tailwind and Google Fonts are cached after a successful online load; first installation still requires network access for those external resources.
- This app is a simulator companion, not certified real-world flight-planning software.

## Deployment

1. Extract this ZIP.
2. Upload/replace the repository files while preserving the repository's root-level structure.
3. Commit and push to the GitHub Pages publishing branch.
4. Open `https://quantumworld365.github.io/IF-Flight-Deck/` online once and allow the service worker to install.
5. Test offline mode in Chrome on Android. If an older version remains, close the installed app, reopen the site in Chrome, and allow the updated service worker to activate.
