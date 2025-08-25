#!/usr/bin/env python3
import subprocess
import time
import base64
from http.server import HTTPServer, BaseHTTPRequestHandler
import threading

class VideoHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/stream':
            self.send_response(200)
            self.send_header('Content-type', 'multipart/x-mixed-replace; boundary=frame')
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            
            try:
                while True:
                    # Capture screenshot
                    screenshot = self.capture_screenshot()
                    if screenshot:
                        # Send frame
                        frame = f"--frame\r\nContent-Type: image/png\r\nContent-Length: {len(screenshot)}\r\n\r\n"
                        self.wfile.write(frame.encode() + screenshot + b"\r\n")
                        self.wfile.flush()
                    
                    time.sleep(0.5)  # 2 FPS for smooth video
                    
            except (BrokenPipeError, ConnectionResetError):
                pass  # Client disconnected
    
    def capture_screenshot(self):
        try:
            result = subprocess.run(
                ["adb", "exec-out", "screencap", "-p"],
                capture_output=True,
                timeout=3
            )
            if result.returncode == 0 and result.stdout:
                return result.stdout
        except:
            pass
        return None
    
    def log_message(self, format, *args):
        pass  # Suppress logs

def start_server(port=8080):
    server = HTTPServer(('localhost', port), VideoHandler)
    print(f"Video server running on port {port}")
    server.serve_forever()

if __name__ == "__main__":
    start_server()

