# snapchat-archive

Safe, local-first tooling for inspecting and eventually organizing a Snapchat My Data export for your own account.

This project is for personal data portability and local archiving. It does not ask for credentials, and credentials should never be placed in code, config files, tests, Git history, or automation scripts.

Raw exports and generated artifacts stay private on your machine. The `data/raw-export`, `data/processed`, `data/metadata`, `downloads`, `logs`, and `output` folders are gitignored, with `.gitkeep` files preserving the project structure.

## Current Phase

The first phase is export inspection only:

1. Place the unzipped Snapchat export contents into `data/raw-export`.
2. Run `npm run inspect:export`.
3. Review discovered JSON, HTML, image, video, CSV, and unknown file structure.
4. Later, run parser and organizer scripts once the export schema is understood.

No Snapchat Web downloading or scraping is implemented.

## Future Browser Automation

A later phase may use Playwright with a separate browser profile. It should not automate your normal Chrome profile. You would manually log in to Snapchat inside that isolated automation profile, and any automation should assist only with user-owned account data after explicit confirmation and dry-run review.

See `docs/FUTURE_PLAYWRIGHT_PLAN.md`.

## Commands

```sh
npm install
npm run setup
npm run inspect:export
npm run parse:export
npm run dry-run
npm run test
```

## Workflow When Your Export Arrives

Unzip the Snapchat My Data export locally, then copy the ZIP contents into `data/raw-export`. Start with `npm run inspect:export`; it will produce:

- `output/csv/export_inventory.csv`
- `output/timeline/export_inventory_report.txt`

After reviewing those files, run `npm run parse:export` to summarize JSON structure without assuming a Snapchat schema.
