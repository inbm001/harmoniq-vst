/**
 * View V4: 16-Beat DAW Rhythm & Voicing Studio
 * Integrated Timeline Ruler, Variable Duration Chord Blocks & 2D Contour Curve
 */

import { CHORD_DATABASE, getInsertCandidates } from './theoryEngine.js';
import { stateStore } from './stateStore.js';
import { audioEngine } from './audioEngine.js';

export class ViewTracker {
  constructor(containerElement) {
    this.container = containerElement;
    this.pitches = [
      'G5', 'F#5', 'F5', 'E5', 'D#5', 'D5', 'C#5', 'C5',
      'B4', 'A#4', 'A4', 'G#4', 'G4', 'F#4', 'F4', 'E4', 'D#4', 'D4', 'C#4', 'C4',
      'B3', 'A#3', 'A3', 'G3', 'F3', 'E3', 'D3', 'C3'
    ];
    this.resizingStep = null;
    this.dragStart = { x: 0, initialDuration: 2 };
    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="v4-unified-studio-layout">
        <!-- TOP SECTION: 6-Axis Harmonic Radar (Left) + Integrated Chord Inspector (Right) -->
        <div class="v4-top-workspace">
          <!-- Left: 6-Axis Harmonic Radar Canvas -->
          <div class="v4-harmony-monitor">
            <div class="v4-pane-header">
              <span class="v4-pane-title">🎡 6-AXIS HARMONIC RADAR</span>
              <div class="radar-mode-toggle">
                <button class="btn-radar-mode active" data-mode="7th">7th/텐션</button>
                <button class="btn-radar-mode" data-mode="triad">3화음</button>
              </div>
            </div>
            <div class="radar-canvas-container v4-radar-box">
              <!-- 6-Axis Legend Card (Top Right of Radar) -->
              <div class="radar-legend-card">
                <div class="legend-card-title">6-AXIS HARMONY</div>
                <div class="legend-card-item"><span class="leg-dot tonic"></span>12시: 토닉 (Tonic)</div>
                <div class="legend-card-item"><span class="leg-dot subdom"></span>2시: 서브도미 (Subdom)</div>
                <div class="legend-card-item"><span class="leg-dot dom"></span>4시: 도미넌트 (Dom)</div>
                <div class="legend-card-item"><span class="leg-dot slash"></span>6시: 분수/경과 (Slash)</div>
                <div class="legend-card-item"><span class="leg-dot sec"></span>8시: 세컨더리 (Sec)</div>
                <div class="legend-card-item"><span class="leg-dot modal"></span>10시: 모달 차용 (Modal)</div>
              </div>

              <svg class="radar-web-svg">
                <circle cx="50%" cy="50%" r="65" class="radar-ring"></circle>
                <circle cx="50%" cy="50%" r="120" class="radar-ring dashed"></circle>
                <circle cx="50%" cy="50%" r="175" class="radar-ring"></circle>
                <line x1="50%" y1="15" x2="50%" y2="95%" class="radar-spoke"></line>
                <line x1="15%" y1="28%" x2="85%" y2="72%" class="radar-spoke"></line>
                <line x1="15%" y1="72%" x2="85%" y2="28%" class="radar-spoke"></line>
              </svg>
              <div class="radar-center-hub">
                <div class="hub-chord-title">Cmaj9</div>
                <div class="hub-chord-func">Imaj9 (Tonic)</div>
              </div>
              <div class="radar-nodes-layer v4-nodes-layer"></div>
            </div>
          </div>

          <!-- Right: Dedicated Chord Inspector (Summary, Tensions, Inversions, Substitutes) -->
          <div class="v4-chord-inspector">
            <div class="v4-pane-header">
              <span class="v4-pane-title">🔍 CHORD INSPECTOR</span>
              <span class="v4-inspector-target-badge" id="v4-target-chord-badge">Select a Chord</span>
            </div>
            <div class="v4-inspector-body" id="v4-inspector-content">
              <div class="v4-empty-inspector">피아노 롤의 코드 블록을 클릭하면 텐션, 전위, 대리코드를 즉시 치환할 수 있습니다.</div>
            </div>
          </div>
        </div>

        <!-- BOTTOM SECTION: Compact 16-Beat Rhythm & Piano-Roll Tracker -->
        <div class="v4-bottom-tracker">
          <!-- 16-Beat Timeline Ruler with Piano Roll Legend -->
          <div class="rhythm-ruler-bar">
            <div class="ruler-gutter-spacer">PITCH</div>
            <div class="ruler-ticks-track"></div>
            <div class="tracker-legend-compact">
              <span class="tr-legend bass">■ BASS NOTE</span>
              <span class="tr-legend voice">■ CHORD VOICING</span>
              <span class="tr-legend curve">━ 2D CONTOUR</span>
            </div>
          </div>

          <!-- Piano Gutter + 16-Grid Roll Viewport (Compact Height: 200px) -->
          <div class="tracker-matrix-container v4-compact-matrix">
            <!-- Left: Vertical Piano Keys -->
            <div class="tracker-piano-gutter">
              ${this.pitches.map(p => `
                <div class="gutter-key compact ${p.includes('#') ? 'black' : 'white'} ${p.startsWith('C') && !p.includes('#') ? 'root-c' : ''}" data-pitch="${p}" title="${p}">
                  <span class="gutter-key-name">${(p.startsWith('C') && !p.includes('#')) ? p : ''}</span>
                </div>
              `).join('')}
            </div>

            <!-- Right: Interactive 16-Grid Roll Viewport -->
            <div class="tracker-grid-viewport">
              <svg class="tracker-curve-overlay-svg">
                <path class="tracker-contour-line" d="" fill="none" stroke="#fbbf24" stroke-width="3"></path>
                <g class="curve-points-layer"></g>
              </svg>
              <div class="tracker-step-columns"></div>
            </div>
          </div>

          <!-- BOTTOM TRANSPORT TOOLBAR (PLAY / STOP / BEATS / BPM / UNDO / CLEAR) -->
          <div class="v4-transport-toolbar">
            <div class="v4-tr-group">
              <button id="v4-btn-play" class="vst-btn vst-btn-play"><span class="btn-icon">▶</span> PLAY</button>
              <button id="v4-btn-stop" class="vst-btn vst-btn-stop" disabled><span class="btn-icon">■</span> STOP</button>
            </div>
            <div class="v4-tr-group">
              <span class="v4-tr-label">BEATS</span>
              <select id="v4-beats-select" class="vst-select">
                <option value="2">2 Beats (반마디)</option>
                <option value="4">4 Beats (한마디)</option>
                <option value="1">1 Beat (빠른진행)</option>
              </select>
            </div>
            <div class="v4-tr-group">
              <span class="v4-tr-label">BPM <strong id="v4-bpm-val">90</strong></span>
              <input type="range" id="v4-bpm-slider" min="50" max="180" value="90" class="vst-slider">
            </div>
            <div class="v4-tr-group right">
              <button id="v4-btn-undo" class="tool-btn">↺ Undo</button>
              <button id="v4-btn-clear" class="tool-btn danger">✕ Clear</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.rulerTrack = this.container.querySelector('.ruler-ticks-track');
    this.gridColumnsBox = this.container.querySelector('.tracker-step-columns');
    this.curveLinePath = this.container.querySelector('.tracker-contour-line');
    this.curvePointsLayer = this.container.querySelector('.curve-points-layer');
    this.inspectorContent = this.container.querySelector('#v4-inspector-content');
    this.targetBadge = this.container.querySelector('#v4-target-chord-badge');
    this.harmonyProgressionCards = this.container.querySelector('.v4-progression-cards');

    this.bindEvents();
    this.renderStudio();
  }

  bindEvents() {
    this.container.querySelectorAll('.gutter-key').forEach(keyEl => {
      keyEl.addEventListener('click', () => {
        const pitch = keyEl.dataset.pitch;
        if (pitch) audioEngine.playNote(pitch, 0.4);
      });
    });

    stateStore.subscribe((event) => {
      if (
        event === 'progression_change' ||
        event === 'selection_change' ||
        event === 'contour_change' ||
        event === 'duration_change' ||
        event === 'view_change'
      ) {
        this.renderStudio();
      }
    });

    window.addEventListener('resize', () => {
      this.renderContourOverlay();
    });

    // Mousemove for block resizing
    window.addEventListener('mousemove', (e) => {
      if (this.resizingStep !== null) {
        const dx = e.clientX - this.dragStart.x;
        const beatDelta = Math.round((dx / 40) * 2) / 2; // 0.5 beat snap
        const newDuration = Math.max(0.5, Math.min(8, this.dragStart.initialDuration + beatDelta));
        stateStore.setStepDuration(this.resizingStep, newDuration);
      }
    });

    // V4 Transport Toolbar Bindings
    const playBtn = this.container.querySelector('#v4-btn-play');
    const stopBtn = this.container.querySelector('#v4-btn-stop');
    const bpmSlider = this.container.querySelector('#v4-bpm-slider');
    const bpmVal = this.container.querySelector('#v4-bpm-val');
    const beatsSelect = this.container.querySelector('#v4-beats-select');
    const undoBtn = this.container.querySelector('#v4-btn-undo');
    const clearBtn = this.container.querySelector('#v4-btn-clear');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (stateStore.progression.length === 0) return;
        playBtn.disabled = true;
        stopBtn.disabled = false;
        playBtn.classList.add('playing');

        const chordList = stateStore.progression.map((id, idx) => stateStore.getResolvedChordData(idx)).filter(Boolean);
        audioEngine.playProgression(
          chordList,
          (stepIndex) => {
            stateStore.setActiveStep(stepIndex);
          },
          () => {
            playBtn.disabled = false;
            stopBtn.disabled = true;
            playBtn.classList.remove('playing');
          },
          true
        );
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        audioEngine.stop();
        if (playBtn) {
          playBtn.disabled = false;
          playBtn.classList.remove('playing');
        }
        stopBtn.disabled = true;
      });
    }

    if (bpmSlider) {
      bpmSlider.addEventListener('input', (e) => {
        const bpm = parseInt(e.target.value, 10);
        if (bpmVal) bpmVal.textContent = bpm;
        audioEngine.setBpm(bpm);
      });
    }

    if (beatsSelect) {
      beatsSelect.addEventListener('change', (e) => {
        audioEngine.beatsPerChord = parseFloat(e.target.value);
      });
    }

    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        if (stateStore.progression.length > 0) stateStore.removeStep(stateStore.progression.length - 1);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        stateStore.setProgression([]);
      });
    }
  }

  renderStudio() {
    this.renderRuler();
    this.renderHarmonyOverview();
    this.renderRollBlocks();
    this.renderInspector();
    setTimeout(() => this.renderContourOverlay(), 20);
  }

  renderHarmonyOverview() {
    const nodesLayer = this.container.querySelector('.v4-nodes-layer');
    if (!nodesLayer) return;
    nodesLayer.innerHTML = '';

    const activeIdx = stateStore.activeStepIndex;
    const activeChordId = stateStore.progression[activeIdx] || 'Cmaj7';
    const activeChord = CHORD_DATABASE[activeChordId] || { displayName: activeChordId, roman: '', functionType: 'Tonic' };

    const hubTitle = this.container.querySelector('.hub-chord-title');
    const hubFunc = this.container.querySelector('.hub-chord-func');
    if (hubTitle) hubTitle.textContent = activeChord.displayName;
    if (hubFunc) hubFunc.textContent = `${activeChord.roman} (${activeChord.functionType})`;

    const candidates = getInsertCandidates(activeChordId, null, '7th');
    const spokes = [[], [], [], [], [], []];

    candidates.forEach(cand => {
      const chord = cand.chord;
      if (!chord) return;
      if (cand.type === 'secondary' || chord.functionType === 'Secondary') spokes[4].push(cand);
      else if (cand.type === 'modal' || chord.functionType === 'Modal') spokes[5].push(cand);
      else if (cand.type === 'slash') spokes[3].push(cand);
      else if (chord.functionType === 'Tonic') spokes[0].push(cand);
      else if (chord.functionType === 'Subdominant') spokes[1].push(cand);
      else if (chord.functionType === 'Dominant') spokes[2].push(cand);
      else spokes[0].push(cand);
    });

    const spokeAngles = [-Math.PI / 2, -Math.PI / 6, Math.PI / 6, Math.PI / 2, (5 * Math.PI) / 6, (-5 * Math.PI) / 6];
    const radii = [68, 115, 162]; // Perfectly balanced radii avoiding any clipping

    spokes.forEach((spokeCandidates, spokeIdx) => {
      const angle = spokeAngles[spokeIdx];
      // Sort candidates by complexity before taking top 3
      const sortedCandidates = [...spokeCandidates].sort((a, b) => {
        const getComp = (id) => (!id.includes('7') && !id.includes('9') && !id.includes('11') && !id.includes('13') ? 1 : (id.includes('7') ? 2 : 3));
        return getComp(a.id) - getComp(b.id);
      });

      sortedCandidates.slice(0, 3).forEach((item, depthIdx) => {
        const chord = item.chord;
        const radius = radii[depthIdx];
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * (radius * 0.88); // Slight Y compression for header breathing room

        const nodeEl = document.createElement('div');
        nodeEl.className = `radar-circle-node spoke-${spokeIdx}-node type-${item.type} function-${chord.functionType.toLowerCase()}`;
        nodeEl.style.left = `calc(50% + ${x}px)`;
        nodeEl.style.top = `calc(52% + ${y}px)`;
        nodeEl.innerHTML = `
          <div class="circle-node-sym">${chord.displayName}</div>
          <div class="circle-node-roman">${chord.roman}</div>
        `;
        nodeEl.addEventListener('mouseenter', () => {
          if (chord.voicing) audioEngine.playChord(chord, 0.4, false, null, true);
        });
        nodeEl.addEventListener('click', (e) => {
          e.stopPropagation();
          stateStore.replaceChord(activeIdx, item.id);
        });
        nodesLayer.appendChild(nodeEl);
      });
    });
  }

  renderInspector() {
    if (!this.inspectorContent) return;
    const activeIdx = stateStore.activeStepIndex;
    const chordId = stateStore.progression[activeIdx];
    const chordData = stateStore.getResolvedChordData(activeIdx);

    if (!chordData) {
      this.targetBadge.textContent = 'None';
      this.inspectorContent.innerHTML = `<div class="v4-empty-inspector">피아노 롤의 코드 블록을 클릭하여 선택하세요.</div>`;
      return;
    }

    this.targetBadge.textContent = `${chordData.displayName} [${activeIdx + 1}번]`;

    this.inspectorContent.innerHTML = `
      <div class="v4-ins-grid">
        <!-- 1. Chord Basic Info -->
        <div class="v4-ins-section">
          <div class="v4-ins-row">
            <span class="v4-ins-name">${chordData.displayName}</span>
            <span class="v4-ins-tag tag-${chordData.functionType.toLowerCase()}">${chordData.roman} (${chordData.functionType})</span>
          </div>
          <div class="v4-ins-desc">${chordData.functionDesc || ''}</div>
        </div>

        <!-- 2. Inversion / Voicing Selector -->
        <div class="v4-ins-section">
          <div class="v4-sec-label">전위 / 분수 베이스 (Inversions)</div>
          <div class="v4-btn-group">
            ${(chordData.inversions || [{ id: chordId, label: '기본형' }]).map(inv => `
              <button class="v4-btn-chip ${inv.id === chordId ? 'active' : ''}" data-chord-id="${inv.id}">${inv.label}</button>
            `).join('')}
          </div>
        </div>

        <!-- 3. Available Tensions -->
        <div class="v4-ins-section">
          <div class="v4-sec-label">텐션 뉘앙스 (Tensions)</div>
          <div class="v4-btn-group">
            ${(chordData.tensions || []).length > 0
              ? (chordData.tensions || []).map(t => `
                  <button class="v4-btn-chip" data-chord-id="${t.id}">${t.label}</button>
                `).join('')
              : '<span class="v4-muted-text">사용 가능한 기본 텐션 없음</span>'
            }
          </div>
        </div>

        <!-- 4. Substitutes -->
        <div class="v4-ins-section">
          <div class="v4-sec-label">대리코드 치환 (Substitutes)</div>
          <div class="v4-sub-chips">
            ${(chordData.substitutes || []).map(sub => `<span class="v4-sub-pill">${sub}</span>`).join('')}
          </div>
        </div>

        <!-- 5. Voice Leading Connection Guide (Figma 1:1) -->
        <div class="v4-ins-section">
          <div class="v4-sec-label">보이스 리딩 연결성 (Voice Leading)</div>
          <div class="v4-voice-leading-box">
            <span class="v4-vl-text">🔗 공통음(C4/E4) 유지 & 스텝다운 베이스 순차 하행 형성</span>
          </div>
        </div>
      </div>
    `;

    // Chip Click: Replace active chord with selected tension/inversion
    this.inspectorContent.querySelectorAll('.v4-btn-chip').forEach(btn => {
      const targetId = btn.dataset.chordId;
      if (!targetId) return;

      btn.addEventListener('mouseenter', () => {
        const previewChord = CHORD_DATABASE[targetId];
        if (previewChord) {
          audioEngine.playChord(previewChord, 0.4, false, null, true);
        }
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        stateStore.replaceChord(activeIdx, targetId);
      });
    });
  }

  renderRollBlocks() {
    this.gridColumnsBox.innerHTML = '';
    const progression = stateStore.progression;
    const pxPerBeat = 60;

    progression.forEach((chordId, idx) => {
      const chordData = stateStore.getResolvedChordData(idx);
      if (!chordData) return;

      const durationBeats = stateStore.stepDurations[idx] || 2;
      const widthPx = durationBeats * pxPerBeat;
      const voicing = chordData.voicing || [];
      const bass = chordData.bassNote;

      const col = document.createElement('div');
      col.className = `tracker-col ${idx === stateStore.activeStepIndex ? 'active' : ''}`;
      col.style.width = `${widthPx}px`;

      // Header Tab inside Block
      const colHeader = document.createElement('div');
      colHeader.className = 'tracker-col-header';
      colHeader.innerHTML = `
        <div class="col-title-left">
          <span class="col-step">[${idx + 1}]</span>
          <span class="col-name">${chordData.displayName}</span>
          <span class="col-roman">${chordData.roman}</span>
        </div>
        <span class="col-duration-badge">${durationBeats}박</span>
      `;

      colHeader.addEventListener('click', (e) => {
        e.stopPropagation();
        stateStore.setActiveStep(idx);
        stateStore.previewActiveChord();
      });

      col.appendChild(colHeader);

      // Col Body: 28 Vertical Pitches Matching Piano Gutter
      const colBody = document.createElement('div');
      colBody.className = 'tracker-col-body';

      this.pitches.forEach((p) => {
        const row = document.createElement('div');
        row.className = 'tracker-grid-row-cell';

        const isBass = bass && (p === bass || p === bass + '2' || p === bass + '3');
        const isVoice = voicing.includes(p);

        if (isVoice || isBass) {
          const noteBar = document.createElement('div');
          noteBar.className = `tracker-note-bar ${isBass ? 'bass-note' : 'voicing-note'}`;
          noteBar.textContent = p;
          row.appendChild(noteBar);
        }
        colBody.appendChild(row);
      });

      col.appendChild(colBody);

      // Right Edge Resize Handle
      const resizer = document.createElement('div');
      resizer.className = 'tracker-col-resizer';
      resizer.title = '드래그하여 코드 박자(16비트) 조절';
      resizer.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        this.resizingStep = idx;
        this.dragStart = { x: e.clientX, initialDuration: durationBeats };
      });
      col.appendChild(resizer);

      this.gridColumnsBox.appendChild(col);

      // Interstitial ➕ Insert Slot Indicator (Figma 1:1)
      const insertSlot = document.createElement('div');
      insertSlot.className = 'tracker-insert-slot';
      insertSlot.innerHTML = `<span class="slot-plus-btn">➕</span>`;
      insertSlot.title = `${chordData.displayName} 뒤에 새 화음 삽입`;
      insertSlot.addEventListener('click', (e) => {
        e.stopPropagation();
        stateStore.insertIndex = idx + 1;
        stateStore.setActiveStep(idx);
        this.renderHarmonyOverview();
      });
      this.gridColumnsBox.appendChild(insertSlot);
    });

    // End Add Slot
    const endSlot = document.createElement('div');
    endSlot.className = 'tracker-end-add-slot';
    endSlot.innerHTML = `<span class="end-add-btn">➕ NEW CHORD</span>`;
    endSlot.addEventListener('click', () => {
      stateStore.insertIndex = progression.length;
      this.renderHarmonyOverview();
    });
    this.gridColumnsBox.appendChild(endSlot);
  }

  renderRuler() {
    this.rulerTrack.innerHTML = '';
    const totalBeats = stateStore.stepDurations.reduce((sum, d) => sum + (d || 2), 0);
    const bars = Math.ceil(totalBeats / 4) || 2;

    for (let b = 0; b < bars; b++) {
      const barEl = document.createElement('div');
      barEl.className = 'ruler-bar-segment';
      barEl.innerHTML = `
        <span class="bar-num">${b + 1}.1</span>
        <div class="beat-ticks">
          <span class="tick"></span><span class="tick"></span><span class="tick"></span><span class="tick"></span>
        </div>
      `;
      this.rulerTrack.appendChild(barEl);
    }
  }

  renderContourOverlay() {
    this.curvePointsLayer.innerHTML = '';
    const cols = this.gridColumnsBox.querySelectorAll('.tracker-col');
    if (cols.length === 0) {
      this.curveLinePath.setAttribute('d', '');
      return;
    }

    const points = [];
    const viewportRect = this.container.querySelector('.tracker-grid-viewport').getBoundingClientRect();
    const pxPerBeat = 60; // 60px per beat

    cols.forEach((col, idx) => {
      const colRect = col.getBoundingClientRect();
      // Exact Horizontal Center of the chord block
      const x = colRect.left - viewportRect.left + (colRect.width / 2);
      
      // Exact Vertical Center Base (138px default) modified by Inversion contour point
      const contourVal = stateStore.contourPoints[idx] !== undefined ? stateStore.contourPoints[idx] : 50;
      const yOffset = (50 - contourVal) * 1.5; // Up/Down offset from middle
      const y = Math.max(30, Math.min(colRect.height - 30, (colRect.height / 2) + yOffset));

      points.push({ x, y, idx });

      // Add 2D Interactive Vertex (꼭지점 - Center X & Center Y)
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', '9');
      circle.setAttribute('class', 'contour-control-point');
      circle.setAttribute('fill', idx === stateStore.activeStepIndex ? '#2dd4bf' : '#fbbf24');
      circle.setAttribute('stroke', '#0d1117');
      circle.setAttribute('stroke-width', '2.5');
      circle.style.cursor = 'move';

      // Drag 2D Vertex (X: Time Beat Position, Y: Inversion Contour)
      let isDragging = false;

      circle.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        isDragging = true;
        stateStore.setActiveStep(idx);
        circle.setAttribute('r', '13');
        circle.setAttribute('fill', '#2dd4bf');

        const onMouseMove = (moveEvt) => {
          if (!isDragging) return;
          const currentX = moveEvt.clientX - viewportRect.left;
          const currentY = moveEvt.clientY - viewportRect.top;

          // 1. X Movement -> Adjust Beat Position on 16-Grid
          if (idx > 0) {
            const rawBeat = (currentX - (colRect.width / 2)) / pxPerBeat;
            stateStore.setStepPositionBeat(idx, rawBeat);
          }

          // 2. Y Movement -> Adjust Inversion Level (0~100)
          const clampedY = Math.max(20, Math.min(colRect.height - 20, currentY));
          const yVal = Math.round(50 - ((clampedY - (colRect.height / 2)) / 1.4));
          const boundedY = Math.max(0, Math.min(100, yVal));
          stateStore.setContourPoint(idx, boundedY);
        };

        const onMouseUp = () => {
          if (!isDragging) return;
          isDragging = false;
          circle.setAttribute('r', '9');
          circle.setAttribute('fill', idx === stateStore.activeStepIndex ? '#2dd4bf' : '#fbbf24');
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          stateStore.previewActiveChord();
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
      });

      this.curvePointsLayer.appendChild(circle);
    });

    if (points.length < 2) {
      this.curveLinePath.setAttribute('d', '');
      return;
    }

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    this.curveLinePath.setAttribute('d', d);
  }
}
