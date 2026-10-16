#!/usr/bin/env python3
"""Lance le jeu L'Alchimiste en local (bibliothèque standard Python)."""

from __future__ import annotations

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
from webbrowser import open as open_browser

ROOT = Path(__file__).resolve().parent


def main() -> None:
    parser = argparse.ArgumentParser(description="Jouer à L'Alchimiste dans son navigateur")
    parser.add_argument("--host", default="127.0.0.1", help="Interface d'écoute (défaut : localhost)")
    parser.add_argument("--port", type=int, default=8000, help="Port HTTP (défaut : 8000)")
    parser.add_argument("--no-browser", action="store_true", help="Ne pas ouvrir de navigateur automatiquement")
    args = parser.parse_args()

    if not 0 <= args.port <= 65535:
        parser.error("Le port doit être compris entre 0 et 65535.")

    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer((args.host, args.port), handler) as server:
        url = f"http://{args.host}:{server.server_port}/"
        print(f"L'Alchimiste est prêt : {url}")
        print("Pour arrêter le serveur : Ctrl+C")
        if not args.no_browser and args.host in ("127.0.0.1", "localhost"):
            Timer(0.6, lambda: open_browser(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nÀ bientôt, voyageur.")


if __name__ == "__main__":
    main()
