#!/usr/bin/env python3
"""
Formatiert die Beispielseiten in content/examples kompakt und gut lesbar:
flache Objekte und Listen aus einfachen Werten stehen in einer Zeile, alles andere wird eingerückt.
So bleibt SCHEMA.md kurz. Die Dateien unter content/pages fasst dieses Skript nie an.

    python3 scripts/format-examples.py
"""
from __future__ import annotations

import json
from pathlib import Path

WIDTH = 170
EXAMPLES = Path(__file__).resolve().parent.parent / "content" / "examples"


def scalar(value) -> bool:
    return not isinstance(value, (dict, list))


def inline(value) -> str:
    if isinstance(value, dict):
        return "{ " + ", ".join(f"{json.dumps(key, ensure_ascii=False)}: {inline(item)}" for key, item in value.items()) + " }" if value else "{}"
    if isinstance(value, list):
        return "[" + ", ".join(inline(item) for item in value) + "]"
    return json.dumps(value, ensure_ascii=False)


def simple(value) -> bool:
    """Flaches Objekt oder Liste aus einfachen Werten."""
    if isinstance(value, dict):
        return all(scalar(item) for item in value.values())
    if isinstance(value, list):
        return all(scalar(item) for item in value)
    return True


def render(value, indent: int = 0) -> str:
    pad = " " * indent
    if scalar(value) or (simple(value) and len(inline(value)) + indent <= WIDTH):
        return inline(value)
    inner = " " * (indent + 2)
    if isinstance(value, dict):
        rows = [f"{inner}{json.dumps(key, ensure_ascii=False)}: {render(item, indent + 2)}" for key, item in value.items()]
        return "{\n" + ",\n".join(rows) + f"\n{pad}}}"
    rows = [f"{inner}{render(item, indent + 2)}" for item in value]
    return "[\n" + ",\n".join(rows) + f"\n{pad}]"


def main() -> None:
    for file in sorted(EXAMPLES.glob("*.json")):
        data = json.loads(file.read_text(encoding="utf8"))
        text = render(data) + "\n"
        assert json.loads(text) == data, file
        file.write_text(text, encoding="utf8")
        print(f"FORMAT\t{file.name}\t{text.count(chr(10))} Zeilen")


if __name__ == "__main__":
    main()
