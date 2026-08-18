/**
 * View V2: 6-Spoke Harmonic Radial Wheel with Instant Triad / 7th Mode Switcher
 */

import { CHORD_DATABASE, getInsertCandidates } from './theoryEngine.js';
import { stateStore } from './stateStore.js';
import { audioEngine } from './audioEngine.js';

export class ViewWheel {
  constructor(containerElement, pianoViewer) {
    this.container = containerElement;
    this.pianoViewer = pianoViewer;
    this.activeRadarChordId = 'Cmaj7';
    this.chordMode = '7th'; // 'triad' or '7th'

    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="wheel-view-layout">
        <!-- Left: 6-Spoke Full Radial Harmonic Wheel Stage -->
        <div class="wheel-stage-panel">
          <div class="wheel-stage-header">
            <div class="radar-header-title">
              <span class="radar-title-badge">6-SPOKE RADIAL</span>
              <span class="wheel-stage-title">HARMONIC RADIAL WHEEL</span>
            </div>

            <!-- Mode Selector: [ 3화음 Triad ] vs [ 7화음 7th ] -->
            <div class="radar-mode-switcher">
              <button class="btn-radar-mode ${this.chordMode === 'triad' ? 'active' : ''}" data-mode="triad">🟢 3화음 (Triads)</button>
              <button class="btn-radar-mode ${this.chordMode === '7th' ? 'active' : ''}" data-mode="7th">🔵 7화음 (7ths)</button>
            </div>

            <span id="radar-slot-indicator" class="radar-slot-badge">위치: 시작 화음 탐색</span>
          </div>

          <!-- Max-Size Full Canvas Container with 6 Radial Spokes -->
          <div class="radar-canvas-container">
            <!-- 6 Radial Spoke Guideline Rays -->
            <div class="radar-spoke-line spoke-0" title="토닉 축 (12시)"></div>
            <div class="radar-spoke-line spoke-60" title="서브도미넌트 축 (2시)"></div>
            <div class="radar-spoke-line spoke-120" title="도미넌트 축 (4시)"></div>
            <div class="radar-spoke-line spoke-180" title="분수/경과 축 (6시)"></div>
            <div class="radar-spoke-line spoke-240" title="세컨더리 축 (8시)"></div>
            <div class="radar-spoke-line spoke-300" title="모달 차용 축 (10시)"></div>

            <!-- Background Concentric Depth Rings -->
            <div class="radar-orbit-ring ring-3"></div>
            <div class="radar-orbit-ring ring-2"></div>
            <div class="radar-orbit-ring ring-1"></div>

            <!-- Interactive Available Nodes Injected by JS -->
            <div class="radar-nodes-layer"></div>

            <!-- Center Context Anchor Hub -->
            <div class="radar-center-hub">
              <div class="hub-context-label">기준 화음</div>
              <div class="hub-chord-title">C Key</div>
              <div class="hub-chord-func">Ionian Center</div>
              <div class="hub-insert-hint">원 클릭 시 삽입</div>
            </div>

            <!-- Floating Vertical Legend -->
            <div class="radar-floating-vertical-legend">
              <span class="v-legend-title">6-AXIS HARMONY</span>
              <span class="tag-item tonic"><span class="dot"></span>12시: 토닉 (Tonic)</span>
              <span class="tag-item subdom"><span class="dot"></span>2시: 서브도미 (Subdom)</span>
              <span class="tag-item dom"><span class="dot"></span>4시: 도미넌트 (Dom)</span>
              <span class="tag-item slash"><span class="dot"></span>6시: 분수/경과 (Slash)</span>
              <span class="tag-item sec"><span class="dot"></span>8시: 세컨더리 (Sec)</span>
              <span class="tag-item modal"><span class="dot"></span>10시: 모달 차용 (Modal)</span>
            </div>
          </div>

          <!-- Bottom: Full-Width 1-Line Description Box for Chord Meaning -->
          <div class="radar-bottom-desc-box">
            <span class="radar-relation-text">💡 6개 방사형 축의 원형 코드 노드에 마우스를 올리면 상세 화성 의미가 여기에 한 줄로 표시됩니다.</span>
          </div>
        </div>

        <!-- Right: Real-time Tension & Substitute Satellite Panel -->
        <div class="wheel-satellite-rack">
          <div class="sat-header">
            <span class="sat-title">🪐 TENSIONS & SUBSTITUTES (텐션 및 대리코드)</span>
            <span class="sat-hint">선택된 화음의 뉘앙스를 원클릭 변환</span>
          </div>

          <div class="sat-orbit-content">
            <div class="sat-section">
              <span class="sat-sec-label">텐션 뉘앙스 (Tensions)</span>
              <div class="sat-tensions-grid"></div>
            </div>

            <div class="sat-section">
              <span class="sat-sec-label">전위 / 분수 (Inversions)</span>
              <div class="sat-inversions-grid"></div>
            </div>

            <div class="sat-section">
              <span class="sat-sec-label">대리코드 치환 (Substitutes)</span>
              <div class="sat-substitutes-grid"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.nodesLayer = this.container.querySelector('.radar-nodes-layer');
    this.slotIndicator = this.container.querySelector('#radar-slot-indicator');
    this.relationBar = this.container.querySelector('.radar-relation-text');
    this.hubTitle = this.container.querySelector('.hub-chord-title');
    this.hubFunc = this.container.querySelector('.hub-chord-func');
    this.hubContextLabel = this.container.querySelector('.hub-context-label');

    this.tensionsGrid = this.container.querySelector('.sat-tensions-grid');
    this.inversionsGrid = this.container.querySelector('.sat-inversions-grid');
    this.substitutesGrid = this.container.querySelector('.sat-substitutes-grid');

    this.modeButtons = this.container.querySelectorAll('.btn-radar-mode');

    this.bindEvents();
    this.renderRadar();
  }

  bindEvents() {
    this.modeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.chordMode = btn.dataset.mode;
        this.modeButtons.forEach(b => b.classList.toggle('active', b.dataset.mode === this.chordMode));
        this.renderRadar();
      });
    });

    stateStore.subscribe((event) => {
      if (
        event === 'progression_change' ||
        event === 'selection_change' ||
        event === 'insert_slot_change' ||
        event === 'view_change'
      ) {
        this.renderRadar();
      }
    });
  }

  renderRadar() {
    const insertIdx = stateStore.insertIndex;
    const progression = stateStore.progression;
    const prevChordId = insertIdx > 0 ? progression[insertIdx - 1] : null;
    const nextChordId = insertIdx < progression.length ? progression[insertIdx] : null;

    if (progression.length === 0) {
      this.slotIndicator.textContent = '위치: 시작 화음 선택';
      this.hubContextLabel.textContent = '시작 추천';
      this.hubTitle.textContent = 'C Key';
      this.hubFunc.textContent = this.chordMode === 'triad' ? '3화음 모드 (Triad)' : '7화음 모드 (7th)';
      this.activeRadarChordId = this.chordMode === 'triad' ? 'C' : 'Cmaj7';
    } else if (insertIdx === 0) {
      const nextChord = CHORD_DATABASE[nextChordId];
      this.slotIndicator.textContent = `위치: [${nextChord ? nextChord.displayName : ''}] 앞 도입(Prepend)`;
      this.hubContextLabel.textContent = '도입 대상';
      this.hubTitle.textContent = nextChord ? nextChord.displayName : '';
      this.hubFunc.textContent = nextChord ? `${nextChord.roman} (${nextChord.functionType})` : '';
      this.activeRadarChordId = nextChordId;
    } else if (insertIdx === progression.length) {
      const prevChord = CHORD_DATABASE[prevChordId];
      this.slotIndicator.textContent = `위치: [${prevChord ? prevChord.displayName : ''}] 뒤 후속(Next)`;
      this.hubContextLabel.textContent = '직전 화음';
      this.hubTitle.textContent = prevChord ? prevChord.displayName : '';
      this.hubFunc.textContent = prevChord ? `${prevChord.roman} (${prevChord.functionType})` : '';
      this.activeRadarChordId = prevChordId;
    } else {
      const prevChord = CHORD_DATABASE[prevChordId];
      const nextChord = CHORD_DATABASE[nextChordId];
      this.slotIndicator.textContent = `위치: [${prevChord ? prevChord.displayName : ''}] ➔ [${nextChord ? nextChord.displayName : ''}] 사이 경과(Passing)`;
      this.hubContextLabel.textContent = '경과 연결';
      this.hubTitle.textContent = `${prevChord ? prevChord.displayName : ''} ➔ ${nextChord ? nextChord.displayName : ''}`;
      this.hubFunc.textContent = 'Passing Connection';
      this.activeRadarChordId = prevChordId;
    }

    const candidates = getInsertCandidates(prevChordId, nextChordId, this.chordMode);
    this.render6SpokeNodes(candidates, prevChordId);
    this.renderSatellites(CHORD_DATABASE[this.activeRadarChordId]);
  }

  render6SpokeNodes(candidates, prevChordId) {
    this.nodesLayer.innerHTML = '';
    const prevChordData = prevChordId ? CHORD_DATABASE[prevChordId] : null;

    const spokes = [[], [], [], [], [], []];

    candidates.forEach(cand => {
      const chord = cand.chord;
      if (!chord) return;

      if (cand.type === 'secondary' || chord.functionType === 'Secondary') {
        spokes[4].push(cand); // 8시 세컨더리
      } else if (cand.type === 'modal' || chord.functionType === 'Modal') {
        spokes[5].push(cand); // 10시 모달
      } else if (cand.type === 'slash') {
        spokes[3].push(cand); // 6시 분수
      } else if (chord.functionType === 'Tonic') {
        spokes[0].push(cand); // 12시 토닉
      } else if (chord.functionType === 'Subdominant') {
        spokes[1].push(cand); // 2시 서브도미
      } else if (chord.functionType === 'Dominant') {
        spokes[2].push(cand); // 4시 도미
      } else {
        spokes[0].push(cand);
      }
    });

    // Sort each spoke by Harmonic Complexity: Triad (Inner) -> 7th (Middle) -> Tension/Ext (Outer)
    const getChordComplexity = (id) => {
      if (!id) return 99;
      const isTriad = !id.includes('7') && !id.includes('9') && !id.includes('11') && !id.includes('13') && !id.includes('dim');
      const is7th = (id.includes('7') || id.includes('dim')) && !id.includes('9') && !id.includes('11') && !id.includes('13');
      if (isTriad) return 1; // 1차 안쪽 링
      if (is7th) return 2;   // 2차 중간 링
      return 3;             // 3차 바깥 링 (9th, 11th, 13th, altered)
    };

    const spokeAngles = [
      -Math.PI / 2,         // 12 o'clock (-90°)
      -Math.PI / 6,         // 2 o'clock (-30°)
      Math.PI / 6,          // 4 o'clock (30°)
      Math.PI / 2,          // 6 o'clock (90°)
      (5 * Math.PI) / 6,    // 8 o'clock (150°)
      (-5 * Math.PI) / 6    // 10 o'clock (210°)
    ];

    const radii = [90, 148, 206]; // Inner (Triad), Middle (7th), Outer (Tension)

    spokes.forEach((spokeCandidates, spokeIdx) => {
      const angle = spokeAngles[spokeIdx];
      
      // Sort candidates by complexity before taking top 3
      const sortedCandidates = [...spokeCandidates].sort((a, b) => getChordComplexity(a.id) - getChordComplexity(b.id));

      sortedCandidates.slice(0, 3).forEach((item, depthIdx) => {
        const chord = item.chord;
        const radius = radii[depthIdx];
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        const nodeEl = document.createElement('div');
        nodeEl.className = `radar-circle-node spoke-${spokeIdx}-node type-${item.type} function-${chord.functionType.toLowerCase()}`;
        nodeEl.style.left = `calc(50% + ${x}px)`;
        nodeEl.style.top = `calc(50% + ${y}px)`;

        nodeEl.innerHTML = `
          <div class="circle-node-sym">${chord.displayName}</div>
          <div class="circle-node-roman">${chord.roman}</div>
        `;

        nodeEl.addEventListener('mouseenter', () => {
          this.relationBar.innerHTML = `<span class="rel-tag-fn ${chord.functionType.toLowerCase()}">[${chord.functionType}]</span> <strong class="rel-highlight">${chord.displayName} (${chord.roman})</strong> : ${item.relation} <span class="rel-sub-desc">(${chord.functionDesc})</span>`;
          if (!audioEngine.isPlaying) {
            audioEngine.playConnectedPreview(prevChordData, chord);
            if (this.pianoViewer) this.pianoViewer.highlightChord(chord);
          }
        });

        nodeEl.addEventListener('mouseleave', () => {
          this.relationBar.innerHTML = '💡 6개 방사형 축의 원형 코드 노드에 마우스를 올리면 상세 화성 의미가 여기에 한 줄로 표시됩니다.';
          if (!audioEngine.isPlaying) {
            audioEngine.stopPreview();
            const activeChord = stateStore.getResolvedChordData(stateStore.activeStepIndex);
            if (activeChord && this.pianoViewer) this.pianoViewer.highlightChord(activeChord);
          }
        });

        nodeEl.addEventListener('click', (e) => {
          e.stopPropagation();
          this.activeRadarChordId = item.id;
          stateStore.insertChord(item.id);
        });

        this.nodesLayer.appendChild(nodeEl);
      });
    });
  }

  renderSatellites(chordData) {
    if (!chordData) {
      this.tensionsGrid.innerHTML = '<span class="empty-sat-msg">화음을 선택하세요</span>';
      this.inversionsGrid.innerHTML = '';
      this.substitutesGrid.innerHTML = '';
      return;
    }

    // 1. Tensions (3화음 ↔ 7화음 전환 포함)
    this.tensionsGrid.innerHTML = '';
    const tensions = chordData.tensions || [];
    if (tensions.length === 0) {
      this.tensionsGrid.innerHTML = '<span class="empty-sat-msg">기본 3화음/7화음</span>';
    } else {
      tensions.forEach(ten => {
        const btn = document.createElement('button');
        btn.className = `sat-orbit-btn tension ${ten.id === this.activeRadarChordId ? 'active' : ''}`;
        btn.innerHTML = `<span class="btn-sat-sym">${ten.id}</span> <span class="btn-sat-lbl">${ten.label}</span>`;
        btn.addEventListener('click', () => {
          this.activeRadarChordId = ten.id;
          stateStore.replaceActiveChord(ten.id);
        });
        this.tensionsGrid.appendChild(btn);
      });
    }

    // 2. Inversions (3화음 전위 포함)
    this.inversionsGrid.innerHTML = '';
    const inversions = chordData.inversions || [{ id: chordData.symbol, label: '기본형' }];
    inversions.forEach(inv => {
      const btn = document.createElement('button');
      btn.className = `sat-orbit-btn inversion ${inv.id === this.activeRadarChordId ? 'active' : ''}`;
      btn.innerHTML = `<span class="btn-sat-sym">${inv.id}</span> <span class="btn-sat-lbl">${inv.label}</span>`;
      btn.addEventListener('click', () => {
        this.activeRadarChordId = inv.id;
        stateStore.replaceActiveChord(inv.id);
      });
      this.inversionsGrid.appendChild(btn);
    });

    // 3. Substitutes
    this.substitutesGrid.innerHTML = '';
    const substitutes = chordData.substitutes || [];
    if (substitutes.length === 0) {
      this.substitutesGrid.innerHTML = '<span class="empty-sat-msg">대리 코드 없음</span>';
    } else {
      substitutes.forEach(subId => {
        const clean = subId.split(' ')[0];
        if (CHORD_DATABASE[clean]) {
          const btn = document.createElement('button');
          btn.className = 'sat-orbit-btn substitute';
          btn.innerHTML = `<span class="btn-sat-sym">${CHORD_DATABASE[clean].displayName}</span> <span class="btn-sat-lbl">${CHORD_DATABASE[clean].roman}</span>`;
          btn.addEventListener('click', () => {
            this.activeRadarChordId = clean;
            stateStore.replaceActiveChord(clean);
          });
          this.substitutesGrid.appendChild(btn);
        }
      });
    }
  }
}
