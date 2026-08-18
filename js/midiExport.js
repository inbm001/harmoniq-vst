/**
 * Standard MIDI File (.mid) Generator for DAW / Ableton Live
 * Exports progression chords (Bass + Inverted Voicings) into a downloadable .mid file.
 */

export class MidiExporter {
  static noteNameToMidi(noteName) {
    const regex = /^([A-G][#b]?)(-?\d+)$/;
    const match = noteName.match(regex);
    if (!match) return 60; // Middle C

    const pitch = match[1];
    const octave = parseInt(match[2], 10);

    const semitones = {
      'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
      'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8,
      'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
    };

    const semi = semitones[pitch] !== undefined ? semitones[pitch] : 0;
    return (octave + 1) * 12 + semi;
  }

  static writeVarInt(value) {
    const buffer = [];
    let v = value & 0x7F;
    while ((value >>= 7)) {
      v <<= 8;
      v |= (value & 0x7F) | 0x80;
    }
    while (true) {
      buffer.push(v & 0xFF);
      if (v & 0x80) v >>= 8;
      else break;
    }
    return buffer;
  }

  static generateMidiBlob(chordDataList, bpm = 90, beatsPerChord = 2) {
    const ticksPerBeat = 480;
    const ticksPerChord = Math.round(ticksPerBeat * beatsPerChord);

    // Track Events
    let trackEvents = [];

    // Set Tempo Meta Event (Microseconds per beat = 60,000,000 / BPM)
    const mpqn = Math.round(60000000 / bpm);
    trackEvents.push(0x00, 0xFF, 0x51, 0x03, (mpqn >> 16) & 0xFF, (mpqn >> 8) & 0xFF, mpqn & 0xFF);

    chordDataList.forEach((chord) => {
      const midiNotes = [];
      if (chord.bassNote) {
        midiNotes.push(this.noteNameToMidi(chord.bassNote));
      }
      if (chord.voicing) {
        chord.voicing.forEach(note => midiNotes.push(this.noteNameToMidi(note)));
      }

      // Note On for all notes at delta-time 0
      midiNotes.forEach((midi, idx) => {
        trackEvents.push(...this.writeVarInt(idx === 0 ? 0 : 0));
        trackEvents.push(0x90, midi, 0x5A); // Note On channel 0, vel 90
      });

      // Note Off for all notes at delta-time ticksPerChord (first note) and 0 (rest)
      midiNotes.forEach((midi, idx) => {
        trackEvents.push(...this.writeVarInt(idx === 0 ? ticksPerChord : 0));
        trackEvents.push(0x80, midi, 0x00); // Note Off channel 0
      });
    });

    // End of Track Meta Event
    trackEvents.push(0x00, 0xFF, 0x2F, 0x00);

    // Track Chunk
    const trackLength = trackEvents.length;
    const trackChunk = [
      0x4D, 0x54, 0x72, 0x6B, // "MTrk"
      (trackLength >> 24) & 0xFF,
      (trackLength >> 16) & 0xFF,
      (trackLength >> 8) & 0xFF,
      trackLength & 0xFF,
      ...trackEvents
    ];

    // Header Chunk (Format 0, 1 track, 480 ticks/beat)
    const headerChunk = [
      0x4D, 0x54, 0x68, 0x64, // "MThd"
      0x00, 0x00, 0x00, 0x06, // Chunk length 6
      0x00, 0x00,             // Format 0 (Single Track)
      0x00, 0x01,             // 1 Track
      (ticksPerBeat >> 8) & 0xFF,
      ticksPerBeat & 0xFF
    ];

    const fullMidiData = new Uint8Array([...headerChunk, ...trackChunk]);
    return new Blob([fullMidiData], { type: 'audio/midi' });
  }

  static downloadMidi(chordDataList, bpm = 90, beatsPerChord = 2, filename = 'Harmoniq_Progression.mid') {
    const blob = this.generateMidiBlob(chordDataList, bpm, beatsPerChord);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
