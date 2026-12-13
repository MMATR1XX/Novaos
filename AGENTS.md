# Project notes

freecode reads this file before every change. Add anything it should always remember about this project.

## NovaOS 11 (this project)
- Windows 11-inspired browser desktop. React 19 + TypeScript, Vite+ (vp), Bun.
- Shell state lives in `src/os/store.tsx` (settings, windows, kernel, telemetry, power).
  Settings/kernel persist to localStorage under `nova.settings` / `nova.kernel`.
- Performance model is in `src/os/telemetry.ts` (`predict()`); every kernel control feeds it.
- Styles split: `src/styles/theme.css` (tokens), `shell.css` (desktop/taskbar/flyouts),
  `apps.css` + `apps-detail.css` (apps). Keep dark+light tokens in sync.
- The kernel/Mesa telemetry is a deliberate simulation and the UI says so in
  Studio, Settings > About and the welcome note. Keep those disclosures.
- Boot experience: `src/components/BootSequence.tsx` (firmware POST → UEFI-style boot
  menu → kernel log). Restart passes `quick` and starts at the kernel log.
- Installable offline shell: `public/manifest.webmanifest` + `public/sw.js`, registered
  only in production (`import.meta.env.PROD`) so dev reloads stay fresh.
- Screenshots in `artifacts/` come from Playwright chromium headless shell, not the bundle.
- Download zip: run `bun run build`, then `python3 scripts/pack_offline.py`. The script
  inlines the JS/CSS (and the modulepreload polyfill import) into one `dist/downloads`
  zip so `os.html` works by double-click from `file://`. Never ship external module
  scripts in the zip — Chrome blocks them on origin null.
- Marketing site is `index.html` + `site/site.css` + `site/site.js`; the desktop is
  `os.html`. Both are rollup inputs in `vite.config.ts`.
- Zephium browser: `src/apps/Zephium.tsx` (+ `.zephium`/`.zp-*` in `apps-detail.css`).
  Internal pages `zephium://start|download|docs`; public URLs are iframed with an
  "open in a real tab" fallback because many sites block framing.
- Dev preview must use `--strictPort`: stale IPv6-only listeners on 3000–3003 exist,
  so Vite otherwise falls back to 3001+ and the preview probe fails.
- Bootable deliverable: `iso/build.sh` (Docker + live-build) builds `dist/novaos.iso`, a
  Debian live system that boots into `/opt/novaos/os.html` in Chromium kiosk mode. Never
  describe it as a NovaOS kernel, and keep saying Windows apps don't run. It could not be
  boot-tested in this workspace (no Docker daemon, no /dev/kvm, ~1.9 GB free disk).
- `.github/workflows/build-iso.yml` builds that ISO on GitHub's runners and uploads it.
