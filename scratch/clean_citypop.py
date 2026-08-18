#!/usr/bin/env python3
"""
Crystal Clear 100% Pure Diatonic City Pop Generator (Key of C Major)
Harmonic Foundation (Zero Dissonance, Pure C Major Scale):
- Chorus: Fmaj7 (IV) -> G7 (V) -> Em7 (iii) -> Am7 (vi) -> Dm7 -> G7 -> Cmaj7 -> C7
- Verse: Dm7 (ii) -> G7 (V) -> Em7 (iii) -> Am7 (vi) -> Dm7 -> G7 -> Cmaj7 -> Cmaj7
- Bass: Rock solid Root + 5th + Octave bounces matching the chords 1:1
- EP: Pure 7th voicings (No clashing altered tensions)
- Lead: Sweet, catchy C Major pentatonic/diatonic melodic lines
- Organ: Crisp Triad Staccato Chops
- Drums: Kick, Snare, Hi-Hat ONLY with humanized groove
"""

import socket
import json
import time
import random

random.seed(100)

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

def humanize_note(note, time_jitter=0.010, vel_jitter=5, dur_jitter=0.02, swing=0.020):
    st = note["start_time"]
    beat_mod = st % 0.5
    if 0.20 <= beat_mod <= 0.30:
        st += swing
    st += random.uniform(-time_jitter, time_jitter)
    st = max(0.0, round(st, 4))
    vel = note.get("velocity", 90) + random.randint(-vel_jitter, vel_jitter)
    vel = max(35, min(125, vel))
    dur = note.get("duration", 0.5) + random.uniform(-dur_jitter, dur_jitter)
    dur = max(0.05, round(dur, 4))
    return {"pitch": note["pitch"], "start_time": st, "duration": dur, "velocity": vel}

def humanize_list(notes_list, time_jitter=0.010, vel_jitter=5, dur_jitter=0.02, swing=0.020):
    return [humanize_note(n, time_jitter, vel_jitter, dur_jitter, swing) for n in notes_list]

def add_pure_chord(notes_list, pitches, start_t, duration, base_vel=85):
    for i, p in enumerate(pitches):
        notes_list.append({
            "pitch": p,
            "start_time": start_t + (i * 0.006),
            "duration": duration,
            "velocity": base_vel + random.randint(-3, 3)
        })

def generate_clean_citypop():
    print("✨ Composing 100% Pure Diatonic City Pop (Key: C Major)...")

    # Set 114 BPM
    send_cmd({'type': 'set_tempo', 'params': {'tempo': 114.0}})

    track_names = [
        "1. Drums (Kick, Snare, Hat)",
        "2. Clean Funk Bass (C Major)",
        "3. EP Chords (Pure C Major)",
        "4. Lead Melody (Pure C Major)",
        "5. Organ Chank (Pure C Major)"
    ]
    for i, name in enumerate(track_names):
        send_cmd({'type': 'set_track_name', 'params': {'track_index': i, 'name': name}})

    # =========================================================================
    # PURE C MAJOR DIATONIC HARMONY
    # =========================================================================
    # Fmaj7: [F3(53), A3(57), C4(60), E4(64)]
    # G7: [G3(55), B3(59), D4(62), F4(65)]
    # Em7: [E3(52), G3(55), B3(59), D4(62)]
    # Am7: [A3(57), C4(60), E4(64), G4(67)]
    # Dm7: [D3(50), F3(53), A3(57), C4(60)]
    # Cmaj7: [C3(48), E3(52), G3(55), B3(59)]
    # C7: [C3(48), E3(52), G3(55), Bb3(58)]

    sections = {}

    # =========================================================================
    # 1. INTRO (8 bars = 32 beats)
    # =========================================================================
    # Drums Intro: Kick/Snare/Hat ONLY
    d_intro_raw = []
    for bar in range(4):
        b = bar * 4.0
        d_intro_raw.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 85})
        d_intro_raw.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.2, "velocity": 80})
        d_intro_raw.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.2, "velocity": 80})
        d_intro_raw.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.2, "velocity": 82})
        for i in range(8):
            d_intro_raw.append({"pitch": 42, "start_time": b + i * 0.5, "duration": 0.18, "velocity": 65 if i%2==0 else 45})

    for bar in range(4, 8):
        b = bar * 4.0
        d_intro_raw.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 108})
        d_intro_raw.append({"pitch": 36, "start_time": b + 1.0, "duration": 0.2, "velocity": 98})
        d_intro_raw.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 105})
        d_intro_raw.append({"pitch": 36, "start_time": b + 2.75, "duration": 0.2, "velocity": 90})
        d_intro_raw.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 112})
        d_intro_raw.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 115})
        d_intro_raw.append({"pitch": 38, "start_time": b + 1.75, "duration": 0.15, "velocity": 48})
        d_intro_raw.append({"pitch": 38, "start_time": b + 2.5, "duration": 0.15, "velocity": 42})
        for i in range(16):
            t = b + i * 0.25
            if i in [6, 14]:
                d_intro_raw.append({"pitch": 46, "start_time": t, "duration": 0.22, "velocity": 88})
            else:
                d_intro_raw.append({"pitch": 42, "start_time": t, "duration": 0.15, "velocity": 82 if i%4==0 else 58})
        if bar == 7:
            d_intro_raw.append({"pitch": 38, "start_time": b + 3.25, "duration": 0.15, "velocity": 88})
            d_intro_raw.append({"pitch": 38, "start_time": b + 3.5, "duration": 0.15, "velocity": 98})
            d_intro_raw.append({"pitch": 38, "start_time": b + 3.75, "duration": 0.15, "velocity": 110})

    d_intro = humanize_list(d_intro_raw)

    # Bass Intro (F -> G -> Em -> Am)
    b_intro_raw = [
        # Bars 1-4 Sustained roots
        {"pitch": 41, "start_time": 0.0, "duration": 3.8, "velocity": 80}, # F2
        {"pitch": 43, "start_time": 4.0, "duration": 3.8, "velocity": 80}, # G2
        {"pitch": 40, "start_time": 8.0, "duration": 3.8, "velocity": 80}, # E2
        {"pitch": 45, "start_time": 12.0, "duration": 3.8, "velocity": 80}, # A2
        # Bars 5-8 Funk groove
        {"pitch": 41, "start_time": 16.0, "duration": 0.5, "velocity": 105}, # F
        {"pitch": 53, "start_time": 16.75, "duration": 0.3, "velocity": 95}, # F octave
        {"pitch": 41, "start_time": 17.25, "duration": 0.4, "velocity": 100},
        {"pitch": 48, "start_time": 18.0, "duration": 0.4, "velocity": 95},  # C (5th)
        {"pitch": 41, "start_time": 19.0, "duration": 0.5, "velocity": 102},

        {"pitch": 43, "start_time": 20.0, "duration": 0.5, "velocity": 105}, # G
        {"pitch": 55, "start_time": 20.75, "duration": 0.3, "velocity": 95},
        {"pitch": 43, "start_time": 21.25, "duration": 0.4, "velocity": 100},
        {"pitch": 50, "start_time": 22.0, "duration": 0.4, "velocity": 95},  # D (5th)
        {"pitch": 43, "start_time": 23.0, "duration": 0.5, "velocity": 102},

        {"pitch": 40, "start_time": 24.0, "duration": 0.5, "velocity": 105}, # E
        {"pitch": 52, "start_time": 24.75, "duration": 0.3, "velocity": 95},
        {"pitch": 40, "start_time": 25.25, "duration": 0.4, "velocity": 100},
        {"pitch": 47, "start_time": 26.0, "duration": 0.4, "velocity": 95},  # B (5th)
        {"pitch": 40, "start_time": 27.0, "duration": 0.5, "velocity": 102},

        {"pitch": 45, "start_time": 28.0, "duration": 0.5, "velocity": 105}, # A
        {"pitch": 57, "start_time": 28.75, "duration": 0.3, "velocity": 95},
        {"pitch": 45, "start_time": 29.25, "duration": 0.4, "velocity": 100},
        {"pitch": 52, "start_time": 30.0, "duration": 0.4, "velocity": 95},  # E (5th)
        {"pitch": 45, "start_time": 31.0, "duration": 0.5, "velocity": 102},
    ]
    b_intro = humanize_list(b_intro_raw)

    # EP Intro
    ep_intro_raw = []
    # Bars 1-4
    add_pure_chord(ep_intro_raw, [53, 57, 60, 64], 0.0, 3.8, 75) # Fmaj7
    add_pure_chord(ep_intro_raw, [55, 59, 62, 65], 4.0, 3.8, 75) # G7
    add_pure_chord(ep_intro_raw, [52, 55, 59, 62], 8.0, 3.8, 75) # Em7
    add_pure_chord(ep_intro_raw, [57, 60, 64, 67], 12.0, 3.8, 75) # Am7
    # Bars 5-8 Rhythmic
    intro_chords = [
        ([53, 57, 60, 64], 16.0),
        ([55, 59, 62, 65], 20.0),
        ([52, 55, 59, 62], 24.0),
        ([57, 60, 64, 67], 28.0),
    ]
    for ch, t in intro_chords:
        add_pure_chord(ep_intro_raw, ch, t + 0.0, 0.6, 82)
        add_pure_chord(ep_intro_raw, ch, t + 0.75, 0.8, 88)
        add_pure_chord(ep_intro_raw, ch, t + 2.0, 0.6, 80)
        add_pure_chord(ep_intro_raw, ch, t + 2.75, 0.7, 85)
        add_pure_chord(ep_intro_raw, ch, t + 3.5, 0.45, 88)
    ep_intro = humanize_list(ep_intro_raw)

    # Lead Sax Intro (Pure C Major Melody: F5, E5, D5, C5, A4, G4)
    sax_intro_raw = [
        # Bar 5-8 (16.0 ~ 32.0)
        {"pitch": 65, "start_time": 16.0, "duration": 0.6, "velocity": 98}, # F4
        {"pitch": 69, "start_time": 16.75, "duration": 0.8, "velocity": 102}, # A4
        {"pitch": 72, "start_time": 17.75, "duration": 1.4, "velocity": 108}, # C5
        {"pitch": 76, "start_time": 19.5, "duration": 0.4, "velocity": 100},  # E5
        {"pitch": 74, "start_time": 20.0, "duration": 1.8, "velocity": 105},  # D5 (Over G7)

        {"pitch": 72, "start_time": 22.0, "duration": 0.5, "velocity": 95},  # C5
        {"pitch": 71, "start_time": 22.75, "duration": 0.5, "velocity": 92}, # B4
        {"pitch": 67, "start_time": 24.0, "duration": 2.2, "velocity": 110}, # G4 (Over Em7)

        {"pitch": 69, "start_time": 26.5, "duration": 0.5, "velocity": 95},  # A4
        {"pitch": 72, "start_time": 27.25, "duration": 0.8, "velocity": 102}, # C5
        {"pitch": 69, "start_time": 28.5, "duration": 2.5, "velocity": 105}, # A4 (Over Am7)
    ]
    sax_intro = humanize_list(sax_intro_raw)

    # Organ Intro (Staccato 쨉쨉이)
    organ_intro_raw = []
    for bar in range(4, 8):
        b = bar * 4.0
        triad = [60, 65, 69] if bar==4 else ([59, 62, 67] if bar==5 else ([59, 64, 67] if bar==6 else [60, 64, 69]))
        for chop_t, chop_vel in [(0.0, 95), (0.75, 100), (1.5, 90), (2.25, 98), (3.0, 92), (3.5, 105)]:
            add_pure_chord(organ_intro_raw, triad, b + chop_t, 0.12, chop_vel)
    organ_intro = humanize_list(organ_intro_raw)

    sections["intro"] = {
        "length": 32.0,
        "tracks": [d_intro, b_intro, ep_intro, sax_intro, organ_intro]
    }

    # =========================================================================
    # 2. VERSE (16 bars = 64 beats)
    # Diatonic Progression: Dm7 -> G7 -> Em7 -> Am7 (x2) -> Dm7 -> G7 -> Cmaj7 -> Cmaj7 (x2)
    # =========================================================================
    d_verse_raw = []
    for bar in range(16):
        b = bar * 4.0
        d_verse_raw.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.25, "velocity": 102})
        d_verse_raw.append({"pitch": 36, "start_time": b + 1.75, "duration": 0.2, "velocity": 82})
        d_verse_raw.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 95})
        d_verse_raw.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 105})
        d_verse_raw.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 108})
        d_verse_raw.append({"pitch": 38, "start_time": b + 2.5, "duration": 0.15, "velocity": 42})
        for i in range(16):
            t = b + i * 0.25
            d_verse_raw.append({"pitch": 42, "start_time": t, "duration": 0.15, "velocity": 78 if i%4==0 else 52})
        if bar in [7, 15]:
            d_verse_raw.append({"pitch": 38, "start_time": b + 3.5, "duration": 0.18, "velocity": 88})
            d_verse_raw.append({"pitch": 38, "start_time": b + 3.75, "duration": 0.18, "velocity": 98})
    d_verse = humanize_list(d_verse_raw)

    # Bass Verse
    b_verse_raw = []
    # 8-bar block x2: Dm -> G -> Em -> Am -> Dm -> G -> C -> C
    v_roots = [38, 43, 40, 45, 38, 43, 36, 36] # D, G, E, A, D, G, C, C
    for rep in range(2):
        r_start = rep * 32.0
        for b_i, r in enumerate(v_roots):
            t = r_start + b_i * 4.0
            b_verse_raw.extend([
                {"pitch": r, "start_time": t + 0.0, "duration": 0.45, "velocity": 102},
                {"pitch": r + 12, "start_time": t + 1.0, "duration": 0.35, "velocity": 90},
                {"pitch": r, "start_time": t + 1.75, "duration": 0.25, "velocity": 82},
                {"pitch": r + 7, "start_time": t + 2.25, "duration": 0.4, "velocity": 95}, # 5th
                {"pitch": r, "start_time": t + 3.0, "duration": 0.3, "velocity": 85},
                {"pitch": r + 12, "start_time": t + 3.5, "duration": 0.25, "velocity": 90},
            ])
    b_verse = humanize_list(b_verse_raw)

    # EP Verse
    ep_verse_raw = []
    v_chords = [
        ([50, 53, 57, 60], 0.0),  # Dm7
        ([55, 59, 62, 65], 4.0),  # G7
        ([52, 55, 59, 62], 8.0),  # Em7
        ([57, 60, 64, 67], 12.0), # Am7
        ([50, 53, 57, 60], 16.0), # Dm7
        ([55, 59, 62, 65], 20.0), # G7
        ([48, 52, 55, 59], 24.0), # Cmaj7
        ([48, 52, 55, 59], 28.0), # Cmaj7
    ]
    for rep in range(2):
        r_start = rep * 32.0
        for ch, offset in v_chords:
            t = r_start + offset
            add_pure_chord(ep_verse_raw, ch, t + 0.25, 0.6, 75)
            add_pure_chord(ep_verse_raw, ch, t + 1.5, 0.5, 72)
            add_pure_chord(ep_verse_raw, ch, t + 2.75, 0.6, 78)
            add_pure_chord(ep_verse_raw, ch, t + 3.5, 0.4, 80)
    ep_verse = humanize_list(ep_verse_raw)

    # Sax Verse (Call & response)
    sax_verse_raw = []
    for rep in range(2):
        t = rep * 32.0 + 12.0
        sax_verse_raw.extend([
            {"pitch": 67, "start_time": t + 2.0, "duration": 0.4, "velocity": 90}, # G4
            {"pitch": 69, "start_time": t + 2.5, "duration": 0.5, "velocity": 95}, # A4
            {"pitch": 72, "start_time": t + 3.25, "duration": 0.9, "velocity": 100},# C5
        ])
        t2 = rep * 32.0 + 28.0
        sax_verse_raw.extend([
            {"pitch": 71, "start_time": t2 + 0.0, "duration": 0.6, "velocity": 92}, # B4
            {"pitch": 69, "start_time": t2 + 1.0, "duration": 0.6, "velocity": 95}, # A4
            {"pitch": 72, "start_time": t2 + 2.0, "duration": 1.4, "velocity": 102},# C5
        ])
    sax_verse = humanize_list(sax_verse_raw)

    # Organ Verse (쨉쨉이)
    organ_verse_raw = []
    for bar in range(16):
        b = bar * 4.0
        triad = [57, 60, 65] if bar%8 in [0,4] else ([59, 62, 67] if bar%8 in [1,5] else ([59, 64, 67] if bar%8 in [2] else ([60, 64, 69] if bar%8 in [3] else [60, 64, 67])))
        for chop_t, chop_vel in [(0.25, 82), (1.0, 78), (1.75, 88), (2.5, 80), (3.25, 92)]:
            add_pure_chord(organ_verse_raw, triad, b + chop_t, 0.11, chop_vel)
    organ_verse = humanize_list(organ_verse_raw)

    sections["verse"] = {
        "length": 64.0,
        "tracks": [d_verse, b_verse, ep_verse, sax_verse, organ_verse]
    }

    # =========================================================================
    # 3. CHORUS (16 bars = 64 beats)
    # Royal Road Progression (Pure C Major): Fmaj7 -> G7 -> Em7 -> Am7 -> Dm7 -> G7 -> Cmaj7 -> C7 (x2)
    # =========================================================================
    d_chorus_raw = []
    for bar in range(16):
        b = bar * 4.0
        d_chorus_raw.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.3, "velocity": 112})
        d_chorus_raw.append({"pitch": 36, "start_time": b + 1.0, "duration": 0.25, "velocity": 100})
        d_chorus_raw.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.3, "velocity": 108})
        d_chorus_raw.append({"pitch": 36, "start_time": b + 2.75, "duration": 0.2, "velocity": 92})
        d_chorus_raw.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 115})
        d_chorus_raw.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 118})
        d_chorus_raw.append({"pitch": 38, "start_time": b + 1.75, "duration": 0.15, "velocity": 52})
        d_chorus_raw.append({"pitch": 38, "start_time": b + 2.5, "duration": 0.15, "velocity": 48})
        for i in range(16):
            t = b + i * 0.25
            if i in [6, 14]:
                d_chorus_raw.append({"pitch": 46, "start_time": t, "duration": 0.22, "velocity": 95})
            else:
                d_chorus_raw.append({"pitch": 42, "start_time": t, "duration": 0.16, "velocity": 92 if i%4==0 else 68})
        if bar in [7, 15]:
            d_chorus_raw.append({"pitch": 38, "start_time": b + 3.25, "duration": 0.15, "velocity": 88})
            d_chorus_raw.append({"pitch": 38, "start_time": b + 3.5, "duration": 0.15, "velocity": 102})
            d_chorus_raw.append({"pitch": 38, "start_time": b + 3.75, "duration": 0.15, "velocity": 115})
    d_chorus = humanize_list(d_chorus_raw)

    # Bass Chorus (F -> G -> Em -> Am -> Dm -> G -> C -> C)
    b_chorus_raw = []
    c_roots = [41, 43, 40, 45, 38, 43, 36, 36]
    for rep in range(2):
        r_start = rep * 32.0
        for b_i, r in enumerate(c_roots):
            t = r_start + b_i * 4.0
            b_chorus_raw.extend([
                {"pitch": r, "start_time": t + 0.0, "duration": 0.5, "velocity": 112},
                {"pitch": r + 12, "start_time": t + 0.75, "duration": 0.25, "velocity": 98},
                {"pitch": r, "start_time": t + 1.25, "duration": 0.4, "velocity": 102},
                {"pitch": r + 12, "start_time": t + 2.0, "duration": 0.25, "velocity": 90},
                {"pitch": r + 7, "start_time": t + 2.75, "duration": 0.25, "velocity": 92}, # 5th
                {"pitch": r, "start_time": t + 3.25, "duration": 0.45, "velocity": 108},
            ])
    b_chorus = humanize_list(b_chorus_raw)

    # EP Chorus
    ep_chorus_raw = []
    c_chords = [
        ([53, 57, 60, 64], 0.0),  # Fmaj7
        ([55, 59, 62, 65], 4.0),  # G7
        ([52, 55, 59, 62], 8.0),  # Em7
        ([57, 60, 64, 67], 12.0), # Am7
        ([50, 53, 57, 60], 16.0), # Dm7
        ([55, 59, 62, 65], 20.0), # G7
        ([48, 52, 55, 59], 24.0), # Cmaj7
        ([48, 52, 55, 58], 28.0), # C7
    ]
    for rep in range(2):
        r_start = rep * 32.0
        for ch, offset in c_chords:
            t = r_start + offset
            add_pure_chord(ep_chorus_raw, ch, t + 0.0, 0.5, 88)
            add_pure_chord(ep_chorus_raw, ch, t + 0.75, 0.7, 92)
            add_pure_chord(ep_chorus_raw, ch, t + 2.0, 0.5, 85)
            add_pure_chord(ep_chorus_raw, ch, t + 2.75, 0.6, 90)
            add_pure_chord(ep_chorus_raw, ch, t + 3.5, 0.45, 92)
    ep_chorus = humanize_list(ep_chorus_raw)

    # Sax Chorus Hook (Pure, euphoric C Major Melody)
    sax_chorus_raw = []
    for rep in range(2):
        r_start = rep * 32.0
        # Bar 1-4
        t = r_start
        sax_chorus_raw.extend([
            {"pitch": 69, "start_time": t + 0.0, "duration": 0.8, "velocity": 112}, # A4
            {"pitch": 72, "start_time": t + 1.0, "duration": 0.8, "velocity": 115}, # C5
            {"pitch": 76, "start_time": t + 2.0, "duration": 1.6, "velocity": 122}, # E5 (Peak!)
            {"pitch": 74, "start_time": t + 3.75, "duration": 0.5, "velocity": 105},# D5

            {"pitch": 72, "start_time": t + 4.5, "duration": 0.8, "velocity": 108}, # C5
            {"pitch": 71, "start_time": t + 5.5, "duration": 1.8, "velocity": 112}, # B4 (Over G7)

            {"pitch": 69, "start_time": t + 7.5, "duration": 0.4, "velocity": 98},  # A4
            {"pitch": 67, "start_time": t + 8.0, "duration": 1.8, "velocity": 112}, # G4 (Over Em7)
            {"pitch": 69, "start_time": t + 10.0, "duration": 0.8, "velocity": 102},# A4
            {"pitch": 72, "start_time": t + 11.0, "duration": 0.8, "velocity": 108},# C5

            {"pitch": 69, "start_time": t + 12.0, "duration": 2.5, "velocity": 115},# A4 (Over Am7)
        ])
        # Bar 5-8
        t2 = r_start + 16.0
        sax_chorus_raw.extend([
            {"pitch": 72, "start_time": t2 + 0.0, "duration": 0.9, "velocity": 115}, # C5
            {"pitch": 74, "start_time": t2 + 1.0, "duration": 0.8, "velocity": 110}, # D5
            {"pitch": 76, "start_time": t2 + 2.0, "duration": 1.6, "velocity": 118}, # E5
            {"pitch": 74, "start_time": t2 + 3.75, "duration": 0.5, "velocity": 105},# D5

            {"pitch": 72, "start_time": t2 + 4.5, "duration": 0.8, "velocity": 110}, # C5
            {"pitch": 71, "start_time": t2 + 5.5, "duration": 1.8, "velocity": 112}, # B4

            {"pitch": 69, "start_time": t2 + 8.0, "duration": 0.8, "velocity": 105}, # A4
            {"pitch": 71, "start_time": t2 + 9.0, "duration": 0.8, "velocity": 108}, # B4
            {"pitch": 72, "start_time": t2 + 10.0, "duration": 2.8, "velocity": 120},# C5 (Pure Resolution!)
        ])
    sax_chorus = humanize_list(sax_chorus_raw)

    # Organ Chorus (쨉쨉이)
    organ_chorus_raw = []
    for bar in range(16):
        b = bar * 4.0
        triad = [60, 65, 69] if bar%8==0 else ([59, 62, 67] if bar%8==1 else ([59, 64, 67] if bar%8==2 else ([60, 64, 69] if bar%8==3 else ([57, 60, 65] if bar%8==4 else ([59, 62, 67] if bar%8==5 else [60, 64, 67])))))
        for chop_t, chop_vel in [(0.0, 95), (0.75, 102), (1.5, 92), (2.25, 100), (3.0, 95), (3.5, 105)]:
            add_pure_chord(organ_chorus_raw, triad, b + chop_t, 0.12, chop_vel)
    organ_chorus = humanize_list(organ_chorus_raw)

    sections["chorus"] = {
        "length": 64.0,
        "tracks": [d_chorus, b_chorus, ep_chorus, sax_chorus, organ_chorus]
    }

    # =========================================================================
    # 4. BREAKDOWN (4 bars = 16 beats)
    # =========================================================================
    d_breakdown_raw = []
    for bar in range(4):
        b = bar * 4.0
        d_breakdown_raw.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.2, "velocity": 72})
        d_breakdown_raw.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.2, "velocity": 75})
        for i in range(8):
            d_breakdown_raw.append({"pitch": 42, "start_time": b + i*0.5, "duration": 0.18, "velocity": 58 if i%2==0 else 38})
    d_breakdown = humanize_list(d_breakdown_raw)

    b_breakdown_raw = [
        {"pitch": 41, "start_time": 0.0, "duration": 3.7, "velocity": 78}, # F
        {"pitch": 43, "start_time": 4.0, "duration": 3.7, "velocity": 78}, # G
        {"pitch": 40, "start_time": 8.0, "duration": 3.7, "velocity": 78}, # E
        {"pitch": 45, "start_time": 12.0, "duration": 3.7, "velocity": 78}, # A
    ]
    b_breakdown = humanize_list(b_breakdown_raw)

    ep_breakdown_raw = []
    for ch, offset in c_chords[:4]:
        add_pure_chord(ep_breakdown_raw, ch, offset, 3.8, 70)
    ep_breakdown = humanize_list(ep_breakdown_raw)

    sax_breakdown_raw = [
        {"pitch": 69, "start_time": 8.0, "duration": 3.5, "velocity": 85},
        {"pitch": 67, "start_time": 12.0, "duration": 3.5, "velocity": 82},
    ]
    sax_breakdown = humanize_list(sax_breakdown_raw)
    organ_breakdown = []

    sections["breakdown"] = {
        "length": 16.0,
        "tracks": [d_breakdown, b_breakdown, ep_breakdown, sax_breakdown, organ_breakdown]
    }

    # =========================================================================
    # 5. BUILD (4 bars = 16 beats)
    # =========================================================================
    d_build_raw = []
    for bar in range(4):
        b = bar * 4.0
        for beat in range(4):
            d_build_raw.append({"pitch": 36, "start_time": b + beat, "duration": 0.25, "velocity": 88 + bar*8})
        if bar < 2:
            for i in range(8):
                d_build_raw.append({"pitch": 38, "start_time": b + i*0.5, "duration": 0.2, "velocity": 68 + bar*10 + i*2})
        else:
            for i in range(16):
                d_build_raw.append({"pitch": 38, "start_time": b + i*0.25, "duration": 0.15, "velocity": 78 + (bar-2)*15 + i*2})
    d_build = humanize_list(d_build_raw)

    b_build_raw = []
    for bar in range(4):
        b = bar * 4.0
        root = 43 # G2 pedal
        for i in range(16):
            pitch = root if i%2==0 else root+12
            b_build_raw.append({"pitch": pitch, "start_time": b + i*0.25, "duration": 0.2, "velocity": 78 + bar*10})
    b_build = humanize_list(b_build_raw)

    ep_build_raw = []
    g_chord = [55, 59, 62, 65]
    for bar in range(4):
        b = bar * 4.0
        for beat in range(4):
            add_pure_chord(ep_build_raw, g_chord, b + beat, 0.4, 78 + bar*10)
            if bar >= 2:
                add_pure_chord(ep_build_raw, g_chord, b + beat + 0.5, 0.3, 82 + bar*10)
    ep_build = humanize_list(ep_build_raw)

    sax_build_raw = []
    g_rise = [55, 57, 59, 60, 62, 64, 65, 67, 69, 71]
    for idx, p in enumerate(g_rise):
        t = idx * 1.5
        if t < 15.5:
            sax_build_raw.append({"pitch": p, "start_time": t, "duration": 0.5, "velocity": 82 + idx*4})
    sax_build = humanize_list(sax_build_raw)

    organ_build_raw = []
    for bar in range(4):
        b = bar * 4.0
        triad = [59, 62, 67]
        for i in range(16):
            add_pure_chord(organ_build_raw, triad, b + i*0.25, 0.12, 72 + bar*12)
    organ_build = humanize_list(organ_build_raw)

    sections["build"] = {
        "length": 16.0,
        "tracks": [d_build, b_build, ep_build, sax_build, organ_build]
    }

    # =========================================================================
    # 6. FINAL CHORUS (16 bars = 64 beats)
    # =========================================================================
    d_final = list(d_chorus)
    b_final = list(b_chorus)
    ep_final = list(ep_chorus)
    sax_final = list(sax_chorus)
    for note in sax_chorus:
        if note["pitch"] <= 72:
            sax_final.append({
                "pitch": note["pitch"] + 12,
                "start_time": note["start_time"],
                "duration": note["duration"],
                "velocity": min(125, note["velocity"] + 5)
            })
    organ_final = list(organ_chorus)

    sections["final_chorus"] = {
        "length": 64.0,
        "tracks": [d_final, b_final, ep_final, sax_final, organ_final]
    }

    # =========================================================================
    # 7. OUTRO (8 bars = 32 beats) & END (Bar 105 = 416.0)
    # =========================================================================
    d_outro_raw = []
    for bar in range(8):
        b = bar * 4.0
        if bar < 4:
            d_outro_raw.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.3, "velocity": 102})
            d_outro_raw.append({"pitch": 36, "start_time": b + 2.0, "duration": 0.25, "velocity": 98})
            d_outro_raw.append({"pitch": 38, "start_time": b + 1.0, "duration": 0.25, "velocity": 105})
            d_outro_raw.append({"pitch": 38, "start_time": b + 3.0, "duration": 0.25, "velocity": 105})
        else:
            d_outro_raw.append({"pitch": 36, "start_time": b + 0.0, "duration": 0.3, "velocity": 82 - (bar-4)*12})
            d_outro_raw.append({"pitch": 38, "start_time": b + 2.0, "duration": 0.2, "velocity": 68})
        for i in range(8):
            d_outro_raw.append({"pitch": 42, "start_time": b + i*0.5, "duration": 0.15, "velocity": 72 - bar*5})
    d_outro = humanize_list(d_outro_raw)

    b_outro_raw = []
    for b_idx, root in enumerate([41, 43, 40, 45, 41, 43, 40, 45]):
        t = b_idx * 4.0
        b_outro_raw.append({"pitch": root, "start_time": t + 0.0, "duration": 1.6, "velocity": 98 - b_idx*6})
        b_outro_raw.append({"pitch": root, "start_time": t + 2.0, "duration": 1.6, "velocity": 88 - b_idx*6})
    b_outro = humanize_list(b_outro_raw)

    ep_outro_raw = []
    for b_idx, (ch, _) in enumerate(c_chords[:8]):
        t = b_idx * 4.0
        add_pure_chord(ep_outro_raw, ch, t + 0.0, 3.6, 82 - b_idx*5)
    ep_outro = humanize_list(ep_outro_raw)

    sax_outro_raw = [
        {"pitch": 76, "start_time": 0.0, "duration": 1.8, "velocity": 105},
        {"pitch": 74, "start_time": 2.0, "duration": 1.2, "velocity": 98},
        {"pitch": 72, "start_time": 3.5, "duration": 2.5, "velocity": 102},
        {"pitch": 69, "start_time": 8.0, "duration": 2.0, "velocity": 92},
        {"pitch": 67, "start_time": 10.5, "duration": 3.0, "velocity": 88},
    ]
    sax_outro = humanize_list(sax_outro_raw)

    organ_outro_raw = []
    for bar in range(4):
        b = bar * 4.0
        triad = [60, 65, 69]
        for chop_t, chop_vel in [(0.0, 85 - bar*8), (0.75, 90 - bar*8), (2.0, 80 - bar*8)]:
            add_pure_chord(organ_outro_raw, triad, b + chop_t, 0.12, chop_vel)
    organ_outro = humanize_list(organ_outro_raw)

    sections["outro"] = {
        "length": 32.0,
        "tracks": [d_outro, b_outro, ep_outro, sax_outro, organ_outro]
    }

    # =========================================================================
    # 8. END HIT (Bar 105 = 416.0, 4 beats)
    # =========================================================================
    d_end = [
        {"pitch": 36, "start_time": 0.0, "duration": 1.0, "velocity": 118},
        {"pitch": 38, "start_time": 0.0, "duration": 1.0, "velocity": 118}
    ]
    b_end = [{"pitch": 36, "start_time": 0.0, "duration": 4.0, "velocity": 118}] # Low C1 (36)
    ep_end = []
    add_pure_chord(ep_end, [36, 48, 52, 55, 59, 64], 0.0, 4.0, 108) # Pure Cmaj7
    sax_end = [
        {"pitch": 67, "start_time": 0.0, "duration": 4.0, "velocity": 112}, # G4
        {"pitch": 72, "start_time": 0.0, "duration": 4.0, "velocity": 112}, # C5
        {"pitch": 76, "start_time": 0.0, "duration": 4.0, "velocity": 112}, # E5
    ]
    organ_end = []
    add_pure_chord(organ_end, [60, 64, 67, 72], 0.0, 4.0, 108)

    sections["end"] = {
        "length": 4.0,
        "tracks": [d_end, b_end, ep_end, sax_end, organ_end]
    }

    # =========================================================================
    # TIMELINE PLACEMENT IN ARRANGEMENT VIEW
    # =========================================================================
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

    print("\n🎼 Writing pure diatonic clips to Arrangement View timeline...")
    for item in timeline:
        loc_name = item["name"]
        sec_key = item["section"]
        dest_time = item["start"]
        slot_idx = item["slot"]
        sec_data = sections[sec_key]
        clip_len = sec_data["length"]

        print(f"  -> [{loc_name}] at Beat {dest_time} (Len: {clip_len})...")

        for tr_idx in range(5):
            track_notes = sec_data["tracks"][tr_idx]
            clip_name = f"CityPop {loc_name} (T{tr_idx+1})"

            send_cmd({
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
                    time.sleep(0.015)

            send_cmd({
                'type': 'duplicate_session_clip_to_arrangement',
                'params': {
                    'track_index': tr_idx,
                    'clip_index': slot_idx,
                    'destination_time': dest_time
                }
            })
            time.sleep(0.015)

    print("\n🖥️ Switching to Arrangement View & Starting Playback from Beat 0...")
    send_cmd({'type': 'switch_to_arrangement_view'})
    send_cmd({'type': 'set_current_song_time', 'params': {'time': 0.0}})
    send_cmd({'type': 'start_playback'})

    print("✨ 100% Pure Diatonic C Major City Pop is now LIVE in Ableton!")

if __name__ == '__main__':
    generate_clean_citypop()
