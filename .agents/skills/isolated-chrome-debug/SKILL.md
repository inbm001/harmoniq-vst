---
name: isolated-chrome-debug
description: >-
  Launches Google Chrome with an isolated, clean temporary profile and remote debugging enabled.
  Use when debugging web apps or automating Chrome via MCP/DevTools without interfering with
  the user's existing tabs (e.g. preventing background YouTube tabs from waking up/playing audio).
---

# Isolated Chrome Remote Debugging Skill

This skill provides the safe and recommended workflow for launching Google Chrome with remote debugging (`--remote-debugging-port=9222`) using an **isolated, temporary user data directory**.

## Why Use This?
Connecting remote debugging directly to the user's everyday Chrome profile can restore dozens of background tabs simultaneously, causing unexpected audio playback (YouTube, media sites), session conflicts, and high memory spikes.

Using an isolated profile ensures:
- **Clean slate**: Only the requested development URL is opened.
- **Zero interference**: The user's main Chrome window, history, and tabs remain completely untouched and quiet.
- **Instant teardown**: The temporary profile can be cleared anytime.

---

## Standard Execution Command (macOS)

To start Chrome in isolated debugging mode for a specific local URL (e.g., `http://localhost:8000`):

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/chrome_dev_debug_profile \
  --no-first-run \
  --no-default-browser-check \
  http://localhost:8000
```

### Windows (PowerShell / Command Prompt)
```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9222 `
  --user-data-dir="$env:TEMP\chrome_dev_debug_profile" `
  --no-first-run `
  --no-default-browser-check `
  http://localhost:8000
```

### Linux
```bash
google-chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/chrome_dev_debug_profile \
  --no-first-run \
  --no-default-browser-check \
  http://localhost:8000
```

---

## Options Breakdown
- `--remote-debugging-port=9222`: Enables Chrome DevTools Protocol (CDP) on port 9222.
- `--user-data-dir=/tmp/chrome_dev_debug_profile`: Isolates all cache, cookies, extensions, and open tab sessions into a separate directory.
- `--no-first-run`: Skips the initial welcome / onboarding flow.
- `--no-default-browser-check`: Skips asking to make Chrome the default browser.
