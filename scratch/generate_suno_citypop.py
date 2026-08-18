#!/usr/bin/env python3
"""
Dynamic City Pop with High-Contrast Verse vs Chorus:
1. Verse (Night Walk):
   - Chords: Dm7 -> G7 -> Cmaj7 -> Am7 (Smooth, laid-back, nocturnal)
   - Drums: Mellow Closed Hi-hat, 1-3 Kick, gentle Snare
   - Bass: Deep low register (C1-G1), walking roots, no octave jumps
   - Lead: Low-mid vocal range (A3-E4), intimate phrasing
   - Organ: Completely SILENT (Creating negative space)

2. Chorus (Neon Explosion / Climax):
   - Chords: Fmaj7 -> G7 -> Em7 -> A7 (Uplifting Royal Progression with A7 dominant push!)
   - Drums: High-energy 16-beat funk push kick + Open Hi-hats + Powerful Backbeat
   - Bass: Octave funk pops, 16th syncopation, driving energy
   - Lead: High soaring hook (E5-A5 Climax!) with wide interval leaps
   - Organ: Aggressive 16th staccato chanks (쨉-자-쨉) on every 2 & 4!
"""

import socket, json, time

def send_cmd(cmd, port=9877):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(5.0)
    s.connect(('127.0.0.1', port))
    s.sendall(json.dumps(cmd).encode('utf-8') + b'\n')
    data = b''
    while True:
        try:
            chunk = s.recv(32768)
            if not chunk: break
            data += chunk
            res = json.loads(data.decode('utf-8'))
            s.close()
            return res
        except Exception: continue
    s.close()
    return json.loads(data.decode('utf-8')) if data else None

def add_notes(target_list, pitches, start_t, duration, vel):
    for p in pitches:
        target_list.append({"pitch": p, "start_time": start_t, "duration": duration, "velocity": vel})

def build_contrast_citypop():
    print("🧹 [Step 1] Initializing Timeline...")
    send_cmd({'type': 'stop_playback'})
    send_cmd({'type': 'set_current_song_time', 'params': {'time': 0.0}})
    send_cmd({'type': 'set_tempo', 'params': {'tempo': 114.0}})

    # =========================================================================
    # 1. VERSE SECTION (16 bars = 64 beats) - Soft, Mellow, Low Register
    # Chords: Dm7(50,53,57,60) -> G7(55,59,62,65) -> Cmaj7(48,52,55,59) -> Am7(45,48,52,55)
    # =========================================================================
    d_verse = []
    for bar in range(16):
        b = bar * 4.0
        d_verse.extend([
            {"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 90}, # Gentle Kick
            {"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 85},
            {"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 95}, # Gentle Snare
            {"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 98},
        ])
        for i in range(8): # 8th note simple hi-hats (No 16th busyness)
            d_verse.append({"pitch": 42, "start_time": b + i * 0.5, "duration": 0.2, "velocity": 65 if i%2==0 else 45})

    b_verse = []
    v_roots = [38, 43, 36, 45] # D1, G1, C1, A1 (Low deep register)
    for bar in range(16):
        b = bar * 4.0
        r = v_roots[bar % 4]
        b_verse.extend([
            {"pitch": r, "start_time": b + 0.0, "duration": 0.9, "velocity": 95}, # Long smooth walking bass
            {"pitch": r, "start_time": b + 1.5, "duration": 0.4, "velocity": 85},
            {"pitch": r + 7, "start_time": b + 2.0, "duration": 0.8, "velocity": 90},
            {"pitch": r, "start_time": b + 3.0, "duration": 0.8, "velocity": 88},
        ])

    ep_verse = []
    v_chords = [
        [50, 53, 57, 60], # Dm7
        [55, 59, 62, 65], # G7
        [48, 52, 55, 59], # Cmaj7
        [45, 48, 52, 55], # Am7
    ]
    for bar in range(16):
        b = bar * 4.0
        ch = v_chords[bar % 4]
        add_notes(ep_verse, ch, b + 0.5, 0.8, 75)
        add_notes(ep_verse, ch, b + 2.5, 1.2, 72)

    sax_verse = []
    # Low-mid range, intimate 2-bar conversational phrasing (A3-E4)
    for rep in range(2):
        b = rep * 32.0
        sax_verse.extend([
            {"pitch": 57, "start_time": b + 0.0, "duration": 0.8, "velocity": 95}, # A3
            {"pitch": 60, "start_time": b + 1.0, "duration": 0.8, "velocity": 98}, # C4
            {"pitch": 62, "start_time": b + 2.0, "duration": 1.8, "velocity": 105},# D4
            {"pitch": 60, "start_time": b + 4.0, "duration": 0.8, "velocity": 95}, # C4
            {"pitch": 59, "start_time": b + 5.0, "duration": 1.8, "velocity": 98}, # B3
            {"pitch": 55, "start_time": b + 8.0, "duration": 2.5, "velocity": 100},# G3 (Deep resolution)
        ])
        sax_verse.extend([
            {"pitch": 60, "start_time": b + 16.0, "duration": 0.8, "velocity": 98},
            {"pitch": 62, "start_time": b + 17.0, "duration": 0.8, "velocity": 102},
            {"pitch": 64, "start_time": b + 18.0, "duration": 1.8, "velocity": 108},# E4
            {"pitch": 62, "start_time": b + 20.0, "duration": 0.8, "velocity": 95},
            {"pitch": 60, "start_time": b + 21.0, "duration": 1.8, "velocity": 102},
            {"pitch": 57, "start_time": b + 24.0, "duration": 2.8, "velocity": 105},# A3
        ])

    org_verse = [] # Organ is COMPLETELY SILENT in Verse to make Chorus hit 10x harder!

    # =========================================================================
    # 2. CHORUS SECTION (16 bars = 64 beats) - High Energy, Soaring, Full Funk!
    # Chords: Fmaj7 -> G7 -> Em7 -> A7 (with A7 spice!)
    # =========================================================================
    d_chorus = []
    for bar in range(16):
        b = bar * 4.0
        d_chorus.extend([
            {"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 118}, # Punchy Kick
            {"pitch": 36, "start_time": b + 1.75, "duration": 0.2, "velocity": 105}, # 16th Funk Push!
            {"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 112},
            {"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 122}, # Exploding Snare
            {"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 125},
            {"pitch": 38, "start_time": b + 2.5, "duration": 0.15, "velocity": 55},  # Snare Ghost
        ])
        for i in range(16):
            t = b + i * 0.25
            is_open = i in [6, 14] # Open hi-hats on upbeats!
            d_chorus.append({"pitch": 46 if is_open else 42, "start_time": t, "duration": 0.18 if is_open else 0.12, "velocity": 102 if is_open else (90 if i%4==0 else 68)})
        if bar in [7, 15]:
            d_chorus.extend([
                {"pitch": 38, "start_time": b + 3.25, "duration": 0.15, "velocity": 98},
                {"pitch": 38, "start_time": b + 3.5, "duration": 0.15, "velocity": 112},
                {"pitch": 38, "start_time": b + 3.75, "duration": 0.15, "velocity": 127}
            ])

    b_chorus = []
    c_roots = [41, 43, 40, 45] # F1, G1, E1, A1
    for bar in range(16):
        b = bar * 4.0
        r = c_roots[bar % 4]
        b_chorus.extend([
            {"pitch": r, "start_time": b + 0.0, "duration": 0.5, "velocity": 122}, # Heavy Root
            {"pitch": r + 12, "start_time": b + 0.75, "duration": 0.25, "velocity": 105}, # Octave Funk Pop!
            {"pitch": r, "start_time": b + 1.25, "duration": 0.4, "velocity": 108},
            {"pitch": r + 12, "start_time": b + 2.0, "duration": 0.25, "velocity": 98},
            {"pitch": r + 7, "start_time": b + 2.75, "duration": 0.25, "velocity": 102}, # 5th bounce
            {"pitch": r, "start_time": b + 3.25, "duration": 0.45, "velocity": 115},
        ])

    ep_chorus = []
    c_chords = [
        [53, 57, 60, 64], # Fmaj7
        [55, 59, 62, 65], # G7
        [52, 55, 59, 62], # Em7
        [57, 61, 64, 67], # A7 (Bright C#61 spice!)
    ]
    for bar in range(16):
        b = bar * 4.0
        ch = c_chords[bar % 4]
        add_notes(ep_chorus, ch, b + 0.0, 0.5, 92)
        add_notes(ep_chorus, ch, b + 0.75, 0.7, 98)
        add_notes(ep_chorus, ch, b + 2.0, 0.5, 90)
        add_notes(ep_chorus, ch, b + 2.75, 0.6, 95)
        add_notes(ep_chorus, ch, b + 3.5, 0.45, 98)

    sax_chorus = []
    # Soaring High Climax Register (E5-A5)
    for rep in range(2):
        b = rep * 32.0
        sax_chorus.extend([
            {"pitch": 76, "start_time": b + 0.0, "duration": 0.8, "velocity": 122}, # E5
            {"pitch": 79, "start_time": b + 1.0, "duration": 0.8, "velocity": 125}, # G5
            {"pitch": 81, "start_time": b + 2.0, "duration": 1.6, "velocity": 128}, # A5 (High Climax Peak!)
            {"pitch": 79, "start_time": b + 4.0, "duration": 0.8, "velocity": 118},
            {"pitch": 76, "start_time": b + 5.0, "duration": 0.8, "velocity": 115},
            {"pitch": 74, "start_time": b + 6.0, "duration": 1.8, "velocity": 120},
            {"pitch": 72, "start_time": b + 8.0, "duration": 0.8, "velocity": 118},
            {"pitch": 76, "start_time": b + 9.0, "duration": 0.8, "velocity": 120},
            {"pitch": 79, "start_time": b + 10.0, "duration": 1.8, "velocity": 125},
            {"pitch": 76, "start_time": b + 12.0, "duration": 0.8, "velocity": 118},
            {"pitch": 74, "start_time": b + 13.0, "duration": 0.8, "velocity": 115},
            {"pitch": 72, "start_time": b + 14.0, "duration": 2.8, "velocity": 128}, # Pure Resolution!
        ])

    org_chorus = []
    # 16th Staccato Chanks firing on every 2 & 4!
    triads = [[65, 69, 72], [67, 71, 74], [64, 67, 71], [69, 73, 76]]
    for bar in range(16):
        b = bar * 4.0
        tri = triads[bar % 4]
        for t_off in [0.0, 0.75, 1.5, 2.25, 3.0, 3.5]:
            add_notes(org_chorus, tri, b + t_off, 0.08, 105)

    # =========================================================================
    # 3. TIMELINE LAYOUT (104 BARS WITH MASSIVE CONTRAST)
    # =========================================================================
    timeline = [
        {"name": "Intro", "start": 0.0, "len": 32.0, "slot": 1, "d": d_verse[:16], "b": b_verse[:16], "ep": ep_verse[:16], "sax": sax_verse[:6], "org": []},
        {"name": "Verse 1 (Mellow)", "start": 32.0, "len": 64.0, "slot": 2, "d": d_verse, "b": b_verse, "ep": ep_verse, "sax": sax_verse, "org": []},
        {"name": "Chorus 1 (Explosion)", "start": 96.0, "len": 64.0, "slot": 3, "d": d_chorus, "b": b_chorus, "ep": ep_chorus, "sax": sax_chorus, "org": org_chorus},
        {"name": "Verse 2 (Mellow)", "start": 160.0, "len": 64.0, "slot": 4, "d": d_verse, "b": b_verse, "ep": ep_verse, "sax": sax_verse, "org": []},
        {"name": "Chorus 2 (Explosion)", "start": 224.0, "len": 64.0, "slot": 5, "d": d_chorus, "b": b_chorus, "ep": ep_chorus, "sax": sax_chorus, "org": org_chorus},
        {"name": "Breakdown", "start": 288.0, "len": 16.0, "slot": 6, "d": [], "b": [], "ep": ep_verse[:8], "sax": [], "org": []},
        {"name": "Build", "start": 304.0, "len": 16.0, "slot": 7, "d": d_chorus[:16], "b": b_chorus[:16], "ep": ep_chorus[:16], "sax": sax_chorus[:4], "org": org_chorus[:16]},
        {"name": "Final Chorus (Max)", "start": 320.0, "len": 64.0, "slot": 8, "d": d_chorus, "b": b_chorus, "ep": ep_chorus, "sax": sax_chorus, "org": org_chorus},
        {"name": "Outro", "start": 384.0, "len": 32.0, "slot": 9, "d": d_verse[:16], "b": b_verse[:16], "ep": ep_verse[:16], "sax": sax_verse[:6], "org": []},
    ]

    print("🚀 [Step 2] Injecting High-Contrast Clips across all 5 tracks...")
    for item in timeline:
        dest_time = item["start"]
        slot = item["slot"]
        length = item["len"]
        t_data = [item["d"], item["b"], item["ep"], item["sax"], item["org"]]

        for tr_idx in range(5):
            notes = t_data[tr_idx]
            clip_name = f"{item['name']} (T{tr_idx+1})"
            send_cmd({'type': 'create_clip', 'params': {'track_index': tr_idx, 'clip_index': slot, 'length': length}})
            send_cmd({'type': 'set_clip_name', 'params': {'track_index': tr_idx, 'clip_index': slot, 'name': clip_name}})
            if notes:
                for b_i in range(0, len(notes), 200):
                    send_cmd({'type': 'add_notes_to_clip', 'params': {'track_index': tr_idx, 'clip_index': slot, 'notes': notes[b_i:b_i+200]}})
            send_cmd({'type': 'duplicate_session_clip_to_arrangement', 'params': {'track_index': tr_idx, 'clip_index': slot, 'destination_time': dest_time}})
            time.sleep(0.01)

    print("▶️ [Step 3] Starting Playback...")
    send_cmd({'type': 'switch_to_arrangement_view'})
    send_cmd({'type': 'set_current_song_time', 'params': {'time': 0.0}})
    send_cmd({'type': 'start_playback'})
    print("HIGH_CONTRAST_CITYPOP_PLAYING")

if __name__ == '__main__':
    build_contrast_citypop()
