"""Emit a standalone use_figma script from the scoped input JSON."""

import argparse
import json
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scope", required=True, help="Readback scope as a JSON object")
    args = parser.parse_args()
    try:
        scope = json.loads(args.scope)
    except json.JSONDecodeError as error:
        parser.error(str(error))
    if not isinstance(scope, dict) or not any(
        scope.get(key) for key in (
            "screens", "libraryMasters", "linkedParts", "initialPaints",
            "textStyles", "layerVisibility", "canvasPages", "styleInventory",
            "layoutGuides", "iconMasters", "iconUses", "validationFrames", "nativeLabels",
            "buttonSpecimens", "fieldStateSets", "catalogColumns", "instanceProperties",
            "transitionLabels"
        )
    ):
        parser.error("Include at least one supported readback sample")
    source = Path(__file__).with_name("figma_readback.js").read_text(encoding="utf-8")
    print(source.rstrip())
    print(f"return await auditFabFigma(figma, {json.dumps(scope, ensure_ascii=True)});")


if __name__ == "__main__":
    main()
