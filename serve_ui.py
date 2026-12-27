"""Zero-dependency Frontend Server & API Reverse Proxy for ssinfra-ui (v13.1 Silk Glacial).

Usage:
    python serve_ui.py --host 0.0.0.0 --port 3000 --backend http://127.0.0.1:18080

Then open http://127.0.0.1:3000 in your browser.
All /health, /v1/*, /v2/*, /v3/*, and /results/* requests are transparently proxied
to the ssinfra-infra backend with full header and streaming/export fidelity.
"""

from __future__ import annotations

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
from typing import Iterable
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parent
PUBLIC_DIR = (ROOT / "public").resolve()
INDEX_HTML = PUBLIC_DIR / "index.html"

PROXY_PREFIXES = ("/v1/", "/v2/", "/v3/")
PROXY_EXACT = ("/health",)
FORWARD_REQ_HEADERS = (
    "Content-Type",
    "Authorization",
    "X-Join-Key",
    "X-Owner-Token",
    "X-Owner-Tokens",
    "Accept",
)
HOP_BY_HOP_HEADERS = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "transfer-encoding",
    "upgrade",
    "content-length",
}


class UIProxyServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def __init__(self, server_address: tuple[str, int], backend_url: str, ui_file: Path):
        self.backend_url = backend_url.rstrip("/")
        self.ui_file = ui_file
        super().__init__(server_address, UIProxyHandler)


class UIProxyHandler(BaseHTTPRequestHandler):
    server: UIProxyServer  # type: ignore[assignment]

    def _is_proxy_path(self, path: str) -> bool:
        base = path.split("?", 1)[0]
        return base in PROXY_EXACT or any(base.startswith(p) for p in PROXY_PREFIXES)

    def _send_bytes(self, status: int, body: bytes, content_type: str, extra: Iterable[tuple[str, str]] = ()) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _proxy(self, method: str) -> None:
        target = f"{self.server.backend_url}{self.path}"
        length = int(self.headers.get("Content-Length", "0") or "0")
        payload = self.rfile.read(length) if length > 0 else None

        headers = {}
        for hk in FORWARD_REQ_HEADERS:
            hv = self.headers.get(hk)
            if hv is not None:
                headers[hk] = hv

        req = urllib.request.Request(target, data=payload, headers=headers, method=method)
        # Bypass system HTTP_PROXY for local/LAN backend targets cleanly via direct opener
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        try:
            with opener.open(req, timeout=60) as resp:
                body = resp.read()
                ctype = resp.headers.get("Content-Type", "application/octet-stream")
                passthrough = [
                    (k, v)
                    for k, v in resp.headers.items()
                    if k.lower() not in HOP_BY_HOP_HEADERS and k.lower() != "content-type"
                ]
                self._send_bytes(resp.status, body, ctype, passthrough)
        except urllib.error.HTTPError as err:
            body = err.read() if err.fp else json.dumps({"error": str(err)}).encode("utf-8")
            ctype = err.headers.get("Content-Type", "application/json; charset=utf-8") if err.headers else "application/json; charset=utf-8"
            self._send_bytes(err.code, body, ctype)
        except Exception as exc:
            err_body = json.dumps(
                {
                    "error": "Backend unreachable",
                    "backend": self.server.backend_url,
                    "detail": str(exc),
                },
                ensure_ascii=False,
            ).encode("utf-8")
            self._send_bytes(502, err_body, "application/json; charset=utf-8")

    def do_GET(self) -> None:  # noqa: N802
        base = self.path.split("?", 1)[0]
        if base == "/healthz":
            body = json.dumps({"ok": True, "ui_build": "16.0", "backend": self.server.backend_url}).encode("utf-8")
            self._send_bytes(200, body, "application/json; charset=utf-8")
            return
        if self._is_proxy_path(self.path):
            self._proxy("GET")
            return
        if base in ("/", "/index.html", "/console", "/console/"):
            if not self.server.ui_file.is_file():
                self._send_bytes(404, b"public/index.html not found", "text/plain; charset=utf-8")
                return
            self._send_bytes(200, self.server.ui_file.read_bytes(), "text/html; charset=utf-8")
            return
        # Serve static assets safely from public/ (CSS, JS, JSON, AGIL packs, results snapshots, PNG/SVG)
        rel = base.lstrip("/")
        if rel:
            candidate = (PUBLIC_DIR / rel).resolve()
            if str(candidate).startswith(str(PUBLIC_DIR)) and candidate.is_file():
                ctype, _ = mimetypes.guess_type(str(candidate))
                if candidate.suffix == ".js":
                    ctype = "application/javascript; charset=utf-8"
                elif candidate.suffix == ".css":
                    ctype = "text/css; charset=utf-8"
                elif candidate.suffix == ".json":
                    ctype = "application/json; charset=utf-8"
                elif not ctype:
                    ctype = "application/octet-stream"
                self._send_bytes(200, candidate.read_bytes(), ctype)
                return
        if base.startswith("/results/"):
            self._proxy("GET")
            return
        self._send_bytes(404, b"Not Found", "text/plain; charset=utf-8")

    def do_POST(self) -> None:  # noqa: N802
        if self._is_proxy_path(self.path):
            self._proxy("POST")
            return
        self._send_bytes(404, b"Not Found", "text/plain; charset=utf-8")

    def do_OPTIONS(self) -> None:  # noqa: N802
        if self._is_proxy_path(self.path):
            self._proxy("OPTIONS")
            return
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def log_message(self, fmt: str, *args: object) -> None:
        return


def main() -> None:
    ap = argparse.ArgumentParser(description="Serve ssinfra-ui with built-in reverse proxy to ssinfra-infra.")
    ap.add_argument("--host", default="0.0.0.0", help="Bind host (default: 0.0.0.0)")
    ap.add_argument("--port", type=int, default=3000, help="Frontend listen port (default: 3000)")
    ap.add_argument("--backend", default="http://127.0.0.1:18080", help="ssinfra-infra backend URL (default: http://127.0.0.1:18080)")
    args = ap.parse_args()

    httpd = UIProxyServer((args.host, args.port), backend_url=args.backend, ui_file=INDEX_HTML)
    print(f"[ssinfra-ui] Serving v16.0 Living Dual-Process Studio at http://127.0.0.1:{args.port} (bind {args.host}:{args.port})", flush=True)
    print(f"[ssinfra-ui] Static assets from {PUBLIC_DIR} | Proxying /health, /v1/*, /v2/*, /v3/* -> {httpd.backend_url}", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[ssinfra-ui] Shutting down...", flush=True)
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
