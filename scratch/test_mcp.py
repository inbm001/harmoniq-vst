import socket
import json
import time

def send_cmd(cmd):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(3.0)
    s.connect(('127.0.0.1', 9877))
    s.sendall(json.dumps(cmd).encode('utf-8') + b'\n')
    data = b''
    while True:
        try:
            chunk = s.recv(16384)
            if not chunk:
                break
            data += chunk
            res = json.loads(data.decode('utf-8'))
            s.close()
            return res
        except Exception:
            continue
    s.close()
    return json.loads(data.decode('utf-8')) if data else None

if __name__ == '__main__':
    res = send_cmd({'type': 'get_tracks_overview'})
    print("TRACKS OVERVIEW:", res)
