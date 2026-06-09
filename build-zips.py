"""Build engine-specific zips from this one source tree.

Chrome / Edge:
  - manifest has "sidePanel" permission + "side_panel" key (Chrome MV3 API)
  - sidebar_action key removed (Chromium ignores it; cleaner to omit)
  - browser_specific_settings.gecko removed (Edge ignores; cleaner)

Firefox:
  - "sidePanel" permission removed (Firefox MV3 rejects it as invalid)
  - "side_panel" key removed (Firefox doesn't implement Chrome's sidePanel API)
  - sidebar_action key kept (Firefox's actual sidebar mechanism)
  - browser_specific_settings.gecko present (required by AMO)
  - data_collection_permissions: none (Firefox's Dec-2024 disclosure requirement)

Output: dist/levys-lab-extension-{chrome,firefox}-VERSION.zip
"""
from __future__ import annotations

import copy
import json
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).parent
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

SHIP_FILES = ["background.js", "sidepanel.html", "sidepanel.js"]
SHIP_DIRS = ["icons"]

manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
VERSION = manifest["version"]


def chrome_manifest() -> dict:
    m = copy.deepcopy(manifest)
    # Chromium ignores sidebar_action + browser_specific_settings; remove for cleanliness.
    m.pop("sidebar_action", None)
    m.pop("browser_specific_settings", None)
    return m


def firefox_manifest() -> dict:
    m = copy.deepcopy(manifest)
    # Firefox doesn't implement Chrome's sidePanel API.
    m.pop("side_panel", None)
    # "sidePanel" permission is invalid in Firefox manifests.
    m["permissions"] = [p for p in m.get("permissions", []) if p != "sidePanel"]
    # Firefox MV3 wants `background.scripts` alongside (or instead of)
    # `service_worker`. Chrome ignores `scripts` when `service_worker` is
    # present, so declaring both is the cross-engine compat pattern.
    bg = m.setdefault("background", {})
    if "service_worker" in bg and "scripts" not in bg:
        bg["scripts"] = [bg["service_worker"]]
    # Required by AMO (Dec-2024 policy): declare data collection scope.
    # Schema is {required: [<scope>...]}. The canonical zero-collection
    # declaration is required=["none"].
    gecko = m.setdefault("browser_specific_settings", {}).setdefault("gecko", {})
    gecko["data_collection_permissions"] = {"required": ["none"]}
    # Bump min Firefox version to one that supports every manifest key we use.
    # 128 = ESR baseline that covers sidebar_action + MV3 + data_collection.
    gecko["strict_min_version"] = "128.0"
    # gecko_android — same bump
    if "gecko_android" in m["browser_specific_settings"]:
        m["browser_specific_settings"]["gecko_android"]["strict_min_version"] = "128.0"
    return m


def build_zip(target: pathlib.Path, manifest_obj: dict) -> None:
    if target.exists():
        target.unlink()
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("manifest.json", json.dumps(manifest_obj, indent=2, ensure_ascii=False))
        for f in sorted(SHIP_FILES):
            z.write(ROOT / f, f)
        for d in SHIP_DIRS:
            for p in sorted((ROOT / d).iterdir()):
                if p.is_file():
                    z.write(p, f"{d}/{p.name}")
    print(f"  {target.name}  {target.stat().st_size:,} bytes")


def main() -> None:
    print("=== building Chrome/Edge zip ===")
    build_zip(DIST / f"levys-lab-extension-chrome-{VERSION}.zip", chrome_manifest())
    print("=== building Firefox zip ===")
    build_zip(DIST / f"levys-lab-extension-firefox-{VERSION}.zip", firefox_manifest())
    print()
    print("zips ready in dist/")


if __name__ == "__main__":
    main()
