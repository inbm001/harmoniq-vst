#!/usr/bin/env python3
"""
City Pop Generator for Ableton Live via AbletonMCP
Creates a full 80s Japanese City Pop track structure:
- 120 BPM Classic City Pop Groove
- Drum Track: 16-beat Funk/Disco groove with Roland 505/707/909 feel (Kicks, ghost snares, open/closed hi-hats, percs)
- Bass Track: Funk/Slap Bassline with 16th syncopation, octave pops, walking fills
- EP / Chords Track: Lush FM/Rhodes chords (Royal Road IVmaj9 - V7 - iii7 - vi7 with 9ths & 13ths)
- Synth Brass / Lead Track: Nostalgic, energetic 80s Tokyo brass riffs and vocal-like melody
- Guitar / Rhythm Track: 16th funk mute cutting & chord accents
"""

import socket
import json
import time

def send_cmd(cmd, port=9877):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(5.0)
    s.connect(('127.0.0.1', port))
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

def build_city_pop():
    print("🚀 Connecting to Ableton Live via AbletonMCP...")
    overview = send_cmd({'type': 'get_tracks_overview'})
    print("Initial tracks:", overview)

    # 1. Set Tempo
    print("🎵 Setting Tempo to 120 BPM...")
    send_cmd({'type': 'set_tempo', 'params': {'tempo': 120.0}})

    # 2. Check existing tracks or create necessary tracks
    # We want 5 tracks:
    # 0: Drums
    # 1: Bass
    # 2: EP (Chords)
    # 3: Synth Brass / Lead
    # 4: Guitar / Mute Rhythm
    tracks = overview.get('result', {}).get('tracks', [])
    track_count = len([t for t in tracks if t.get('kind') == 'track'])
    
    needed_tracks = 5
    while track_count < needed_tracks:
        print(f"Creating MIDI track {track_count}...")
        send_cmd({'type': 'create_midi_track', 'params': {'index': -1}})
        track_count += 1
        time.sleep(0.1)

    # Rename tracks
    track_names = [
        "1. Drums (City Pop Beat)",
        "2. Funk Bass (Slap/Groove)",
        "3. Rhodes / EP (Chords)",
        "4. Synth Brass (Melody)",
        "5. Rhythm Guitar (Funk Cutting)"
    ]
    for i, name in enumerate(track_names):
        send_cmd({'type': 'set_track_name', 'params': {'track_index': i, 'name': name}})

    # ==========================================
    # MIDI DATA GENERATION
    # Key: D Major / B minor (IV-V-iii-vi: Gmaj9 - A7(13) - F#m7 - Bm7)
    # Loop Length: 16 bars (64 beats)
    # Clip 0 = Main Chorus / Groove (16 bars)
    # Clip 1 = Verse / Intro (8 bars)
    # ==========================================

    # --- DRUM NOTES (General MIDI Standard & TR Drum Rack) ---
    # 36: Kick, 38: Snare, 37: Side Stick, 42: Closed HH, 46: Open HH, 49: Crash, 44: Pedal HH, 51: Ride
    drum_notes_main = []
    # 16 bars = 64 beats
    for bar in range(16):
        bar_start = bar * 4.0
        
        # Crash on Bar 0 and Bar 8
        if bar in [0, 8]:
            drum_notes_main.append({"pitch": 49, "start_time": bar_start, "duration": 1.0, "velocity": 110})
        
        # Kick: Solid 4-on-the-floor with funk push on 2.5 or 3.5
        drum_notes_main.append({"pitch": 36, "start_time": bar_start + 0.0, "duration": 0.25, "velocity": 115})
        drum_notes_main.append({"pitch": 36, "start_time": bar_start + 1.0, "duration": 0.25, "velocity": 105})
        drum_notes_main.append({"pitch": 36, "start_time": bar_start + 2.0, "duration": 0.25, "velocity": 112})
        drum_notes_main.append({"pitch": 36, "start_time": bar_start + 3.0, "duration": 0.25, "velocity": 105})
        # Funk syncopated kicks
        if bar % 2 == 0:
            drum_notes_main.append({"pitch": 36, "start_time": bar_start + 2.75, "duration": 0.2, "velocity": 95})
        else:
            drum_notes_main.append({"pitch": 36, "start_time": bar_start + 1.75, "duration": 0.2, "velocity": 95})
            drum_notes_main.append({"pitch": 36, "start_time": bar_start + 3.5, "duration": 0.2, "velocity": 100})

        # Snare: Strong on 2 and 4, ghost notes on 16ths
        drum_notes_main.append({"pitch": 38, "start_time": bar_start + 1.0, "duration": 0.25, "velocity": 118})
        drum_notes_main.append({"pitch": 38, "start_time": bar_start + 3.0, "duration": 0.25, "velocity": 120})
        # Ghost snares
        drum_notes_main.append({"pitch": 38, "start_time": bar_start + 1.75, "duration": 0.15, "velocity": 60})
        drum_notes_main.append({"pitch": 38, "start_time": bar_start + 2.5, "duration": 0.15, "velocity": 55})
        if bar in [3, 7, 11, 15]: # Fills at the end of 4-bar phrases
            drum_notes_main.append({"pitch": 38, "start_time": bar_start + 3.25, "duration": 0.15, "velocity": 85})
            drum_notes_main.append({"pitch": 38, "start_time": bar_start + 3.5, "duration": 0.15, "velocity": 95})
            drum_notes_main.append({"pitch": 38, "start_time": bar_start + 3.75, "duration": 0.15, "velocity": 110})

        # Hi-Hats: 16th note pattern with lively velocity modulation & open HH accents
        for i in range(16):
            t = bar_start + i * 0.25
            # Open HH on off-beats (e.g. upbeat of 2 and 4)
            if i in [6, 14]:
                drum_notes_main.append({"pitch": 46, "start_time": t, "duration": 0.22, "velocity": 95})
            else:
                # 16th velocity groove: accented downbeats
                vel = 100 if i % 4 == 0 else (80 if i % 2 == 0 else 65)
                drum_notes_main.append({"pitch": 42, "start_time": t, "duration": 0.18, "velocity": vel})

    # --- BASS NOTES (Funky Slap & Finger style in D / Bm) ---
    # Notes: D2=38, E2=40, F#2=42, G2=43, A2=45, B2=47, C#3=49, D3=50, etc.
    bass_notes_main = []
    # 16 bars progression:
    # 4-bar block repeated x4 with variations
    # Bar 0-1: G (IV) -> Gmaj9 root G2 (43) + octaves G3 (55)
    # Bar 2: A (V) -> A2 (45) + A3 (57)
    # Bar 3: F#m7 -> F#2 (42) / Bm7 -> B2 (47)
    for block in range(4):
        b_start = block * 16.0 # 4 bars = 16 beats
        
        # --- Bar 1 (Gmaj9) ---
        t = b_start
        bass_notes_main.extend([
            {"pitch": 43, "start_time": t + 0.0, "duration": 0.4, "velocity": 115}, # Low G
            {"pitch": 55, "start_time": t + 0.75, "duration": 0.2, "velocity": 105}, # Octave G pop
            {"pitch": 43, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
            {"pitch": 55, "start_time": t + 2.0, "duration": 0.2, "velocity": 90},
            {"pitch": 54, "start_time": t + 2.75, "duration": 0.2, "velocity": 95}, # F# passing
            {"pitch": 43, "start_time": t + 3.25, "duration": 0.4, "velocity": 110},
            {"pitch": 45, "start_time": t + 3.75, "duration": 0.2, "velocity": 105}, # Lead into A
        ])

        # --- Bar 2 (A7 / A13) ---
        t = b_start + 4.0
        bass_notes_main.extend([
            {"pitch": 45, "start_time": t + 0.0, "duration": 0.4, "velocity": 115}, # Low A
            {"pitch": 57, "start_time": t + 0.75, "duration": 0.2, "velocity": 105}, # Octave A pop
            {"pitch": 45, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
            {"pitch": 57, "start_time": t + 2.0, "duration": 0.2, "velocity": 90},
            {"pitch": 55, "start_time": t + 2.75, "duration": 0.2, "velocity": 95}, # G passing
            {"pitch": 45, "start_time": t + 3.25, "duration": 0.4, "velocity": 110},
            {"pitch": 44, "start_time": t + 3.75, "duration": 0.2, "velocity": 100}, # G# chromatic approach to F#
        ])

        # --- Bar 3 (F#m7) ---
        t = b_start + 8.0
        bass_notes_main.extend([
            {"pitch": 42, "start_time": t + 0.0, "duration": 0.4, "velocity": 115}, # Low F#
            {"pitch": 54, "start_time": t + 0.75, "duration": 0.2, "velocity": 105}, # Octave F# pop
            {"pitch": 42, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
            {"pitch": 54, "start_time": t + 2.0, "duration": 0.2, "velocity": 90},
            {"pitch": 52, "start_time": t + 2.75, "duration": 0.2, "velocity": 95}, # E passing
            {"pitch": 42, "start_time": t + 3.25, "duration": 0.4, "velocity": 105},
            {"pitch": 46, "start_time": t + 3.75, "duration": 0.2, "velocity": 100}, # A# chromatic into B
        ])

        # --- Bar 4 (Bm7 / Turnaround) ---
        t = b_start + 12.0
        if block % 2 == 0:
            # Bm7 groove
            bass_notes_main.extend([
                {"pitch": 47, "start_time": t + 0.0, "duration": 0.4, "velocity": 115}, # Low B
                {"pitch": 59, "start_time": t + 0.75, "duration": 0.2, "velocity": 105}, # Octave B pop
                {"pitch": 47, "start_time": t + 1.25, "duration": 0.35, "velocity": 100},
                {"pitch": 57, "start_time": t + 2.0, "duration": 0.25, "velocity": 95}, # A
                {"pitch": 55, "start_time": t + 2.5, "duration": 0.25, "velocity": 95}, # G
                {"pitch": 54, "start_time": t + 3.0, "duration": 0.25, "velocity": 100}, # F#
                {"pitch": 52, "start_time": t + 3.5, "duration": 0.3, "velocity": 105}, # E
            ])
        else:
            # Em7 -> A7 turnaround
            bass_notes_main.extend([
                {"pitch": 40, "start_time": t + 0.0, "duration": 0.5, "velocity": 115}, # Low E
                {"pitch": 52, "start_time": t + 0.75, "duration": 0.2, "velocity": 100},
                {"pitch": 40, "start_time": t + 1.25, "duration": 0.3, "velocity": 100},
                {"pitch": 45, "start_time": t + 2.0, "duration": 0.5, "velocity": 115}, # Low A
                {"pitch": 57, "start_time": t + 2.75, "duration": 0.2, "velocity": 105},
                {"pitch": 45, "start_time": t + 3.25, "duration": 0.3, "velocity": 100},
                {"pitch": 42, "start_time": t + 3.75, "duration": 0.2, "velocity": 95},
            ])

    # --- EP / CHORDS NOTES (Lush City Pop Voicings) ---
    # Gmaj9: [G3(55), B3(59), D4(62), F#4(66), A4(69)]
    # A13 / A7sus4: [A3(57), G4(67), B4(71), C#4(61), E4(64), F#4(66)]
    # F#m7(11): [F#3(54), A3(57), C#4(61), E4(64), B4(71)]
    # Bm9: [B3(59), D4(62), F#4(66), A4(69), C#5(73)]
    # Em9: [E3(52), G3(55), B3(59), D4(62), F#4(66)]
    ep_notes_main = []

    def add_chord(notes_list, chord_pitches, start_t, duration, vel=85):
        for p in chord_pitches:
            notes_list.append({
                "pitch": p,
                "start_time": start_t,
                "duration": duration,
                "velocity": vel
            })

    for block in range(4):
        b_start = block * 16.0
        
        # Rhythmic pattern: syncopated comping
        # Hit on 0.0, 0.75, 2.0, 2.75, 3.5
        chords = [
            # Bar 1: Gmaj9
            ([55, 59, 62, 66, 69], 0.0),
            # Bar 2: A13 / A9
            ([57, 61, 64, 67, 69, 73], 4.0),
            # Bar 3: F#m7(11)
            ([54, 57, 61, 64, 66, 71], 8.0),
            # Bar 4: Bm9 or Em9->A13
            ([59, 62, 66, 69, 73] if block % 2 == 0 else [52, 55, 59, 62, 66], 12.0)
        ]

        for chord_pitches, bar_offset in chords:
            t = b_start + bar_offset
            # City pop comping rhythm:
            add_chord(ep_notes_main, chord_pitches, t + 0.0, 0.45, 88)
            add_chord(ep_notes_main, chord_pitches, t + 0.75, 0.6, 92)
            add_chord(ep_notes_main, chord_pitches, t + 2.0, 0.45, 85)
            add_chord(ep_notes_main, chord_pitches, t + 2.75, 0.5, 90)
            add_chord(ep_notes_main, chord_pitches, t + 3.5, 0.4, 94)

    # --- SYNTH BRASS / LEAD MELODY ---
    # Catchy, sparkling Tokyo City Pop brass motif in D major
    # Notes: F#5=78, E5=76, D5=74, C#5=73, B4=71, A4=69, F#4=66, E4=64
    lead_notes_main = []
    for block in range(4):
        b_start = block * 16.0
        
        # Phrase 1 (Over Gmaj9 -> A13)
        t = b_start
        # Brass stab & melody
        lead_notes_main.extend([
            # Stabs
            {"pitch": 74, "start_time": t + 0.0, "duration": 0.25, "velocity": 105}, # D5
            {"pitch": 78, "start_time": t + 0.0, "duration": 0.25, "velocity": 105}, # F#5
            {"pitch": 74, "start_time": t + 0.75, "duration": 0.4, "velocity": 110},
            {"pitch": 78, "start_time": t + 0.75, "duration": 0.4, "velocity": 110},
            
            # Melodic run
            {"pitch": 81, "start_time": t + 1.75, "duration": 0.35, "velocity": 108}, # A5
            {"pitch": 78, "start_time": t + 2.25, "duration": 0.35, "velocity": 105}, # F#5
            {"pitch": 76, "start_time": t + 2.75, "duration": 0.35, "velocity": 100}, # E5
            {"pitch": 74, "start_time": t + 3.25, "duration": 0.6, "velocity": 112},  # D5
        ])

        # Phrase 2 (Over A13)
        t = b_start + 4.0
        lead_notes_main.extend([
            {"pitch": 76, "start_time": t + 0.0, "duration": 0.3, "velocity": 100},  # E5
            {"pitch": 78, "start_time": t + 0.5, "duration": 0.3, "velocity": 105},  # F#5
            {"pitch": 81, "start_time": t + 1.0, "duration": 0.8, "velocity": 115},  # A5 (Hold)
            {"pitch": 83, "start_time": t + 2.25, "duration": 0.3, "velocity": 110}, # B5
            {"pitch": 81, "start_time": t + 2.75, "duration": 0.4, "velocity": 105}, # A5
            {"pitch": 78, "start_time": t + 3.25, "duration": 0.6, "velocity": 108}, # F#5
        ])

        # Phrase 3 (Over F#m7 -> Bm7)
        t = b_start + 8.0
        lead_notes_main.extend([
            {"pitch": 73, "start_time": t + 0.0, "duration": 0.4, "velocity": 105}, # C#5
            {"pitch": 76, "start_time": t + 0.75, "duration": 0.5, "velocity": 110}, # E5
            {"pitch": 74, "start_time": t + 1.75, "duration": 0.4, "velocity": 105}, # D5
            {"pitch": 71, "start_time": t + 2.5, "duration": 0.9, "velocity": 112},  # B4 (Hold)
        ])

        # Phrase 4 (Tail / Response)
        t = b_start + 12.0
        if block % 2 == 0:
            lead_notes_main.extend([
                {"pitch": 69, "start_time": t + 0.5, "duration": 0.25, "velocity": 95}, # A4
                {"pitch": 71, "start_time": t + 1.0, "duration": 0.25, "velocity": 100}, # B4
                {"pitch": 74, "start_time": t + 1.5, "duration": 0.25, "velocity": 105}, # D5
                {"pitch": 76, "start_time": t + 2.0, "duration": 0.25, "velocity": 108}, # E5
                {"pitch": 78, "start_time": t + 2.5, "duration": 0.9, "velocity": 115}, # F#5
            ])
        else:
            # Climax horn fall
            lead_notes_main.extend([
                {"pitch": 81, "start_time": t + 0.0, "duration": 0.35, "velocity": 112}, # A5
                {"pitch": 83, "start_time": t + 0.5, "duration": 0.35, "velocity": 115}, # B5
                {"pitch": 86, "start_time": t + 1.0, "duration": 0.8, "velocity": 120},  # D6 !!
                {"pitch": 83, "start_time": t + 2.0, "duration": 0.3, "velocity": 105},  # B5
                {"pitch": 81, "start_time": t + 2.5, "duration": 0.3, "velocity": 100},  # A5
                {"pitch": 78, "start_time": t + 3.0, "duration": 0.8, "velocity": 110},  # F#5
            ])

    # --- GUITAR / FUNK CUTTING ---
    # 16th note tight strumming on upper triads (F#4=66, A4=69, D5=74, E5=76)
    guitar_notes_main = []
    for bar in range(16):
        bar_start = bar * 4.0
        # Determine triad for current bar
        if bar % 4 == 0: # Gmaj
            triad = [62, 66, 69, 71] # D4, F#4, A4, B4
        elif bar % 4 == 1: # A
            triad = [64, 67, 69, 73] # E4, G4, A4, C#5
        elif bar % 4 == 2: # F#m
            triad = [61, 66, 69, 73] # C#4, F#4, A4, C#5
        else: # Bm
            triad = [62, 66, 69, 74] # D4, F#4, A4, D5

        # 16th funk pattern: Accent on 1, & of 2, 4
        # Mute strokes on others
        for i in range(16):
            t = bar_start + i * 0.25
            if i in [0, 3, 6, 8, 11, 14]:
                # Accent chord
                add_chord(guitar_notes_main, triad, t, 0.18, 95)
            elif i in [2, 7, 10, 15]:
                # Ghost / semi-mute note
                guitar_notes_main.append({"pitch": triad[0], "start_time": t, "duration": 0.08, "velocity": 60})

    # ==========================================
    # CREATE CLIPS & POPULATE IN ABLETON
    # ==========================================
    clip_configs = [
        {"track": 0, "name": "CityPop 505 Drums (Main 16-Bar)", "length": 64.0, "notes": drum_notes_main},
        {"track": 1, "name": "CityPop Slap Bass (Main 16-Bar)", "length": 64.0, "notes": bass_notes_main},
        {"track": 2, "name": "CityPop Lush EP Chords (Main 16-Bar)", "length": 64.0, "notes": ep_notes_main},
        {"track": 3, "name": "CityPop Synth Brass Lead (Main 16-Bar)", "length": 64.0, "notes": lead_notes_main},
        {"track": 4, "name": "CityPop Funk Guitar Cutting (Main 16-Bar)", "length": 64.0, "notes": guitar_notes_main},
    ]

    for cfg in clip_configs:
        tr = cfg["track"]
        name = cfg["name"]
        length = cfg["length"]
        notes = cfg["notes"]
        
        print(f"Creating Clip on Track {tr} ({name})...")
        send_cmd({'type': 'create_clip', 'params': {'track_index': tr, 'clip_index': 0, 'length': length}})
        send_cmd({'type': 'set_clip_name', 'params': {'track_index': tr, 'clip_index': 0, 'name': name}})
        
        print(f"Adding {len(notes)} notes to Track {tr} Clip 0...")
        # Add notes in batches of 200 if large
        batch_size = 200
        for b_idx in range(0, len(notes), batch_size):
            batch = notes[b_idx:b_idx+batch_size]
            send_cmd({
                'type': 'add_notes_to_clip',
                'params': {
                    'track_index': tr,
                    'clip_index': 0,
                    'notes': batch
                }
            })
            time.sleep(0.05)

    print("🎉 All 5 City Pop Tracks & Clips generated successfully!")

    # Start playback of all clips
    print("▶️ Firing clips and starting playback...")
    for tr in range(5):
        send_cmd({'type': 'fire_clip', 'params': {'track_index': tr, 'clip_index': 0}})
    send_cmd({'type': 'start_playback'})

    print("✨ City Pop track is now actively playing in Ableton Live!")

if __name__ == '__main__':
    build_city_pop()
