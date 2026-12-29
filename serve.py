"""Local preview with the same page fallback as Vercel."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
import re


class PreviewHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if re.fullmatch(r"/[a-z]+/?", urlsplit(path).path):
            path = "/index.html"
        return super().translate_path(path)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8000), PreviewHandler).serve_forever()
