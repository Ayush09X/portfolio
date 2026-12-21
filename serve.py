"""Run the portfolio offline with a persistent, anonymous visitor counter."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from hashlib import sha256
import argparse
import json
import sqlite3
import uuid

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
DB = ROOT / ".data" / "visitors.sqlite3"

def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.execute("CREATE TABLE IF NOT EXISTS unique_visitors (visitor_key TEXT PRIMARY KEY NOT NULL)")
    return db

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def result(self, payload, status=200):
        response = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)

    def count(self, visitor=None):
        with connect() as db:
            if visitor:
                key = sha256(("browser:" + visitor).encode()).hexdigest()
                db.execute("INSERT OR IGNORE INTO unique_visitors (visitor_key) VALUES (?)", (key,))
            count = db.execute("SELECT COUNT(*) FROM unique_visitors").fetchone()[0]
        self.result({"count": count})

    def do_GET(self):
        if urlsplit(self.path).path == "/api/visitors":
            return self.count()
        return super().do_GET()

    def do_POST(self):
        if urlsplit(self.path).path != "/api/visitors":
            return self.result({"error": "Not found"}, 404)
        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc != self.headers.get("Host"):
            return self.result({"error": "Origin not allowed"}, 403)
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                return self.result({"error": "Invalid request"}, 400)
            data = json.loads(self.rfile.read(length))
            value = data.get("visitorId") if isinstance(data, dict) else None
            visitor = str(uuid.UUID(value, version=4)) if isinstance(value, str) else None
            if visitor and visitor != value.lower():
                visitor = None
        except (ValueError, TypeError, AttributeError):
            return self.result({"error": "Invalid request"}, 400)
        self.count(visitor)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    DB.parent.mkdir(exist_ok=True)
    with connect():
        pass
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        print(f"Open http://localhost:{args.port}/ in your browser. Press Ctrl+C to stop.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    main()
