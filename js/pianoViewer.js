/**
 * Piano Roll / Keyboard Visualizer Component
 */

export class PianoViewer {
  constructor(containerElement) {
    this.container = containerElement;
    this.startOctave = 3; // C3
    this.endOctave = 5;   // B5
    this.activeNotes = new Set();
    this.init();
  }

  init() {
    this.render();
  }

  render() {
    this.container.innerHTML = '';
    const keyboardWrapper = document.createElement('div');
    keyboardWrapper.className = 'piano-keyboard';

    const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const blackKeysMap = {
      'C': 'C#',
      'D': 'D#',
      'F': 'F#',
      'G': 'G#',
      'A': 'A#'
    };

    for (let oct = this.startOctave; oct <= this.endOctave; oct++) {
      whiteKeys.forEach(note => {
        const whiteKeyName = `${note}${oct}`;
        const keyEl = document.createElement('div');
        keyEl.className = 'piano-key white-key';
        keyEl.dataset.note = whiteKeyName;

        const label = document.createElement('span');
        label.className = 'key-label';
        label.textContent = note === 'C' ? `C${oct}` : note;
        keyEl.appendChild(label);

        // Check if there is a black key next to this white key
        if (blackKeysMap[note]) {
          const blackKeyName = `${blackKeysMap[note]}${oct}`;
          const blackKeyEl = document.createElement('div');
          blackKeyEl.className = 'piano-key black-key';
          blackKeyEl.dataset.note = blackKeyName;

          const blackLabel = document.createElement('span');
          blackLabel.className = 'key-label';
          blackLabel.textContent = blackKeysMap[note];
          blackKeyEl.appendChild(blackLabel);

          keyEl.appendChild(blackKeyEl);
        }

        keyboardWrapper.appendChild(keyEl);
      });
    }

    this.container.appendChild(keyboardWrapper);
  }

  highlightChord(chordData) {
    // Clear previously highlighted keys
    this.clearHighlights();

    if (!chordData) return;

    const notesToHighlight = [];
    if (chordData.bassNote) {
      notesToHighlight.push({ note: chordData.bassNote, isBass: true });
    }
    if (chordData.voicing) {
      chordData.voicing.forEach(note => {
        notesToHighlight.push({ note: this.normalizeNoteName(note), isBass: false });
      });
    }

    notesToHighlight.forEach(item => {
      // Find element with data-note
      const keyEl = this.container.querySelector(`[data-note="${item.note}"]`);
      if (keyEl) {
        keyEl.classList.add('active');
        if (item.isBass) {
          keyEl.classList.add('bass-active');
        }
      }
    });
  }

  normalizeNoteName(note) {
    // Normalizes enharmonics like Db4 -> C#4, Eb4 -> D#4, Gb4 -> F#4, Ab4 -> G#4, Bb4 -> A#4
    const enharmonics = {
      'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
    };
    const match = note.match(/^([A-G][#b]?)(-?\d+)$/);
    if (!match) return note;

    const pitch = match[1];
    const oct = match[2];
    const normalizedPitch = enharmonics[pitch] || pitch;
    return `${normalizedPitch}${oct}`;
  }

  clearHighlights() {
    const keys = this.container.querySelectorAll('.piano-key');
    keys.forEach(k => {
      k.classList.remove('active');
      k.classList.remove('bass-active');
    });
  }
}
