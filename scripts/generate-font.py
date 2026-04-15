"""
Build the self-contained woff2 fonts used by the app:

- <brand>.woff2: Inter, subsetted to Latin + Latin-ext (matching Google Fonts'
  web subset), with cv03/cv04 open-6/open-9 alternates baked into the default
  six/nine glyphs via cmap remap — no runtime font-feature-settings needed.
  Source: Inter (rsms) via the inter-ui npm tarball.

- <brand>-heading.woff2: display face used for headings. Source: Cal Sans UI
  Text Bold from the latest calcom/sans-ui GitHub release (webfonts.zip).

Downloads the source fonts on each run, so the script has no local dependency
on node_modules.

Run: uv run --with fonttools --with brotli scripts/generate-font.py
"""

import io
import json
import tarfile
import urllib.request
import zipfile
from pathlib import Path

from fontTools.otlLib.builder import buildStatTable
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

BRAND = "Starter"
OUT_DIR = Path("public/fonts")

# Unicode coverage matching Google Fonts' Inter `latin` + `latin-ext` subsets.
LATIN_PLUS_LATIN_EXT = sorted(
    {
        *range(0x0020, 0x0100),
        0x0131, 0x0152, 0x0153,
        0x02BB, 0x02BC, 0x02C6, 0x02DA, 0x02DC,
        0x0304, 0x0308, 0x0329,
        *range(0x2000, 0x2070),
        0x20AC, 0x2122, 0x2191, 0x2193, 0x2212, 0x2215, 0xFEFF, 0xFFFD,
        *range(0x0100, 0x02BB),
        *range(0x02BD, 0x02C6),
        *range(0x02C7, 0x02CD),
        *range(0x02CE, 0x02D8),
        *range(0x02DD, 0x0300),
        *range(0x1D00, 0x1DC0),
        *range(0x1E00, 0x1EA0),
        *range(0x1EF2, 0x1F00),
        0x2020, 0x2113,
        *range(0x20A0, 0x20C1),
        *range(0x2C60, 0x2C80),
        *range(0xA720, 0xA800),
    }
)


def fetch_font(archive_url: str, member: str) -> io.BytesIO:
    print(f"  fetching {member} from {archive_url}")
    with urllib.request.urlopen(archive_url) as r:
        data = r.read()
    if archive_url.endswith(".zip"):
        with zipfile.ZipFile(io.BytesIO(data)) as zf:
            return io.BytesIO(zf.read(member))
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as tar:
        return io.BytesIO(tar.extractfile(tar.getmember(member)).read())


def github_latest_asset(repo: str, asset_name: str) -> str:
    api = f"https://api.github.com/repos/{repo}/releases/latest"
    with urllib.request.urlopen(api) as r:
        release = json.load(r)
    for asset in release["assets"]:
        if asset["name"] == asset_name:
            return asset["browser_download_url"]
    raise RuntimeError(f"{asset_name} not in {repo}@{release['tag_name']}")


def freeze_features(font: TTFont, features: list[str]) -> None:
    """Bake GSUB features into the cmap so their output glyphs become defaults."""
    gsub = font["GSUB"].table
    sub_map: dict[str, str] = {}
    for fr in gsub.FeatureList.FeatureRecord:
        if fr.FeatureTag not in features:
            continue
        for lookup_idx in fr.Feature.LookupListIndex:
            for subtable in gsub.LookupList.Lookup[lookup_idx].SubTable:
                if hasattr(subtable, "mapping"):
                    sub_map.update(subtable.mapping)
    for cmap_subtable in font["cmap"].tables:
        for cp, glyph in list(cmap_subtable.cmap.items()):
            if glyph in sub_map:
                cmap_subtable.cmap[cp] = sub_map[glyph]


def strip_and_rename(font: TTFont, family: str) -> None:
    name = font["name"]
    name.names = []
    postscript_name = f"{family.replace(' ', '')}-Regular"
    entries = {
        1: family,
        2: "Regular",
        4: family,
        6: postscript_name,
        16: family,
        17: "Regular",
    }
    if "fvar" in font:
        entries[256] = "Weight"
        # Named instances (Thin … Black) — Safari uses them to resolve weights
        # like "Regular 400" against the wght axis. Reuse existing name IDs for
        # instance subfamily labels so they point at clean entries.
        instance_names = {
            100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular",
            500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black",
        }
        next_id = 258
        for inst in font["fvar"].instances:
            weight = inst.coordinates.get("wght")
            if weight in instance_names:
                entries[next_id] = instance_names[int(weight)]
                inst.subfamilyNameID = next_id
                if hasattr(inst, "postscriptNameID") and inst.postscriptNameID:
                    inst.postscriptNameID = 0xFFFF
                next_id += 1
        # Re-point wght axis name ID
        for axis in font["fvar"].axes:
            if axis.axisTag == "wght":
                axis.axisNameID = 256
    for nid, value in entries.items():
        name.setName(value, nid, 3, 1, 0x409)


def build(
    *,
    archive: str,
    member: str,
    dst: Path,
    family: str,
    unicodes: list[int] | None,
    layout_features: list[str],
    bake_features: list[str] | None = None,
    pin_axes: dict[str, float] | None = None,
) -> None:
    print(f"building {dst.name}")
    font = TTFont(fetch_font(archive, member))

    options = Options()
    options.flavor = "woff2"
    # Keep bake_features during subset so their alt glyphs survive, then freeze.
    options.layout_features = layout_features + (bake_features or [])
    options.name_IDs = []
    # Drop: DSIG (signature, useless on web), STAT (rebuilt clean later if variable),
    # HVAR/MVAR (optional metric-variation caches — browsers recompute from gvar),
    # hinting tables (fpgm/prep/cvt/cvar/gasp — ignored by modern anti-aliased rendering).
    options.drop_tables = [
        "DSIG", "STAT",
        "HVAR", "MVAR",
        "fpgm", "prep", "cvt ", "cvar", "gasp",
        "LTSH", "VDMX", "hdmx", "PCLT", "MATH",
    ]

    sub = Subsetter(options=options)
    sub.populate(unicodes=unicodes if unicodes is not None else list(font.getBestCmap().keys()))
    sub.subset(font)

    if bake_features:
        freeze_features(font, bake_features)
        # Drop the now-inert bake features so they don't ship as dead OT code.
        gsub = font["GSUB"].table
        keep = [fr for fr in gsub.FeatureList.FeatureRecord if fr.FeatureTag not in bake_features]
        gsub.FeatureList.FeatureRecord = keep
        gsub.FeatureList.FeatureCount = len(keep)

    if pin_axes and "fvar" in font:
        font = instantiateVariableFont(font, pin_axes)

    strip_and_rename(font, family)

    if "fvar" in font:
        # Rebuild STAT with references to our clean name table so Safari can
        # resolve axis values. Without a valid STAT, Safari falls back to the
        # minimum wght value (100) instead of the fvar default (400).
        buildStatTable(
            font,
            [
                {
                    "tag": "wght",
                    "name": "Weight",
                    "values": [
                        {"value": 100, "name": "Thin"},
                        {"value": 200, "name": "ExtraLight"},
                        {"value": 300, "name": "Light"},
                        {"value": 400, "name": "Regular", "flags": 0x2},  # ElidableAxisValueName
                        {"value": 500, "name": "Medium"},
                        {"value": 600, "name": "SemiBold"},
                        {"value": 700, "name": "Bold"},
                        {"value": 800, "name": "ExtraBold"},
                        {"value": 900, "name": "Black"},
                    ],
                },
            ],
        )

    dst.parent.mkdir(parents=True, exist_ok=True)
    font.save(dst)
    print(f"  wrote {dst} ({dst.stat().st_size} bytes)")


build(
    archive="https://registry.npmjs.org/inter-ui/-/inter-ui-4.1.1.tgz",
    member="package/variable/InterVariable.woff2",
    dst=OUT_DIR / f"{BRAND.lower()}.woff2",
    family=BRAND,
    unicodes=LATIN_PLUS_LATIN_EXT,
    # ccmp/locl needed for Latin-ext accent handling and Polish forms; kern/mark/mkmk
    # for proper positioning. Everything else (calt, dnom, frac, numr, pnum, liga, tnum)
    # is unused in the UI.
    layout_features=["ccmp", "kern", "locl", "mark", "mkmk"],
    bake_features=["cv03", "cv04"],
    # Pin opsz to the "Text" end of the axis so browsers can't auto-select the
    # tighter Display variants at larger sizes (matches fontsource's wght-only build).
    pin_axes={"opsz": 14.0},
)

build(
    archive=github_latest_asset("calcom/sans-ui", "webfonts.zip"),
    member="webfonts/CalSansUI-TextBold.woff2",
    dst=OUT_DIR / f"{BRAND.lower()}-heading.woff2",
    family=f"{BRAND} Heading",
    unicodes=LATIN_PLUS_LATIN_EXT,
    # Only glyph composition (accents) + kerning are useful for a heading face.
    layout_features=["ccmp", "kern", "mark", "mkmk"],
)
