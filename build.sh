#!/usr/bin/env bash
# Build the bootable NovaOS live ISO. Requires Docker (Desktop or Engine).
# Output: dist/novaos.iso
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required. Install Docker Desktop (Windows/macOS) or docker.io (Linux)." >&2
  exit 1
fi
if ! docker info >/dev/null 2>&1; then
  echo "The Docker daemon is not running. Start Docker Desktop (or 'sudo systemctl start docker') and run this again." >&2
  exit 1
fi

echo "[1/4] Packaging the desktop into a single file"
python3 scripts/pack_offline.py

echo "[2/4] Staging the live filesystem"
staging="$(mktemp -d)"
trap 'rm -rf "$staging"' EXIT
unzip -q -o public/downloads/novaos-11.zip -d "$staging"
install -Dm644 "$staging/novaos-11/os.html" iso/rootfs/opt/novaos/os.html
install -Dm644 "$staging/novaos-11/README.txt" iso/rootfs/opt/novaos/README.txt
# Executable bits matter inside the ISO, so set them here.
chmod 0755 iso/config/includes.chroot/etc/skel/.bash_profile \
           iso/config/includes.chroot/etc/skel/.xinitrc \
           iso/config/includes.chroot/etc/skel/.config/openbox/autostart
find iso/rootfs -type d -exec chmod 0755 {} +

echo "[3/4] Building the ISO (first run downloads packages, ~5-15 min)"
docker build -f iso/Dockerfile -t novaos-iso-builder iso

echo "[4/4] Extracting the image"
mkdir -p dist
container="$(docker create novaos-iso-builder)"
docker cp "$container:/build/novaos-live.iso" dist/novaos.iso
docker rm -f "$container" >/dev/null

ls -lh dist/novaos.iso
cat <<'TXT'

Done. Write dist/novaos.iso to a USB stick with Rufus (Windows) or
balenaEtcher, then boot from it. It runs entirely from the stick.
TXT
