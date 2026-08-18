#!/usr/bin/env python3
"""
City Pop Arrangement View Arranger
Aligns and places bespoke MIDI patterns for every song form section matching the Locators:
- Intro: 0.0 ~ 32.0 (8 bars)
- Verse 1: 32.0 ~ 96.0 (16 bars)
- Chorus 1: 96.0 ~ 160.0 (16 bars)
- Verse 2: 160.0 ~ 224.0 (16 bars)
- Chorus 2: 224.0 ~ 288.0 (16 bars)
- Breakdown: 288.0 ~ 304.0 (4 bars)
- Build: 304.0 ~ 320.0 (4 bars)
- Final Chorus: 320.0 ~ 384.0 (16 bars)
- Outro: 384.0 ~ 416.0 (8 bars)
- Final Hit: 416.0
"""

import socket
import json
import time

def send_cmd(cmd, port=9877):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(10.0)
    s.connect(('127.0.0.1', port))
    s.sendall(json.dumps(cmd).encode('utf-8') + b'\n')
    data = b''
    while True:
        try:
            chunk = s.recv(32768)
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

def add_chord(notes_list, pitches, start_t, duration, vel=85):
    for p in pitches:
        notes_list.append({
            "pitch": p,
            "start_time": start_t,
            "duration": duration,
            "velocity": vel
        })

def generate_section_data():
    # Sections to generate:
    # 1. Intro (32 beats / 8 bars)
    # 2. Verse (64 beats / 16 bars)
    # 3. Chorus (64 beats / 16 bars)
    # 4. Verse2 (64 beats / 16 bars)
    # 5. Chorus2 (64 beats / 16 bars)
    # 6. Breakdown (16 beats / 4 bars)
    # 7. Build (16 beats / 4 bars)
    # 8. FinalChorus (64 beats / 16 bars)
    # 9. Outro (32 beats / 8 bars)
    # 10. EndHit (4 beats / 1 bar)

    # ----------------------------------------------------
    # CHORDS DEFINITION (D Major / B minor key)
    # ----------------------------------------------------
    # Gmaj9: [55, 59, 62, 66, 69] (G3, B3, D4, F#4, A4)
    # A13: [57, 61, 64, 67, 69, 73] (A3, C#4, E4, G4, A4, C#5)
    # F#m7: [54, 57, 61, 64, 66, 71] (F#3, A3, C#4, E4, F#4, B4)
    # Bm9: [59, 62, 66, 69, 73] (B3, D4, F#4, A4, C#5)
    # Em9: [52, 55, 59, 62, 66] (E3, G3, B3, D4, F#4)
    # Dmaj9: [50, 54, 57, 61, 64, 69] (D3, F#3, A3, C#4, E4, A4)

    sections = {}

    # ====================================================
    # 1. INTRO (8 bars = 32 beats)
    # ====================================================
    # Drums: Bars 1-4 minimal side stick + hihat, Bars 5-8 full groove + fill
    d_intro = []
    # Bars 1-4 (0 to 16 beats): Minimal
    for bar in range(4):
        b = bar * 4.0
        # Light kick on 1 and 3
        d_intro.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.2, "velocity": 85})
        d_intro.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.2, "velocity": 80})
        # Side stick on 2 and 4 (Pitch 37)
        d_intro.append({"pitch": 37, "start_time": b + 1.0, "duration": 0.2, "velocity": 85})
        d_intro.append({"pitch": 37, "start_time": b + 3.0, "duration": 0.2, "velocity": 90})
        # 8th note hi-hats
        for i in range(8):
            d_intro.append({"pitch": 42, "start_time": b + i * 0.5, "duration": 0.2, "velocity": 70 if i%2==0 else 55})

    # Bars 5-8 (16 to 32 beats): Full drum groove enter
    d_intro.append({"pitch": 49, "start_time": 16.0, "duration": 1.0, "velocity": 110}) # Crash
    for bar in range(4, 8):
        b = bar * 4.0
        d_intro.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 115})
        d_intro.append({"pitch": 36, "start_time": b + 1.0, "duration": 0.25, "velocity": 105})
        d_intro.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 110})
        d_intro.append({"pitch": 36, "start_time": b + 3.0, "duration": 0.25, "velocity": 105})
        d_intro.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 115})
        d_intro.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 118})
        for i in range(16):
            t = b + i * 0.25
            if i in [6, 14]:
                d_intro.append({"pitch": 46, "start_time": t, "duration": 0.2, "velocity": 95})
            else:
                d_intro.append({"pitch": 42, "start_time": t, "duration": 0.15, "velocity": 90 if i%4==0 else 70})
        if bar == 7: # Intro exit fill
            for f_i, f_t in enumerate([2.5, 2.75, 3.0, 3.25, 3.5, 3.75]):
                d_intro.append({"pitch": 38 if f_i<3 else 48, "start_time": b + f_t, "duration": 0.2, "velocity": 85 + f_i*6})

    # Bass Intro
    b_intro = []
    # Bars 1-4: Sustained root notes
    b_intro.extend([
        {"pitch": 43, "start_time": 0.0, "duration": 3.8, "velocity": 85}, # G2
        {"pitch": 45, "start_time": 4.0, "duration": 3.8, "velocity": 85}, # A2
        {"pitch": 42, "start_time": 8.0, "duration": 3.8, "velocity": 85}, # F#2
        {"pitch": 47, "start_time": 12.0, "duration": 3.8, "velocity": 85}, # B2
    ])
    # Bars 5-8: Slap funk starts
    for b_idx, root in enumerate([43, 45, 42, 47]):
        t = 16.0 + b_idx * 4.0
        b_intro.extend([
            {"pitch": root, "start_time": t + 0.0, "duration": 0.4, "velocity": 115},
            {"pitch": root + 12, "start_time": t + 0.75, "duration": 0.2, "velocity": 105},
            {"pitch": root, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
            {"pitch": root + 12, "start_time": t + 2.0, "duration": 0.2, "velocity": 90},
            {"pitch": root + 11, "start_time": t + 2.75, "duration": 0.2, "velocity": 95},
            {"pitch": root, "start_time": t + 3.25, "duration": 0.4, "velocity": 105},
        ])

    # EP Intro: Soft sustained chords bars 1-4, rhythmic bars 5-8
    ep_intro = []
    ep_chords = [
        ([55, 59, 62, 66, 69], 0.0),
        ([57, 61, 64, 67, 73], 4.0),
        ([54, 57, 61, 64, 71], 8.0),
        ([59, 62, 66, 69, 73], 12.0)
    ]
    for ch, offset in ep_chords:
        add_chord(ep_intro, ch, offset, 3.8, 75)
    # Bars 5-8
    for ch, offset in ep_chords:
        t = 16.0 + offset
        add_chord(ep_intro, ch, t + 0.0, 0.45, 85)
        add_chord(ep_intro, ch, t + 0.75, 0.6, 90)
        add_chord(ep_intro, ch, t + 2.0, 0.45, 82)
        add_chord(ep_intro, ch, t + 2.75, 0.5, 88)
        add_chord(ep_intro, ch, t + 3.5, 0.4, 90)

    # Brass Intro: Enter on bar 5 (16.0) with sparkling city pop fanfare
    brass_intro = [
        {"pitch": 74, "start_time": 16.0, "duration": 0.3, "velocity": 110}, # D5
        {"pitch": 78, "start_time": 16.0, "duration": 0.3, "velocity": 110}, # F#5
        {"pitch": 74, "start_time": 16.75, "duration": 0.4, "velocity": 115},
        {"pitch": 78, "start_time": 16.75, "duration": 0.4, "velocity": 115},
        {"pitch": 81, "start_time": 17.75, "duration": 0.4, "velocity": 110}, # A5
        {"pitch": 78, "start_time": 18.25, "duration": 0.4, "velocity": 105}, # F#5
        {"pitch": 76, "start_time": 18.75, "duration": 0.4, "velocity": 105}, # E5
        {"pitch": 74, "start_time": 19.25, "duration": 0.8, "velocity": 115}, # D5

        {"pitch": 76, "start_time": 20.0, "duration": 0.3, "velocity": 105},
        {"pitch": 78, "start_time": 20.5, "duration": 0.3, "velocity": 105},
        {"pitch": 81, "start_time": 21.0, "duration": 1.2, "velocity": 118}, # A5 hold
        {"pitch": 83, "start_time": 22.5, "duration": 0.35, "velocity": 110}, # B5
        {"pitch": 81, "start_time": 23.0, "duration": 0.8, "velocity": 112},

        {"pitch": 73, "start_time": 24.0, "duration": 0.4, "velocity": 105}, # C#5
        {"pitch": 76, "start_time": 24.75, "duration": 0.5, "velocity": 110}, # E5
        {"pitch": 74, "start_time": 25.75, "duration": 0.4, "velocity": 105}, # D5
        {"pitch": 71, "start_time": 26.5, "duration": 1.2, "velocity": 115},  # B4

        {"pitch": 69, "start_time": 28.5, "duration": 0.3, "velocity": 100}, # A4
        {"pitch": 71, "start_time": 29.0, "duration": 0.3, "velocity": 105}, # B4
        {"pitch": 74, "start_time": 29.5, "duration": 0.3, "velocity": 110}, # D5
        {"pitch": 76, "start_time": 30.0, "duration": 0.3, "velocity": 115}, # E5
        {"pitch": 78, "start_time": 30.5, "duration": 1.4, "velocity": 120}, # F#5
    ]

    # Guitar Intro: Enter on bar 5 (16.0)
    gt_intro = []
    for bar in range(4, 8):
        b = bar * 4.0
        triad = [62, 66, 69, 71] if bar==4 else ([64, 67, 69, 73] if bar==5 else ([61, 66, 69, 73] if bar==6 else [62, 66, 69, 74]))
        for i in range(16):
            t = b + i * 0.25
            if i in [0, 3, 6, 8, 11, 14]:
                add_chord(gt_intro, triad, t, 0.18, 90)
            elif i in [2, 7, 10, 15]:
                gt_intro.append({"pitch": triad[0], "start_time": t, "duration": 0.08, "velocity": 55})

    sections["intro"] = {
        "length": 32.0,
        "tracks": [d_intro, b_intro, ep_intro, brass_intro, gt_intro]
    }

    # ====================================================
    # 2. VERSE 1 & 2 (16 bars = 64 beats)
    # ====================================================
    # Drums Verse: Tight groove, 2/4 snare, light ghost notes, fills at bar 8 & 16
    d_verse = []
    d_verse.append({"pitch": 49, "start_time": 0.0, "duration": 1.0, "velocity": 95}) # Gentle crash
    for bar in range(16):
        b = bar * 4.0
        d_verse.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 105})
        d_verse.append({"pitch": 36, "start_time": b + 1.75, "duration": 0.2, "velocity": 90})
        d_verse.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 100})
        d_verse.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 110})
        d_verse.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 112})
        d_verse.append({"pitch": 38, "start_time": b + 2.5, "duration": 0.15, "velocity": 50}) # Ghost
        for i in range(16):
            t = b + i * 0.25
            d_verse.append({"pitch": 42, "start_time": t, "duration": 0.15, "velocity": 85 if i%4==0 else 60})
        if bar in [7, 15]:
            d_verse.append({"pitch": 38, "start_time": b + 3.5, "duration": 0.2, "velocity": 95})
            d_verse.append({"pitch": 38, "start_time": b + 3.75, "duration": 0.2, "velocity": 105})

    # Bass Verse: Bouncy, spacious fingerstyle groove
    b_verse = []
    for block in range(4):
        b_start = block * 16.0
        roots = [43, 45, 42, 47]
        for b_i, r in enumerate(roots):
            t = b_start + b_i * 4.0
            b_verse.extend([
                {"pitch": r, "start_time": t + 0.0, "duration": 0.5, "velocity": 105},
                {"pitch": r, "start_time": t + 1.0, "duration": 0.3, "velocity": 95},
                {"pitch": r + 12, "start_time": t + 1.75, "duration": 0.2, "velocity": 90},
                {"pitch": r, "start_time": t + 2.25, "duration": 0.4, "velocity": 100},
                {"pitch": r + 10, "start_time": t + 3.0, "duration": 0.3, "velocity": 85},
                {"pitch": r + 11, "start_time": t + 3.5, "duration": 0.3, "velocity": 90},
            ])

    # EP Verse: Warm comping leaving vocal room
    ep_verse = []
    for block in range(4):
        b_start = block * 16.0
        for ch, offset in ep_chords:
            t = b_start + offset
            add_chord(ep_verse, ch, t + 0.25, 0.6, 80)
            add_chord(ep_verse, ch, t + 1.5, 0.5, 75)
            add_chord(ep_verse, ch, t + 2.75, 0.6, 82)

    # Brass Verse: Call & response accents every 4 bars
    brass_verse = []
    for block in range(4):
        t = block * 16.0 + 12.0 # 4th bar of each block
        brass_verse.extend([
            {"pitch": 74, "start_time": t + 2.5, "duration": 0.25, "velocity": 95},
            {"pitch": 78, "start_time": t + 2.5, "duration": 0.25, "velocity": 95},
            {"pitch": 76, "start_time": t + 3.0, "duration": 0.25, "velocity": 100},
            {"pitch": 74, "start_time": t + 3.5, "duration": 0.5, "velocity": 105},
        ])

    # Guitar Verse: Subdued funk cutting
    gt_verse = []
    for bar in range(16):
        b = bar * 4.0
        triad = [62, 66, 69, 71] if bar%4==0 else ([64, 67, 69, 73] if bar%4==1 else ([61, 66, 69, 73] if bar%4==2 else [62, 66, 69, 74]))
        for i in range(16):
            t = b + i * 0.25
            if i in [0, 6, 10, 14]:
                add_chord(gt_verse, triad, t, 0.15, 75)

    sections["verse"] = {
        "length": 64.0,
        "tracks": [d_verse, b_verse, ep_verse, brass_verse, gt_verse]
    }

    # ====================================================
    # 3. CHORUS 1 & 2 (16 bars = 64 beats)
    # ====================================================
    # Use full energetic groove created earlier
    d_chorus = []
    for bar in range(16):
        b = bar * 4.0
        if bar in [0, 8]:
            d_chorus.append({"pitch": 49, "start_time": b + 0.0, "duration": 1.0, "velocity": 115})
        d_chorus.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 115})
        d_chorus.append({"pitch": 36, "start_time": b + 1.0, "duration": 0.25, "velocity": 105})
        d_chorus.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 112})
        d_chorus.append({"pitch": 36, "start_time": b + 3.0, "duration": 0.25, "velocity": 105})
        if bar % 2 == 0:
            d_chorus.append({"pitch": 36, "start_time": b + 2.75, "duration": 0.2, "velocity": 95})
        else:
            d_chorus.append({"pitch": 36, "start_time": b + 1.75, "duration": 0.2, "velocity": 95})
            d_chorus.append({"pitch": 36, "start_time": b + 3.5, "duration": 0.2, "velocity": 100})
        d_chorus.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 118})
        d_chorus.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 120})
        d_chorus.append({"pitch": 38, "start_time": b + 1.75, "duration": 0.15, "velocity": 60})
        d_chorus.append({"pitch": 38, "start_time": b + 2.5, "duration": 0.15, "velocity": 55})
        for i in range(16):
            t = b + i * 0.25
            if i in [6, 14]:
                d_chorus.append({"pitch": 46, "start_time": t, "duration": 0.22, "velocity": 100})
            else:
                d_chorus.append({"pitch": 42, "start_time": t, "duration": 0.18, "velocity": 100 if i%4==0 else 75})
        if bar in [7, 15]:
            d_chorus.append({"pitch": 38, "start_time": b + 3.25, "duration": 0.15, "velocity": 90})
            d_chorus.append({"pitch": 38, "start_time": b + 3.5, "duration": 0.15, "velocity": 105})
            d_chorus.append({"pitch": 38, "start_time": b + 3.75, "duration": 0.15, "velocity": 115})

    b_chorus = []
    for block in range(4):
        b_start = block * 16.0
        # G
        t = b_start
        b_chorus.extend([
            {"pitch": 43, "start_time": t + 0.0, "duration": 0.4, "velocity": 115},
            {"pitch": 55, "start_time": t + 0.75, "duration": 0.2, "velocity": 105},
            {"pitch": 43, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
            {"pitch": 55, "start_time": t + 2.0, "duration": 0.2, "velocity": 90},
            {"pitch": 54, "start_time": t + 2.75, "duration": 0.2, "velocity": 95},
            {"pitch": 43, "start_time": t + 3.25, "duration": 0.4, "velocity": 110},
            {"pitch": 45, "start_time": t + 3.75, "duration": 0.2, "velocity": 105},
        ])
        # A
        t = b_start + 4.0
        b_chorus.extend([
            {"pitch": 45, "start_time": t + 0.0, "duration": 0.4, "velocity": 115},
            {"pitch": 57, "start_time": t + 0.75, "duration": 0.2, "velocity": 105},
            {"pitch": 45, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
            {"pitch": 57, "start_time": t + 2.0, "duration": 0.2, "velocity": 90},
            {"pitch": 55, "start_time": t + 2.75, "duration": 0.2, "velocity": 95},
            {"pitch": 45, "start_time": t + 3.25, "duration": 0.4, "velocity": 110},
            {"pitch": 44, "start_time": t + 3.75, "duration": 0.2, "velocity": 100},
        ])
        # F#
        t = b_start + 8.0
        b_chorus.extend([
            {"pitch": 42, "start_time": t + 0.0, "duration": 0.4, "velocity": 115},
            {"pitch": 54, "start_time": t + 0.75, "duration": 0.2, "velocity": 105},
            {"pitch": 42, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
            {"pitch": 54, "start_time": t + 2.0, "duration": 0.2, "velocity": 90},
            {"pitch": 52, "start_time": t + 2.75, "duration": 0.2, "velocity": 95},
            {"pitch": 42, "start_time": t + 3.25, "duration": 0.4, "velocity": 105},
            {"pitch": 46, "start_time": t + 3.75, "duration": 0.2, "velocity": 100},
        ])
        # Bm or Turnaround
        t = b_start + 12.0
        if block % 2 == 0:
            b_chorus.extend([
                {"pitch": 47, "start_time": t + 0.0, "duration": 0.4, "velocity": 115},
                {"pitch": 59, "start_time": t + 0.75, "duration": 0.2, "velocity": 105},
                {"pitch": 47, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
                {"pitch": 57, "start_time": t + 2.0, "duration": 0.25, "velocity": 95},
                {"pitch": 55, "start_time": t + 2.5, "duration": 0.25, "velocity": 95},
                {"pitch": 54, "start_time": t + 3.0, "duration": 0.25, "velocity": 100},
                {"pitch": 52, "start_time": t + 3.5, "duration": 0.3, "velocity": 105},
            ])
        else:
            b_chorus.extend([
                {"pitch": 40, "start_time": t + 0.0, "duration": 0.5, "velocity": 115},
                {"pitch": 52, "start_time": t + 0.75, "duration": 0.2, "velocity": 100},
                {"pitch": 40, "start_time": t + 1.25, "duration": 0.3, "velocity": 100},
                {"pitch": 45, "start_time": t + 2.0, "duration": 0.5, "velocity": 115},
                {"pitch": 57, "start_time": t + 2.75, "duration": 0.2, "velocity": 105},
                {"pitch": 45, "start_time": t + 3.25, "duration": 0.3, "velocity": 100},
                {"pitch": 42, "start_time": t + 3.75, "duration": 0.2, "velocity": 95},
            ])

    ep_chorus = []
    for block in range(4):
        b_start = block * 16.0
        for chord_pitches, bar_offset in ep_chords:
            t = b_start + bar_offset
            add_chord(ep_chorus, chord_pitches, t + 0.0, 0.45, 90)
            add_chord(ep_chorus, chord_pitches, t + 0.75, 0.6, 95)
            add_chord(ep_chorus, chord_pitches, t + 2.0, 0.45, 88)
            add_chord(ep_chorus, chord_pitches, t + 2.75, 0.5, 92)
            add_chord(ep_chorus, chord_pitches, t + 3.5, 0.4, 96)

    brass_chorus = []
    for block in range(4):
        b_start = block * 16.0
        t = b_start
        brass_chorus.extend([
            {"pitch": 74, "start_time": t + 0.0, "duration": 0.25, "velocity": 108},
            {"pitch": 78, "start_time": t + 0.0, "duration": 0.25, "velocity": 108},
            {"pitch": 74, "start_time": t + 0.75, "duration": 0.4, "velocity": 112},
            {"pitch": 78, "start_time": t + 0.75, "duration": 0.4, "velocity": 112},
            {"pitch": 81, "start_time": t + 1.75, "duration": 0.35, "velocity": 110},
            {"pitch": 78, "start_time": t + 2.25, "duration": 0.35, "velocity": 108},
            {"pitch": 76, "start_time": t + 2.75, "duration": 0.35, "velocity": 105},
            {"pitch": 74, "start_time": t + 3.25, "duration": 0.6, "velocity": 115},
        ])
        t = b_start + 4.0
        brass_chorus.extend([
            {"pitch": 76, "start_time": t + 0.0, "duration": 0.3, "velocity": 105},
            {"pitch": 78, "start_time": t + 0.5, "duration": 0.3, "velocity": 108},
            {"pitch": 81, "start_time": t + 1.0, "duration": 0.8, "velocity": 118},
            {"pitch": 83, "start_time": t + 2.25, "duration": 0.3, "velocity": 112},
            {"pitch": 81, "start_time": t + 2.75, "duration": 0.4, "velocity": 108},
            {"pitch": 78, "start_time": t + 3.25, "duration": 0.6, "velocity": 110},
        ])
        t = b_start + 8.0
        brass_chorus.extend([
            {"pitch": 73, "start_time": t + 0.0, "duration": 0.4, "velocity": 108},
            {"pitch": 76, "start_time": t + 0.75, "duration": 0.5, "velocity": 112},
            {"pitch": 74, "start_time": t + 1.75, "duration": 0.4, "velocity": 108},
            {"pitch": 71, "start_time": t + 2.5, "duration": 0.9, "velocity": 115},
        ])
        t = b_start + 12.0
        if block % 2 == 0:
            brass_chorus.extend([
                {"pitch": 69, "start_time": t + 0.5, "duration": 0.25, "velocity": 98},
                {"pitch": 71, "start_time": t + 1.0, "duration": 0.25, "velocity": 105},
                {"pitch": 74, "start_time": t + 1.5, "duration": 0.25, "velocity": 108},
                {"pitch": 76, "start_time": t + 2.0, "duration": 0.25, "velocity": 112},
                {"pitch": 78, "start_time": t + 2.5, "duration": 0.9, "velocity": 118},
            ])
        else:
            brass_chorus.extend([
                {"pitch": 81, "start_time": t + 0.0, "duration": 0.35, "velocity": 115},
                {"pitch": 83, "start_time": t + 0.5, "duration": 0.35, "velocity": 118},
                {"pitch": 86, "start_time": t + 1.0, "duration": 0.8, "velocity": 125},
                {"pitch": 83, "start_time": t + 2.0, "duration": 0.3, "velocity": 110},
                {"pitch": 81, "start_time": t + 2.5, "duration": 0.3, "velocity": 105},
                {"pitch": 78, "start_time": t + 3.0, "duration": 0.8, "velocity": 115},
            ])

    gt_chorus = []
    for bar in range(16):
        b = bar * 4.0
        triad = [62, 66, 69, 71] if bar%4==0 else ([64, 67, 69, 73] if bar%4==1 else ([61, 66, 69, 73] if bar%4==2 else [62, 66, 69, 74]))
        for i in range(16):
            t = b + i * 0.25
            if i in [0, 3, 6, 8, 11, 14]:
                add_chord(gt_chorus, triad, t, 0.18, 98)
            elif i in [2, 7, 10, 15]:
                gt_chorus.append({"pitch": triad[0], "start_time": t, "duration": 0.08, "velocity": 65})

    sections["chorus"] = {
        "length": 64.0,
        "tracks": [d_chorus, b_chorus, ep_chorus, brass_chorus, gt_chorus]
    }

    # ====================================================
    # 4. BREAKDOWN (4 bars = 16 beats)
    # ====================================================
    # Mellow, chill, minimal drums (hihats & rim only), lush sustained EP chords, bass pad
    d_breakdown = []
    for bar in range(4):
        b = bar * 4.0
        d_breakdown.append({"pitch": 37, "start_time": b + 1.0, "duration": 0.2, "velocity": 75}) # Side stick
        d_breakdown.append({"pitch": 37, "start_time": b + 3.0, "duration": 0.2, "velocity": 80})
        for i in range(8):
            d_breakdown.append({"pitch": 42, "start_time": b + i * 0.5, "duration": 0.2, "velocity": 65 if i%2==0 else 45})

    b_breakdown = [
        {"pitch": 43, "start_time": 0.0, "duration": 3.8, "velocity": 80}, # G
        {"pitch": 45, "start_time": 4.0, "duration": 3.8, "velocity": 80}, # A
        {"pitch": 42, "start_time": 8.0, "duration": 3.8, "velocity": 80}, # F#
        {"pitch": 47, "start_time": 12.0, "duration": 3.8, "velocity": 85}, # B
    ]

    ep_breakdown = []
    for ch, offset in ep_chords:
        add_chord(ep_breakdown, ch, offset, 3.8, 70)
        # Gentle arpeggio
        for p_i, p in enumerate(ch):
            ep_breakdown.append({"pitch": p + 12, "start_time": offset + 1.0 + p_i * 0.5, "duration": 0.4, "velocity": 60})

    brass_breakdown = [] # Mute for chill contrast
    gt_breakdown = []    # Mute for chill contrast

    sections["breakdown"] = {
        "length": 16.0,
        "tracks": [d_breakdown, b_breakdown, ep_breakdown, brass_breakdown, gt_breakdown]
    }

    # ====================================================
    # 5. BUILD (4 bars = 16 beats)
    # ====================================================
    # Snare roll crescendo, 4-on-the-floor kick, rising bass & brass
    d_build = []
    for bar in range(4):
        b = bar * 4.0
        # Kicks on every beat
        for beat in range(4):
            d_build.append({"pitch": 36, "start_time": b + beat, "duration": 0.25, "velocity": 90 + bar*8})
        # Snare build crescendo
        if bar < 2:
            # 8th note snares
            for i in range(8):
                d_build.append({"pitch": 38, "start_time": b + i*0.5, "duration": 0.2, "velocity": 70 + bar*10 + i*2})
        else:
            # 16th note snares!
            for i in range(16):
                d_build.append({"pitch": 38, "start_time": b + i*0.25, "duration": 0.15, "velocity": 80 + (bar-2)*15 + i*2})
        # Crash at end
        if bar == 3:
            d_build.append({"pitch": 49, "start_time": b + 3.75, "duration": 0.5, "velocity": 120})

    b_build = []
    # 16th octave pumping on A (Dominant pedal)
    for bar in range(4):
        b = bar * 4.0
        root = 45 # A2
        for i in range(16):
            pitch = root if i%2==0 else root+12
            b_build.append({"pitch": pitch, "start_time": b + i*0.25, "duration": 0.2, "velocity": 80 + bar*10})

    ep_build = []
    # Stabbing A13 / A7sus4 chords getting faster
    a_chord = [57, 61, 64, 67, 73]
    for bar in range(4):
        b = bar * 4.0
        for beat in range(4):
            add_chord(ep_build, a_chord, b + beat, 0.4, 80 + bar*10)
            if bar >= 2:
                add_chord(ep_build, a_chord, b + beat + 0.5, 0.3, 85 + bar*10)

    brass_build = []
    # Rising brass fanfare
    rise_notes = [69, 71, 73, 74, 76, 78, 81, 83, 85, 86]
    for idx, p in enumerate(rise_notes):
        t = idx * 1.5
        if t < 15.5:
            brass_build.append({"pitch": p, "start_time": t, "duration": 0.4, "velocity": 90 + idx*3})
            brass_build.append({"pitch": p+4, "start_time": t, "duration": 0.4, "velocity": 90 + idx*3})

    gt_build = []
    for bar in range(4):
        b = bar * 4.0
        triad = [64, 67, 69, 73]
        for i in range(16):
            t = b + i*0.25
            add_chord(gt_build, triad, t, 0.15, 75 + bar*12)

    sections["build"] = {
        "length": 16.0,
        "tracks": [d_build, b_build, ep_build, brass_build, gt_build]
    }

    # ====================================================
    # 6. FINAL CHORUS (16 bars = 64 beats)
    # ====================================================
    # Climax version with high octave brass and maximum energy
    d_final = list(d_chorus)
    # Add extra crashes on bar 4, 8, 12
    for bar in [4, 12]:
        d_final.append({"pitch": 49, "start_time": bar * 4.0, "duration": 1.0, "velocity": 115})

    b_final = list(b_chorus)
    ep_final = list(ep_chorus)
    brass_final = list(brass_chorus)
    # Layer an octave higher for brass climax
    for note in brass_chorus:
        if note["pitch"] <= 78:
            brass_final.append({
                "pitch": note["pitch"] + 12,
                "start_time": note["start_time"],
                "duration": note["duration"],
                "velocity": min(127, note["velocity"] + 5)
            })
    gt_final = list(gt_chorus)

    sections["final_chorus"] = {
        "length": 64.0,
        "tracks": [d_final, b_final, ep_final, brass_final, gt_final]
    }

    # ====================================================
    # 7. OUTRO (8 bars = 32 beats) & END (Bar 105 = 416.0)
    # ====================================================
    # Fade groove, instruments dropping out
    d_outro = []
    # Bars 1-4 full, Bars 5-8 drums thin out to kick & hihat
    for bar in range(8):
        b = bar * 4.0
        if bar < 4:
            d_outro.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 110})
            d_outro.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 105})
            d_outro.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 110})
            d_outro.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 110})
        else:
            d_outro.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 85 - (bar-4)*10})
            d_outro.append({"pitch": 37, "start_time": b + 2.0, "duration": 0.2, "velocity": 70})
        for i in range(8):
            d_outro.append({"pitch": 42, "start_time": b + i*0.5, "duration": 0.15, "velocity": 75 - bar*5})

    b_outro = []
    for b_idx, root in enumerate([43, 45, 42, 47, 43, 45, 42, 47]):
        t = b_idx * 4.0
        b_outro.append({"pitch": root, "start_time": t + 0.0, "duration": 1.5, "velocity": 100 - b_idx*6})
        b_outro.append({"pitch": root, "start_time": t + 2.0, "duration": 1.5, "velocity": 90 - b_idx*6})

    ep_outro = []
    for b_idx, (ch, _) in enumerate(ep_chords * 2):
        t = b_idx * 4.0
        add_chord(ep_outro, ch, t + 0.0, 3.5, 85 - b_idx*5)

    brass_outro = [
        # Nostalgic fading melody
        {"pitch": 78, "start_time": 0.0, "duration": 1.2, "velocity": 105},
        {"pitch": 76, "start_time": 1.5, "duration": 0.8, "velocity": 100},
        {"pitch": 74, "start_time": 2.5, "duration": 2.0, "velocity": 105},
        {"pitch": 71, "start_time": 8.0, "duration": 1.5, "velocity": 95},
        {"pitch": 69, "start_time": 10.0, "duration": 2.5, "velocity": 90},
    ]

    gt_outro = []
    for bar in range(4): # Guitar stops at bar 4
        b = bar * 4.0
        triad = [62, 66, 69, 71] if bar==0 else ([64, 67, 69, 73] if bar==1 else ([61, 66, 69, 73] if bar==2 else [62, 66, 69, 74]))
        for i in range(16):
            if i in [0, 6, 10]:
                add_chord(gt_outro, triad, b + i*0.25, 0.15, 75 - bar*8)

    sections["outro"] = {
        "length": 32.0,
        "tracks": [d_outro, b_outro, ep_outro, brass_outro, gt_outro]
    }

    # ====================================================
    # 8. END HIT (Bar 105 = 416.0, 4 beats)
    # ====================================================
    d_end = [
        {"pitch": 49, "start_time": 0.0, "duration": 2.0, "velocity": 120}, # Crash
        {"pitch": 36, "start_time": 0.0, "duration": 1.0, "velocity": 120}  # Kick
    ]
    b_end = [{"pitch": 38, "start_time": 0.0, "duration": 4.0, "velocity": 120}] # Low D1 (38)
    ep_end = []
    # Final beautiful Dmaj9 chord [50, 54, 57, 61, 64, 69]
    add_chord(ep_end, [50, 54, 57, 61, 64, 69, 73], 0.0, 4.0, 110)
    brass_end = [
        {"pitch": 74, "start_time": 0.0, "duration": 4.0, "velocity": 115}, # D5
        {"pitch": 78, "start_time": 0.0, "duration": 4.0, "velocity": 115}, # F#5
        {"pitch": 81, "start_time": 0.0, "duration": 4.0, "velocity": 115}, # A5
    ]
    gt_end = []
    add_chord(gt_end, [62, 66, 69, 74], 0.0, 4.0, 110)

    sections["end"] = {
        "length": 4.0,
        "tracks": [d_end, b_end, ep_end, brass_end, gt_end]
    }

    return sections

def arrange_city_pop():
    print("🚀 Connecting to Ableton Live for Arrangement View Placement...")
    
    # 1. Generate section data
    sections = generate_section_data()

    # Timeline mapping based on Locators:
    timeline = [
        {"name": "Intro", "section": "intro", "start": 0.0, "slot": 1},
        {"name": "Verse 1", "section": "verse", "start": 32.0, "slot": 2},
        {"name": "Chorus 1", "section": "chorus", "start": 96.0, "slot": 3},
        {"name": "Verse 2", "section": "verse", "start": 160.0, "slot": 4},
        {"name": "Chorus 2", "section": "chorus", "start": 224.0, "slot": 5},
        {"name": "Breakdown", "section": "breakdown", "start": 288.0, "slot": 6},
        {"name": "Build", "section": "build", "start": 304.0, "slot": 7},
        {"name": "Final Chorus", "section": "final_chorus", "start": 320.0, "slot": 8},
        {"name": "Outro", "section": "outro", "start": 384.0, "slot": 9},
        {"name": "End", "section": "end", "start": 416.0, "slot": 10},
    ]

    # Process each section:
    # 1. Create clip in specific slot for each track
    # 2. Add notes
    # 3. Duplicate clip to arrangement at target timeline position
    for item in timeline:
        loc_name = item["name"]
        sec_key = item["section"]
        dest_time = item["start"]
        slot_idx = item["slot"]
        sec_data = sections[sec_key]
        clip_len = sec_data["length"]

        print(f"\n🎼 Processing [{loc_name}] at Beat {dest_time} (Length: {clip_len} beats / Slot {slot_idx})...")

        for tr_idx in range(5):
            track_notes = sec_data["tracks"][tr_idx]
            clip_name = f"{loc_name} - Trk {tr_idx+1}"

            # Create clip in slot_idx
            res = send_cmd({
                'type': 'create_clip',
                'params': {
                    'track_index': tr_idx,
                    'clip_index': slot_idx,
                    'length': clip_len
                }
            })
            send_cmd({
                'type': 'set_clip_name',
                'params': {
                    'track_index': tr_idx,
                    'clip_index': slot_idx,
                    'name': clip_name
                }
            })

            # Add notes
            if track_notes:
                batch_size = 200
                for b_i in range(0, len(track_notes), batch_size):
                    batch = track_notes[b_i:b_i+batch_size]
                    send_cmd({
                        'type': 'add_notes_to_clip',
                        'params': {
                            'track_index': tr_idx,
                            'clip_index': slot_idx,
                            'notes': batch
                        }
                    })
                    time.sleep(0.02)

            # Duplicate to arrangement view!
            dup_res = send_cmd({
                'type': 'duplicate_session_clip_to_arrangement',
                'params': {
                    'track_index': tr_idx,
                    'clip_index': slot_idx,
                    'destination_time': dest_time
                }
            })
            time.sleep(0.02)

    # Switch to arrangement view and position playhead at start
    print("\n🖥️ Switching Ableton Live to Arrangement View...")
    send_cmd({'type': 'switch_to_arrangement_view'})
    send_cmd({'type': 'set_current_song_time', 'params': {'time': 0.0}})
    
    # Start playback from beginning
    print("▶️ Starting playback from Beat 0 (Intro)...")
    send_cmd({'type': 'start_playback'})

    print("\n🎉 Complete Arrangement View Song Form successfully arranged and placed!")

if __name__ == '__main__':
    arrange_city_pop()
