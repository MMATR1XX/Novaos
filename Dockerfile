# Builds a bootable live ISO that starts the NovaOS desktop fullscreen.
# Needs Docker on the host; nothing is installed on the host itself.
FROM debian:bookworm

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      live-build \
      xorriso \
      isolinux \
      syslinux-common \
      squashfs-tools \
      dosfstools \
      mtools \
      cpio \
      ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /build

# live-build expects its configuration in /build/config
COPY config /build/config

# build.sh stages the single-file desktop here before the build
COPY rootfs/ /build/config/includes.chroot/

RUN set -eux; \
    if [ ! -s config/includes.chroot/opt/novaos/os.html ]; then \
      echo "opt/novaos/os.html missing — run iso/build.sh, not docker build directly" >&2; \
      exit 1; \
    fi; \
    lb config \
      --distribution bookworm \
      --binary-images iso-hybrid \
      --archive-areas "main contrib non-free non-free-firmware" \
      --bootappend-live "boot=live components quiet" \
      --debian-installer none \
      --memtest none \
      --iso-application "NovaOS 11" \
      --iso-publisher "NovaOS" \
      --iso-volume "NOVAOS11" \
 && lb build \
 && mv live-image-amd64.hybrid.iso /build/novaos-live.iso
