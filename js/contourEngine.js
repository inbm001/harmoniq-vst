/**
 * Realistic & Musical Voicing Contour Mapper (Inversion Tuning)
 * Dynamically rotates chord tones and aligns octaves to create clean, expressive melodic voice leading.
 */

export function getVoicingByContour(chordData, contourLevel = 50) {
  if (!chordData) return ['C4', 'E4', 'G4', 'C5'];

  const baseVoicing = chordData.voicing || ['C4', 'E4', 'G4', 'B4'];
  const rawPitches = baseVoicing.map(v => v.replace(/\d+/, ''));
  const count = rawPitches.length;

  // Inversion Stage Calculation
  // 0~25: Root Position (기본형)
  // 26~50: 1st Inversion (1전위)
  // 51~75: 2nd Inversion (2전위)
  // 76~100: 3rd Inversion / Upper Tension (3전위/텐션)
  let inv = 0;
  if (contourLevel < 26) {
    inv = 0;
  } else if (contourLevel < 52) {
    inv = 1;
  } else if (contourLevel < 78) {
    inv = 2;
  } else {
    inv = Math.min(count - 1, 3);
  }

  // Note pitch to semitone map
  const noteBaseMidi = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
    'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8,
    'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
  };

  // Base register starting from Octave 3/4
  const rotated = [];
  for (let i = 0; i < count; i++) {
    const origIdx = (i + inv) % count;
    const pitch = rawPitches[origIdx];
    let baseOct = (origIdx < inv) ? 4 : 3;
    if (i === 0 && baseOct === 3 && (pitch === 'C' || pitch === 'D' || pitch === 'E')) {
      baseOct = 4;
    }
    rotated.push({ pitch, oct: baseOct });
  }

  // Ensure strictly ascending pitches from bottom to top within [G3 ~ F5]
  const result = [];
  let lastMidi = 53; // Start from F3

  for (let i = 0; i < rotated.length; i++) {
    let { pitch, oct } = rotated[i];
    let midi = (oct + 1) * 12 + noteBaseMidi[pitch];

    while (midi <= lastMidi) {
      oct += 1;
      midi = (oct + 1) * 12 + noteBaseMidi[pitch];
    }

    lastMidi = midi;
    result.push(`${pitch}${oct}`);
  }

  return result;
}

