# Future Playwright Plan

This project may later add browser automation, but only with a safe, explicit, local-first approach.

## Principles

- Use a separate Playwright browser profile for automation.
- Do not use or automate the normal Chrome profile.
- Do not ask for Snapchat credentials.
- Do not store cookies, sessions, tokens, or private account data in Git.
- Keep automation focused on user-owned account data.
- Start every destructive or account-touching workflow in dry-run mode.
- Ask for manual confirmation before actions that navigate, download, move, rename, or delete data.

## Proposed Flow

1. Create an isolated browser profile under a gitignored browser profile directory.
2. Launch Playwright with a persistent context pointing at that separate profile.
3. The user manually logs in to Snapchat in the opened browser.
4. Automation checks only for expected pages or user-confirmed actions.
5. Before downloading or organizing anything, print a dry-run plan.
6. Store downloaded artifacts only in gitignored local folders.

This plan intentionally avoids scraping logic for now. The first implementation should remain inspection-oriented until the export structure and user workflow are understood.
