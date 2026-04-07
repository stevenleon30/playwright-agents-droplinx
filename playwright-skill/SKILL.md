---
name: playwright-droplinx-runner
description: "Use this skill when the user drops a URL into chat and wants
to run Playwright tests against it. Activates automatically when a URL
is detected in the message."
---

# Playwright DropLinx Test Runner

## When to activate this skill
- User pastes any URL into chat
- User says "run tests on [url]"
- User says "test this", "check this site", "run playwright"
- User drops a droplinx.lovable.app URL

## Step by step instructions for the agent

### Step 1 — Check dependencies
Run: node playwright-skill/scripts/run_tests.js check

### Step 2 — Run tests against the URL
Run: node playwright-skill/scripts/run_tests.js run --url <detected-url>

### Step 3 — Report results back
Read the output and tell the user:
- How many tests passed
- How many tests failed
- Any errors found
- Screenshot location if a test failed

## Notes
- Tests live in /tests folder
- Page objects live in /pages folder
- Config is in playwright.config.js
- Always run headed so user can watch the browser
