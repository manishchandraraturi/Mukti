"""Export the FastAPI OpenAPI schema deterministically to contracts/openapi.json."""

from __future__ import annotations

import json
from pathlib import Path

from app.main import app

OUTPUT_PATH = Path(__file__).resolve().parents[2] / "contracts" / "openapi.json"


def export_openapi(output_path: Path = OUTPUT_PATH) -> Path:
    """Write sorted, deterministic OpenAPI JSON without starting the server."""
    schema = app.openapi()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(schema, indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    output_path.write_text(serialized, encoding="utf-8")
    return output_path


if __name__ == "__main__":
    written = export_openapi()
    print(f"Wrote {written}")
