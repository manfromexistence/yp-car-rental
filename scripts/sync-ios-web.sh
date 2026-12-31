#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
test -f out/index.html || { echo "Run bun run build first"; exit 1; }
dest=ios-xtool/Sources/YPAutoRental/Resources/web
mkdir -p "$dest"
python3 - "$dest" <<'PY'
import sys, shutil
from pathlib import Path
dest=Path(sys.argv[1])
for f in dest.rglob('*'):
    if f.is_file() and not (Path('out')/f.relative_to(dest)).exists():
        f.unlink()
shutil.copytree('out',dest,dirs_exist_ok=True,copy_function=shutil.copyfile)
PY
