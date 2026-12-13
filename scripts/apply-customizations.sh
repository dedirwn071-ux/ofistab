#!/usr/bin/env bash
# Terapkan penyesuaian OfisTab ke pohon sumber Collabora: patch lalu berkas overlay.
# Pakai: scripts/apply-customizations.sh <folder-sumber-collabora>
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
src="$(cd "${1:?folder sumber belum diberikan}" && pwd)"

for p in "$here"/patches/*.patch; do
    echo "patch: $(basename "$p")"
    git -C "$src" apply --whitespace=nowarn "$p"
done
cp -rv "$here/overlay/." "$src/"
