# servidor local do Dátilo. python servir.py [porta]
import os, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
class S(ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True
class H(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp'}
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
porta = int(sys.argv[1]) if len(sys.argv) > 1 else 4190
print(f'Abra http://localhost:{porta}', flush=True)
S(('127.0.0.1', porta), partial(H, directory=os.path.dirname(os.path.abspath(__file__)))).serve_forever()
