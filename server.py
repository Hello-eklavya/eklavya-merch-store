import http.server
import json
import os
import socketserver

PORT = 5050
DIRECTORY = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        # Emulate Vercel cleanUrls for /admin locally
        if self.path == "/admin" or self.path.startswith("/admin?"):
            self.path = "/admin.html"
        elif self.path == "/api/config":
            body = json.dumps({
                "configured": False,
                "supabaseUrl": None,
                "supabaseAnonKey": None,
            }).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with ReusableTCPServer(("127.0.0.1", PORT), Handler) as httpd:
        print(f"Eklavya Merch Store running at http://127.0.0.1:{PORT}")
        print(f"Admin preview running at       http://127.0.0.1:{PORT}/admin")
        httpd.serve_forever()
