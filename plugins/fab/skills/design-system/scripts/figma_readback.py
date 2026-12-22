"""Emit a standalone use_figma script from the scoped input JSON."""

import argparse
import json
from pathlib import Path


SAMPLE_SECTIONS = {
    "screens", "libraryMasters", "linkedParts", "initialPaints",
    "textStyles", "layerVisibility", "canvasPages", "layoutGuides",
    "iconMasters", "iconUses", "validationFrames", "nativeLabels",
    "buttonSpecimens", "fieldStateSets", "catalogColumns",
    "instanceProperties", "transitionLabels",
}
STYLE_FAMILIES = {"text", "paint"}


def validate_scope(scope):
    if not isinstance(scope, dict):
        raise ValueError("Readback scope must be a JSON object")
    unknown = scope.keys() - SAMPLE_SECTIONS - {"styleInventory"}
    if unknown:
        raise ValueError(f"Unknown readback section(s): {', '.join(sorted(unknown))}")
    for section in sorted(scope.keys() & SAMPLE_SECTIONS):
        if not isinstance(scope[section], list):
            raise ValueError(f"{section} must be a JSON array")

    inventory = scope.get("styleInventory", {})
    if not isinstance(inventory, dict):
        raise ValueError("styleInventory must be a JSON object")
    unknown_families = inventory.keys() - STYLE_FAMILIES
    if unknown_families:
        names = ", ".join(sorted(unknown_families))
        raise ValueError(f"Unknown styleInventory key(s): {names}")
    for family, names in inventory.items():
        if not isinstance(names, list) or not all(isinstance(name, str) for name in names):
            raise ValueError(f"styleInventory.{family} must be an array of style names")

    if not any(scope.values()):
        raise ValueError("Include at least one supported readback sample")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scope", required=True, help="Readback scope as a JSON object")
    args = parser.parse_args()
    try:
        scope = json.loads(args.scope)
        validate_scope(scope)
    except ValueError as error:
        parser.error(str(error))
    source = Path(__file__).with_name("figma_readback.js").read_text(encoding="utf-8")
    print(source.rstrip())
    print(f"return await auditFabFigma(figma, {json.dumps(scope, ensure_ascii=True)});")


if __name__ == "__main__":
    main()
