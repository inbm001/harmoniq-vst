import { CHORD_DATABASE } from './js/theoryEngine.js';

let errors = 0;
for (const [key, chord] of Object.entries(CHORD_DATABASE)) {
  for (const sug of chord.nextSuggestions) {
    const chordId = typeof sug === 'string' ? sug : sug.id;
    if (!CHORD_DATABASE[chordId]) {
      console.error(`Error: Chord ${key} references missing chord ${chordId}`);
      errors++;
    }
  }
}

if (errors === 0) {
  console.log('Validation passed: All next chord suggestion references are valid in CHORD_DATABASE!');
} else {
  console.error(`Total missing chord references: ${errors}`);
  process.exit(1);
}
