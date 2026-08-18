import socket
import json

def send_cmd(cmd):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(5.0)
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
    locators = send_cmd({'type': 'get_locators'})
    print("LOCATORS:", json.dumps(locators, indent=2, ensure_ascii=False))

    session_info = send_cmd({'type': 'get_session_info'})
    print("SESSION_INFO:", json.dumps(session_info, indent=2, ensure_ascii=False))

    arr_clips = send_cmd({'type': 'get_arrangement_clips'})
    print("ARRANGEMENT_CLIPS:", json.dumps(arr_clips, indent=2, ensure_ascii=False))
