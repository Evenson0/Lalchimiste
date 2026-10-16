#!/usr/bin/env python3
"""Reconstitue les sources de l'interface depuis des fragments versionnés.

Les fragments ont été conservés dans le dépôt pour permettre une livraison fiable
du code source complet. La reconstruction est déterministe et vérifiée par SHA-256.
"""
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGETS = {
    "style.css": (
        ["src-chunks/style-1.txt", "src-chunks/style-2.txt"],
        "e37782ec974f765780619381e67ef45e4219412f78a186f03e548b66f228cf83",
    ),
    "src/app.mjs": (
        [f"src-chunks/app-{i}.txt" for i in range(1, 11)],
        "a94fd96ced85eb6ac5099e17b7fe8d27ba7846bf944504f556e8f1d1dc8887eb",
    ),
}


def main():
    for dest, (parts, expected) in TARGETS.items():
        content = "".join((ROOT / p).read_text(encoding="utf-8") for p in parts)
        digest = sha256(content.encode("utf-8")).hexdigest()
        if digest != expected:
            raise SystemExit(f"Integrity error for {dest}: {digest} != {expected}")
        target = ROOT / dest
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        print(f"Reconstructed {dest}: {len(content.encode('utf-8'))} bytes, SHA-256 verified")


if __name__ == "__main__":
    main()
