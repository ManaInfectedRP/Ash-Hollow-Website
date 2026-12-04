# Agent rules – Ash & Hollow website

Standing instructions from the site owner for any coding agent working in this repo.

## Always push to `main` after an update

When a change to the site is done – content synced, a page changed, a game added – run
`node tools/build.mjs`, check the result in the preview, then commit and **push to `main` without asking**.
A push deploys the live site (GitHub Pages, `.github/workflows/pages.yml`); that is intended.

- Commit straight on `main`, no branches or pull requests.
- Don't push work that is half done or that you could not verify; say what is missing instead.
- Never force-push.
