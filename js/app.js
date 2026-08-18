import { CHORD_DATABASE, getInsertCandidates, getStartCandidates, PRESETS } from './theoryEngine.js';
import { audioEngine } from './audioEngine.js';
import { PianoViewer } from './pianoViewer.js';
import { CurveEditor } from './curveEditor.js';
import { stateStore } from './stateStore.js';
import { ViewWheel } from './viewWheel.js';
import { ViewGraph } from './viewGraph.js';
import { ViewTracker } from './viewTracker.js';
import { MidiExporter } from './midiExport.js';

class ChordApp {
  constructor() {
    this.pianoViewer = null;
    this.curveEditor = null;
    this.viewWheel = null;
    this.viewGraph = null;
    this.viewTracker = null;

    // DOM Elements
    this.timelineTrack = document.getElementById('timeline-track');
    this.candidatesGrid = document.getElementById('candidates-grid');
    this.insertModeLabel = document.getElementById('target-insertion-mode-label');
    this.inversionController = document.getElementById('inversion-controller');

    this.playBtn = document.getElementById('btn-play');
    this.stopBtn = document.getElementById('btn-stop');
    this.resetBtn = document.getElementById('btn-reset');
    this.undoBtn = document.getElementById('btn-undo');
    this.copyBtn = document.getElementById('btn-copy');
    this.exportMidiBtn = document.getElementById('btn-export-midi');

    this.bpmInput = document.getElementById('bpm-input');
    this.bpmValDisplay = document.getElementById('bpm-value');
    this.soundSelect = document.getElementById('sound-select');
    this.beatsSelect = document.getElementById('beats-select');
    this.previewModeSelect = document.getElementById('preview-mode-select');
    this.presetsSelect = document.getElementById('presets-select');

    this.viewTabs = document.querySelectorAll('.btn-view-tab');
    this.viewPanes = {
      v1: document.getElementById('view-v1-container'),
      v2: document.getElementById('view-v2-container'),
      v3: document.getElementById('view-v3-container'),
      v4: document.getElementById('view-v4-container')
    };

    this.init();
  }

  init() {
    // 1. Piano Roll
    const pianoEl = document.getElementById('piano-container');
    this.pianoViewer = new PianoViewer(pianoEl);

    // 2. Contour Curve
    const curveEl = document.getElementById('curve-container');
    this.curveEditor = new CurveEditor(curveEl, (stepIdx, level, playSound) => {
      stateStore.setContourLevel(stepIdx, level, playSound);
    });

    // 3. Initialize V2, V3, V4 Views
    this.viewWheel = new ViewWheel(this.viewPanes.v2, this.pianoViewer);
    this.viewGraph = new ViewGraph(this.viewPanes.v3, this.pianoViewer);
    this.viewTracker = new ViewTracker(this.viewPanes.v4);

    this.bindEvents();
    this.initPresets();

    // Subscribe to State Store
    stateStore.subscribe((event, data) => {
      this.handleStateUpdate(event, data);
    });

    // Initial Render
    this.updateUI();
    this.switchView(stateStore.currentView || 'v4');
    stateStore.previewActiveChord();
  }

  handleStateUpdate(event, data) {
    this.renderTimeline();
    this.renderSuggestions();

    if (this.curveEditor) {
      this.curveEditor.syncWithProgression(stateStore.progression.length);
      stateStore.contourPoints.forEach((lvl, idx) => {
        this.curveEditor.points[idx] = lvl;
      });
      this.curveEditor.renderCurve();
    }

    const activeChord = stateStore.getResolvedChordData(stateStore.activeStepIndex);
    if (activeChord) {
      this.pianoViewer.highlightChord(activeChord);
      this.renderInversionController(activeChord);
    } else {
      this.pianoViewer.clearHighlights();
      this.renderInversionController(null);
    }
  }

  bindEvents() {
    // 4-View Switcher Tabs
    this.viewTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetView = tab.dataset.view;
        this.switchView(targetView);
      });
    });

    // Playback & Transports
    this.playBtn.addEventListener('click', () => this.handlePlay());
    this.stopBtn.addEventListener('click', () => this.handleStop());
    this.resetBtn.addEventListener('click', () => {
      stateStore.setProgression([]);
    });
    this.undoBtn.addEventListener('click', () => {
      if (stateStore.progression.length > 0) {
        stateStore.removeStep(stateStore.progression.length - 1);
      }
    });

    this.bpmInput.addEventListener('input', (e) => {
      const bpm = parseInt(e.target.value, 10);
      this.bpmValDisplay.textContent = bpm;
      audioEngine.setBpm(bpm);
    });

    this.soundSelect.addEventListener('change', (e) => {
      audioEngine.soundType = e.target.value;
    });

    if (this.beatsSelect) {
      this.beatsSelect.addEventListener('change', (e) => {
        audioEngine.beatsPerChord = parseFloat(e.target.value);
      });
    }

    this.previewModeSelect.addEventListener('change', (e) => {
      audioEngine.previewMode = e.target.value;
    });

    this.presetsSelect.addEventListener('change', (e) => {
      const idx = parseInt(e.target.value, 10);
      if (!isNaN(idx) && PRESETS[idx]) {
        stateStore.loadPreset(idx);
      }
    });

    this.copyBtn.addEventListener('click', () => {
      if (stateStore.progression.length === 0) return;
      const text = stateStore.progression.map(id => CHORD_DATABASE[id] ? CHORD_DATABASE[id].displayName : id).join(' - ');
      navigator.clipboard.writeText(text).then(() => {
        const origText = this.copyBtn.innerHTML;
        this.copyBtn.innerHTML = '<span>✅ Copied!</span>';
        setTimeout(() => {
          this.copyBtn.innerHTML = origText;
        }, 1200);
      });
    });

    // Ableton Live MIDI File (.mid) Export
    if (this.exportMidiBtn) {
      this.exportMidiBtn.addEventListener('click', () => {
        if (stateStore.progression.length === 0) return;
        const chordDataList = stateStore.progression.map((id, idx) => {
          return stateStore.getResolvedChordData(idx);
        }).filter(Boolean);

        MidiExporter.downloadMidi(
          chordDataList,
          audioEngine.bpm,
          audioEngine.beatsPerChord,
          `Harmoniq_${stateStore.progression.slice(0, 3).join('_')}.mid`
        );

        const origHtml = this.exportMidiBtn.innerHTML;
        this.exportMidiBtn.innerHTML = '<span>✅ MIDI Exported!</span>';
        setTimeout(() => {
          this.exportMidiBtn.innerHTML = origHtml;
        }, 1500);
      });
    }

    // MPC Keyboard Play Binding (1~8)
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.repeat) return; // MPC One-shot anti-repeat

      if (e.code === 'Space') {
        e.preventDefault();
        if (audioEngine.isPlaying) this.handleStop();
        else this.handlePlay();
      } else if (e.code === 'Backspace') {
        if (stateStore.progression.length > 0) {
          stateStore.removeStep(stateStore.progression.length - 1);
        }
      } else if (e.key >= '1' && e.key <= '8') {
        const stepNum = parseInt(e.key, 10) - 1;
        if (stepNum < stateStore.progression.length) {
          e.preventDefault();
          this.triggerKeyboardPad(stepNum);
        }
      }
    });
  }

  switchView(viewId) {
    this.viewTabs.forEach(t => {
      if (t.dataset.view === viewId) t.classList.add('active');
      else t.classList.remove('active');
    });

    Object.keys(this.viewPanes).forEach(k => {
      if (k === viewId) this.viewPanes[k].classList.add('active');
      else this.viewPanes[k].classList.remove('active');
    });

    stateStore.setView(viewId);
    document.body.className = `view-${viewId}-active`;

    // Trigger explicit re-render when switching views
    if (viewId === 'v1') {
      this.renderSuggestions();
    } else if (viewId === 'v2' && this.viewWheel) {
      this.viewWheel.renderRadar();
    } else if (viewId === 'v3' && this.viewGraph) {
      setTimeout(() => this.viewGraph.syncFromState(), 20);
    } else if (viewId === 'v4' && this.viewTracker) {
      setTimeout(() => this.viewTracker.renderStudio(), 20);
    }
  }

  triggerKeyboardPad(index) {
    if (index < 0 || index >= stateStore.progression.length) return;
    const pads = this.timelineTrack.querySelectorAll('.timeline-pad');
    if (pads[index]) {
      pads[index].classList.add('key-triggered');
      setTimeout(() => pads[index].classList.remove('key-triggered'), 180);
    }
    stateStore.setActiveStep(index);
  }

  initPresets() {
    this.presetsSelect.innerHTML = '<option value="">✨ Select 6-Chord Preset...</option>';
    PRESETS.forEach((preset, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = `${preset.name} (${preset.chords.join(' → ')})`;
      this.presetsSelect.appendChild(opt);
    });
  }

  updateUI() {
    this.renderTimeline();
    this.renderSuggestions();
    if (this.curveEditor) {
      this.curveEditor.syncWithProgression(stateStore.progression.length);
    }
    const activeChord = stateStore.getResolvedChordData(stateStore.activeStepIndex);
    this.renderInversionController(activeChord);
  }

  renderTimeline() {
    this.timelineTrack.innerHTML = '';

    if (stateStore.progression.length === 0) {
      const emptyPlus = document.createElement('button');
      emptyPlus.className = 'btn-insert-plus active-target';
      emptyPlus.style.flex = '1';
      emptyPlus.style.height = '50px';
      emptyPlus.innerHTML = '➕ 클릭하여 C Ionian 시작 코드 선택';
      emptyPlus.addEventListener('click', () => {
        stateStore.insertIndex = 0;
        this.renderSuggestions();
      });
      this.timelineTrack.appendChild(emptyPlus);
      return;
    }

    const leadPlus = this.createPlusBtn(0);
    this.timelineTrack.appendChild(leadPlus);

    stateStore.progression.forEach((chordId, index) => {
      const chordData = CHORD_DATABASE[chordId];
      if (!chordData) return;

      const pad = document.createElement('div');
      pad.className = `timeline-pad function-${chordData.functionType.toLowerCase()}`;
      if (index === stateStore.activeStepIndex) {
        pad.classList.add('selected');
      }

      pad.innerHTML = `
        <div class="pad-step-num">[${index + 1}]</div>
        <button class="btn-pad-remove" title="삭제">&times;</button>
        <div class="pad-roman">${chordData.roman}</div>
        <div class="pad-symbol">${chordData.displayName}</div>
        <div class="pad-tag ${chordData.functionType.toLowerCase()}">${chordData.functionType}</div>
      `;

      pad.addEventListener('click', () => stateStore.setActiveStep(index));
      const removeBtn = pad.querySelector('.btn-pad-remove');
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stateStore.removeStep(index);
      });

      this.timelineTrack.appendChild(pad);

      const postPlus = this.createPlusBtn(index + 1);
      this.timelineTrack.appendChild(postPlus);
    });
  }

  createPlusBtn(slotIndex) {
    const btn = document.createElement('button');
    btn.className = 'btn-insert-plus';
    btn.innerHTML = '➕';
    if (slotIndex === stateStore.insertIndex) {
      btn.classList.add('active-target');
    }
    btn.addEventListener('click', () => {
      stateStore.setInsertSlot(slotIndex);
      this.renderTimeline();
      this.renderSuggestions();
    });
    return btn;
  }

  renderSuggestions() {
    this.candidatesGrid.innerHTML = '';
    const prevChordId = stateStore.insertIndex > 0 ? stateStore.progression[stateStore.insertIndex - 1] : null;
    const nextChordId = stateStore.insertIndex < stateStore.progression.length ? stateStore.progression[stateStore.insertIndex] : null;

    if (stateStore.progression.length === 0) {
      this.insertModeLabel.textContent = '위치: 시작 화음 선택';
    } else if (stateStore.insertIndex === 0) {
      this.insertModeLabel.textContent = `위치: 맨 앞 도입 화음(Prepend)`;
    } else if (stateStore.insertIndex === stateStore.progression.length) {
      this.insertModeLabel.textContent = `위치: 다음 연결 화음(Next)`;
    } else {
      this.insertModeLabel.textContent = `위치: 코드 사이 경과/분수코드(Passing)`;
    }

    const candidates = getInsertCandidates(prevChordId, nextChordId);
    const prevChordData = prevChordId ? CHORD_DATABASE[prevChordId] : null;

    candidates.forEach(cand => {
      const chord = cand.chord;
      if (!chord) return;

      const pad = document.createElement('div');
      pad.className = `candidate-pad type-${cand.type} function-${chord.functionType.toLowerCase()}`;

      pad.innerHTML = `
        <div class="cand-header">
          <span class="cand-roman">${chord.roman}</span>
          <span class="pad-tag ${chord.functionType.toLowerCase()}">${chord.functionType}</span>
        </div>
        <div class="cand-symbol">${chord.displayName}</div>
        <div class="cand-relation">${cand.relation}</div>
        <div class="cand-voicing">${chord.voicing.map(v => v.replace(/\d/, '')).join(' · ')}</div>
      `;

      pad.addEventListener('mouseenter', () => {
        if (!audioEngine.isPlaying) {
          audioEngine.playConnectedPreview(prevChordData, chord);
          this.pianoViewer.highlightChord(chord);
        }
      });

      pad.addEventListener('mouseleave', () => {
        if (!audioEngine.isPlaying) {
          audioEngine.stopPreview();
          const activeChord = stateStore.getResolvedChordData(stateStore.activeStepIndex);
          if (activeChord) this.pianoViewer.highlightChord(activeChord);
        }
      });

      pad.addEventListener('click', () => {
        stateStore.insertChord(cand.id);
      });

      this.candidatesGrid.appendChild(pad);
    });
  }

  renderInversionController(chordData) {
    this.inversionController.innerHTML = '';
    if (!chordData) {
      this.inversionController.innerHTML = '<span style="color:var(--text-dim);font-size:0.75rem;">타임라인에서 코드를 선택하면 전위, 텐션, 대리코드 변환 옵션이 표시됩니다.</span>';
      return;
    }

    const currentChordId = stateStore.progression[stateStore.activeStepIndex];

    // Meta Header
    const metaRow = document.createElement('div');
    metaRow.className = 'active-chord-meta';
    metaRow.innerHTML = `
      <span class="meta-chord-name">${chordData.displayName}</span>
      <span class="meta-roman">${chordData.roman} (${chordData.functionType})</span>
    `;
    this.inversionController.appendChild(metaRow);

    // 1. Inversions
    const invRow = document.createElement('div');
    invRow.className = 'inspector-row';
    invRow.innerHTML = `<span class="inspector-row-label">전위/분수:</span>`;

    const btnRow = document.createElement('div');
    btnRow.className = 'inversion-btn-row';
    const inversions = chordData.inversions || [{ id: currentChordId, label: '기본형' }];

    inversions.forEach(inv => {
      const btn = document.createElement('button');
      btn.className = 'btn-inversion';
      if (inv.id === currentChordId) btn.classList.add('active');
      btn.textContent = inv.label;
      btn.addEventListener('click', () => stateStore.replaceActiveChord(inv.id));
      btnRow.appendChild(btn);
    });
    invRow.appendChild(btnRow);
    this.inversionController.appendChild(invRow);

    // 2. Tensions
    if (chordData.tensions && chordData.tensions.length > 0) {
      const tenRow = document.createElement('div');
      tenRow.className = 'inspector-row';
      tenRow.innerHTML = `<span class="inspector-row-label">텐션/확장:</span>`;

      const tenBtnRow = document.createElement('div');
      tenBtnRow.className = 'inversion-btn-row';

      chordData.tensions.forEach(ten => {
        const tBtn = document.createElement('button');
        tBtn.className = 'btn-tension';
        if (ten.id === currentChordId) tBtn.classList.add('active');
        tBtn.textContent = ten.label;
        tBtn.addEventListener('click', () => stateStore.replaceActiveChord(ten.id));
        tenBtnRow.appendChild(tBtn);
      });
      tenRow.appendChild(tenBtnRow);
      this.inversionController.appendChild(tenRow);
    }

    // 3. Substitutes
    if (chordData.substitutes && chordData.substitutes.length > 0) {
      const subRow = document.createElement('div');
      subRow.className = 'inspector-row';
      subRow.innerHTML = `<span class="inspector-row-label">대리 치환:</span>`;

      const subBtnRow = document.createElement('div');
      subBtnRow.className = 'inversion-btn-row';

      chordData.substitutes.forEach(subId => {
        const cleanId = subId.split(' ')[0];
        if (CHORD_DATABASE[cleanId] && cleanId !== currentChordId) {
          const sBtn = document.createElement('button');
          sBtn.className = 'btn-substitute';
          sBtn.innerHTML = `⇄ ${CHORD_DATABASE[cleanId].displayName}`;
          sBtn.addEventListener('click', () => stateStore.replaceActiveChord(cleanId));
          subBtnRow.appendChild(sBtn);
        }
      });
      subRow.appendChild(subBtnRow);
      this.inversionController.appendChild(subRow);
    }
  }

  handlePlay() {
    if (stateStore.progression.length === 0) return;
    this.playBtn.disabled = true;
    this.stopBtn.disabled = false;
    this.playBtn.classList.add('playing');

    const chordList = stateStore.progression.map((id, idx) => {
      return stateStore.getResolvedChordData(idx);
    }).filter(Boolean);

    audioEngine.playProgression(
      chordList,
      (stepIndex, chordData) => {
        stateStore.activeStepIndex = stepIndex;
        const pads = this.timelineTrack.querySelectorAll('.timeline-pad');
        pads.forEach((pad, idx) => {
          if (idx === stepIndex) pad.classList.add('selected');
          else pad.classList.remove('selected');
        });
        this.pianoViewer.highlightChord(chordData);
        this.renderInversionController(chordData);
      },
      () => this.handleStop(),
      true
    );
  }

  handleStop() {
    audioEngine.stop();
    this.playBtn.disabled = false;
    this.stopBtn.disabled = true;
    this.playBtn.classList.remove('playing');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.chordApp = new ChordApp();
});
