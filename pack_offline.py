#!/usr/bin/env python3
"""Package the built desktop as a double-clickable zip.

`bun run build` emits dist/os.html with external module scripts, which Chrome
refuses to load from file:// (CORS on origin null). This script inlines the
bundled JS and CSS into one os.html, then zips it with the README.

Usage: bun run build && python3 scripts/pack_offline.py [&& bun run build]
The final build copies the new zip into dist/downloads for the website.
"""

from __future__ import annotations

import pathlib
import re
import tempfile
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
OUT = ROOT / "public" / "downloads" / "novaos-11.zip"

ASSET = re.compile(r'(?:href|src)="(/assets/[^"]+)"')
MODULE = re.compile(r'<script type="module" crossorigin src="(/assets/[^"]+)"></script>')
STYLESHEET = re.compile(r'<link rel="stylesheet" crossorigin href="(/assets/[^"]+)">')
PRELOAD = re.compile(r'<link rel="modulepreload" crossorigin href="/assets/[^"]+">')
REL_IMPORT = re.compile(r'import"\./([\w.-]+\.js)"')

README = """NovaOS 11 · NovaGX edition
==========================

WHAT THIS IS
A self-contained web desktop. It is not a bootable operating system and it
does not include a kernel, bootloader or GPU drivers.

RUN IT
1. Unzip this folder anywhere.
2. Double-click os.html. It is one file with the whole desktop inside, so it
   runs without a server or an internet connection.
3. Chrome, Edge, Firefox and Safari all work.

INSTALL IT AS AN APP
Open the hosted site in Chrome or Edge, then choose "Install" in the address
bar. It launches fullscreen and caches itself for offline use.

CONTROLS
- Start menu: taskbar logo, or press the Start button.
- Terminal: type "help".
- NovaGX Studio: taskbar puzzle-chip widget or the desktop shortcut.
- Zephium browser: taskbar globe icon or the desktop shortcut.
- Boot menu: reload, then use arrow keys and Enter. Esc skips.

PRIVACY
Everything is stored in your browser (localStorage). No analytics,
no accounts, no network calls at runtime apart from fonts and the sites
you open yourself.
"""


def read_asset(url: str) -> str:
    return (DIST / url.lstrip("/")).read_text(encoding="utf-8")


def main() -> None:
    source = (DIST / "os.html").read_text(encoding="utf-8")

    def module(match: re.Match[str]) -> str:
        code = read_asset(match.group(1))
        # The bundle imports the modulepreload polyfill as a sibling file, which
        # file:// cannot resolve. Inline that module and drop the import.
        for imported in REL_IMPORT.findall(code):
            polyfill = (DIST / "assets" / imported).read_text(encoding="utf-8")
            code = code.replace(f'import"./{imported}";', "")
            code = polyfill + "\n" + code
        if REL_IMPORT.search(code):
            raise SystemExit(f"relative imports remain: {set(REL_IMPORT.findall(code))}")
        code = code.replace("</script>", "<\\/script>")
        return '<script type="module">' + code + "</script>"

    def stylesheet(match: re.Match[str]) -> str:
        return "<style>" + read_asset(match.group(1)) + "</style>"

    html, js_count = MODULE.subn(module, source)
    html, css_count = STYLESHEET.subn(stylesheet, html)
    html = PRELOAD.sub("", html)

    if (js_count, css_count) != (1, 1):
        raise SystemExit(f"expected one app script and one stylesheet, got {js_count}/{css_count}")

    # A manifest is meaningless for a single local file.
    html = re.sub(r'\n\s*<link rel="manifest"[^>]*>', "", html)
    html = re.sub(r'\n\s*<link rel="icon"[^>]*>', "", html)

    leftovers = sorted(set(ASSET.findall(html)))
    if leftovers:
        raise SystemExit(f"external assets still referenced: {leftovers}")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        package = pathlib.Path(tmp) / "novaos-11"
        package.mkdir()
        (package / "os.html").write_text(html, encoding="utf-8")
        (package / "README.txt").write_text(README, encoding="utf-8")
        with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for path in sorted(package.rglob("*")):
                archive.write(path, path.relative_to(package.parent))

    print(f"packaged {OUT.relative_to(ROOT)} · {OUT.stat().st_size / 1024:.0f} KB")
    print(f"os.html inside: {len(html.encode()) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
