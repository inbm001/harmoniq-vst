/**
 * View V3: Modular Node Wire Progression Graph (Max/MSP & Blueprint Style)
 * Dynamic Drag-Cable Wiring, Functional Branch Popovers & Context Inspector
 */

import { CHORD_DATABASE, getInsertCandidates, getStartCandidates } from './theoryEngine.js';
import { stateStore } from './stateStore.js';
import { audioEngine } from './audioEngine.js';

export class ViewGraph {
  constructor(containerElement, pianoViewer) {
    this.container = containerElement;
    this.pianoViewer = pianoViewer;
    this.nodes = [];
    this.draggedNode = null;
    this.dragOffset = { x: 0, y: 0 };

    this.draggingWire = null;
    this.activePopover = null;
    this.justDroppedWire = false;
    this.currentBranchMode = 'triad'; // 'triad' | '7th'

    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="graph-view-layout">
        <div class="graph-stage-header">
          <div class="graph-title-box">
            <span class="graph-icon">🪢</span>
            <span class="graph-title">MODULAR NODE WIRE GRAPH</span>
            <span class="graph-sub">노드 우측 [●] 단자를 드래그하여 와이어로 연결하거나 [➕]로 다양한 화성 브랜치를 확장하세요</span>
          </div>
          <div class="graph-tools">
            <div class="graph-chord-mode-toggle">
              <button class="btn-mode-tab active" data-mode="triad">3화음</button>
              <button class="btn-mode-tab" data-mode="7th">7th/텐션</button>
            </div>
            <button class="btn-graph-tool" id="btn-graph-align">⊞ 자동 정렬</button>
            <button class="btn-graph-tool accent" id="btn-graph-add-branch">➕ 화음 추가</button>
          </div>
        </div>

        <div class="graph-canvas-viewport">
          <svg class="graph-wires-svg">
            <defs>
              <linearGradient id="wireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2dd4bf"/>
                <stop offset="100%" stop-color="#60a5fa"/>
              </linearGradient>
              <linearGradient id="wireDragGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#fbbf24"/>
                <stop offset="100%" stop-color="#fb7185"/>
              </linearGradient>
            </defs>
            <g class="wires-layer"></g>
            <path class="wire-temp-drag" d="" fill="none" stroke="url(#wireDragGrad)" stroke-width="3.5" stroke-dasharray="4 2" style="display:none;"></path>
          </svg>
          <div class="graph-nodes-layer"></div>
          <div class="graph-overlay-layer"></div>
        </div>
      </div>
    `;

    this.viewport = this.container.querySelector('.graph-canvas-viewport');
    this.wiresLayer = this.container.querySelector('.wires-layer');
    this.wireTempDrag = this.container.querySelector('.wire-temp-drag');
    this.nodesLayer = this.container.querySelector('.graph-nodes-layer');
    this.overlayLayer = this.container.querySelector('.graph-overlay-layer');

    this.bindEvents();
    this.syncFromState();
  }

  bindEvents() {
    // Mode toggle in topbar
    this.container.querySelectorAll('.btn-mode-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this.container.querySelectorAll('.btn-mode-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentBranchMode = btn.dataset.mode;
      });
    });

    this.container.querySelector('#btn-graph-align').addEventListener('click', () => {
      this.autoAlignNodes();
    });

    this.container.querySelector('#btn-graph-add-branch').addEventListener('click', (e) => {
      const activeIdx = stateStore.activeStepIndex;
      const currentChord = stateStore.progression[activeIdx] || 'C';
      this.showBranchPopover(currentChord, activeIdx + 1, e.clientX, e.clientY);
    });

    // Double click empty canvas to quick-spawn chord
    this.viewport.addEventListener('dblclick', (e) => {
      if (e.target === this.viewport || e.target.classList.contains('graph-wires-svg')) {
        this.showQuickSpawner(e.clientX, e.clientY);
      }
    });

    // Global dismiss popovers on click (Ignore if just dropped wire)
    window.addEventListener('click', (e) => {
      if (this.justDroppedWire) return;
      if (!e.target.closest('.node-branch-popover') && !e.target.closest('.node-btn-branch') && !e.target.closest('.node-context-menu') && !e.target.closest('.node-btn-more')) {
        this.closePopovers();
      }
    });

    stateStore.subscribe((event, data) => {
      if (event === 'progression_change' || event === 'selection_change' || event === 'view_change') {
        this.syncFromState();
      } else if (event === 'insert_slot_change' && stateStore.currentView === 'v3') {
        this.handleInsertSlot(data);
      }
    });

    window.addEventListener('resize', () => {
      this.renderWires();
    });

    // Mousemove for Node Dragging & Wire Dragging
    window.addEventListener('mousemove', (e) => {
      const rect = this.viewport.getBoundingClientRect();

      // 1. Dragging Node Card
      if (this.draggedNode) {
        const x = Math.max(10, Math.min(rect.width - 150, e.clientX - rect.left - this.dragOffset.x));
        const y = Math.max(10, Math.min(rect.height - 90, e.clientY - rect.top - this.dragOffset.y));

        this.draggedNode.data.x = x;
        this.draggedNode.data.y = y;
        this.draggedNode.el.style.left = `${x}px`;
        this.draggedNode.el.style.top = `${y}px`;

        this.renderWires();
      }

      // 2. Dragging Output Cable Wire
      if (this.draggingWire) {
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const x1 = this.draggingWire.startX;
        const y1 = this.draggingWire.startY;
        const dx = Math.max(40, Math.abs(mouseX - x1) * 0.5);

        const pathData = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${mouseX - dx} ${mouseY}, ${mouseX} ${mouseY}`;
        this.wireTempDrag.setAttribute('d', pathData);
        this.wireTempDrag.style.display = 'block';
      }
    });

    // Mouseup for ending Node Drag / Wire Drop
    window.addEventListener('mouseup', (e) => {
      this.draggedNode = null;

      if (this.draggingWire) {
        const wireData = this.draggingWire;
        this.draggingWire = null;
        this.wireTempDrag.style.display = 'none';

        // Set drop protection flag to avoid instant click dismissal
        this.justDroppedWire = true;
        setTimeout(() => { this.justDroppedWire = false; }, 200);

        // Open branch chord palette at mouse position
        this.showBranchPopover(wireData.chordId, wireData.stepIndex + 1, e.clientX, e.clientY);
      }
    });
  }

  syncFromState() {
    const progression = stateStore.progression;
    this.nodes = [];

    const rect = this.viewport ? this.viewport.getBoundingClientRect() : { width: 800, height: 300 };
    const width = rect.width > 200 ? rect.width : 800;
    const height = rect.height > 150 ? rect.height : 260;

    const count = progression.length;
    const nodeWidth = 140;
    const startX = 30;
    const startY = Math.max(20, height / 2 - 45);

    const availableWidth = width - startX - nodeWidth - 30;
    const gapX = count > 1 ? Math.min(180, Math.max(150, availableWidth / (count - 1))) : 180;

    progression.forEach((chordId, idx) => {
      const waveOffset = (idx % 2 === 1) ? 25 : -25;
      const yPos = Math.max(15, Math.min(height - 100, startY + waveOffset));

      this.nodes.push({
        stepIndex: idx,
        chordId: chordId,
        x: startX + idx * gapX,
        y: yPos
      });
    });

    this.renderNodes();
    this.renderWires();
  }

  handleInsertSlot(slotIndex) {
    if (this.nodes.length === 0) {
      this.showQuickSpawner(window.innerWidth / 2, 200);
      return;
    }

    const targetNodeIdx = Math.max(0, slotIndex - 1);
    const targetNode = this.nodes[targetNodeIdx] || this.nodes[0];
    const prevChordId = targetNode.chordId;

    const rect = this.viewport.getBoundingClientRect();
    const posX = rect.left + targetNode.x + 150;
    const posY = rect.top + targetNode.y - 10;

    this.showBranchPopover(prevChordId, slotIndex, posX, posY);
  }

  autoAlignNodes() {
    this.syncFromState();
  }

  renderNodes() {
    this.nodesLayer.innerHTML = '';

    this.nodes.forEach((nodeData) => {
      const chord = CHORD_DATABASE[nodeData.chordId];
      if (!chord) return;

      const isSelected = nodeData.stepIndex === stateStore.activeStepIndex;

      const nodeEl = document.createElement('div');
      nodeEl.className = `modular-graph-node function-${chord.functionType.toLowerCase()} ${isSelected ? 'selected' : ''}`;
      nodeEl.style.left = `${nodeData.x}px`;
      nodeEl.style.top = `${nodeData.y}px`;

      nodeEl.innerHTML = `
        <div class="node-port in" title="Input Port (입력)"></div>
        <div class="node-port out" title="Output Port: 드래그하여 다음 화음 케이블 연결"></div>
        <div class="node-card-header">
          <span class="node-step-tag">[${nodeData.stepIndex + 1}]</span>
          <span class="node-fn-tag tag-${chord.functionType.toLowerCase()}">${chord.functionType}</span>
        </div>
        <div class="node-card-body">
          <span class="node-chord-sym">${chord.displayName}</span>
          <span class="node-chord-roman">${chord.roman}</span>
        </div>
        <div class="node-card-footer">
          <span class="node-voicing-preview">${chord.voicing.map(v => v.replace(/\d/, '')).join('·')}</span>
          <div class="node-action-btns">
            <button class="node-btn-branch" title="이 화음에서 분기할 코드 팔레트 열기">➕</button>
            <button class="node-btn-more" title="전위 / 텐션 / 대리코드 변환 메뉴">⚙</button>
            <button class="node-btn-remove" title="이 코드 삭제">✕</button>
          </div>
        </div>
      `;

      // 1. Click & Drag mousedown on node card
      nodeEl.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.classList.contains('node-port')) return;
        this.draggedNode = { el: nodeEl, data: nodeData };
        this.dragOffset.x = e.clientX - nodeEl.getBoundingClientRect().left;
        this.dragOffset.y = e.clientY - nodeEl.getBoundingClientRect().top;
        
        stateStore.setActiveStep(nodeData.stepIndex);
        stateStore.previewActiveChord();
      });

      // 2. Out Port Cable Dragging
      const outPort = nodeEl.querySelector('.node-port.out');
      outPort.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        const rect = this.viewport.getBoundingClientRect();
        this.draggingWire = {
          stepIndex: nodeData.stepIndex,
          chordId: nodeData.chordId,
          startX: nodeData.x + 140,
          startY: nodeData.y + 42
        };
      });

      // 3. Branch Popover Button
      nodeEl.querySelector('.node-btn-branch').addEventListener('click', (e) => {
        e.stopPropagation();
        const btnRect = e.target.getBoundingClientRect();
        this.showBranchPopover(nodeData.chordId, nodeData.stepIndex + 1, btnRect.right + 10, btnRect.top - 20);
      });

      // 4. More Options (Context Menu)
      nodeEl.querySelector('.node-btn-more').addEventListener('click', (e) => {
        e.stopPropagation();
        const btnRect = e.target.getBoundingClientRect();
        this.showContextMenu(nodeData.chordId, nodeData.stepIndex, btnRect.left, btnRect.bottom + 5);
      });

      // Right Click Context Menu on Node
      nodeEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.showContextMenu(nodeData.chordId, nodeData.stepIndex, e.clientX, e.clientY);
      });

      // 5. Remove button
      nodeEl.querySelector('.node-btn-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        stateStore.removeStep(nodeData.stepIndex);
      });

      this.nodesLayer.appendChild(nodeEl);
    });
  }

  renderWires() {
    this.wiresLayer.innerHTML = '';
    if (this.nodes.length < 2) return;

    for (let i = 0; i < this.nodes.length - 1; i++) {
      const src = this.nodes[i];
      const dst = this.nodes[i + 1];

      const x1 = src.x + 140; // node width
      const y1 = src.y + 42;  // node height / 2
      const x2 = dst.x;
      const y2 = dst.y + 42;

      const dx = Math.abs(x2 - x1) * 0.5;
      const pathData = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pathData);
      path.setAttribute('class', 'modular-cable-wire');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'url(#wireGrad)');
      path.setAttribute('stroke-width', '3');
      path.setAttribute('stroke-linecap', 'round');

      this.wiresLayer.appendChild(path);
    }
  }

  closePopovers() {
    this.overlayLayer.innerHTML = '';
    this.activePopover = null;
  }

  /**
   * Show Functional Branch Explorer Popover (Supports Triad & 7th Modes)
   */
  showBranchPopover(currentChordId, insertIndex, clientX, clientY, forcedMode = null) {
    this.closePopovers();

    const currentChord = CHORD_DATABASE[currentChordId];
    const isBaseTriad = currentChord ? (!currentChordId.includes('7') && !currentChordId.includes('9') && !currentChordId.includes('11') && !currentChordId.includes('13')) : false;
    let mode = forcedMode || this.currentBranchMode || (isBaseTriad ? 'triad' : '7th');

    const candidates = getInsertCandidates(currentChordId, null, mode);
    if (!candidates || candidates.length === 0) return;

    const popover = document.createElement('div');
    popover.className = 'node-branch-popover';

    const fromName = currentChord ? currentChord.displayName : currentChordId;

    popover.innerHTML = `
      <div class="popover-header">
        <div class="pop-title-group">
          <span class="pop-title">⚡ NEXT BRANCHES</span>
          <span class="pop-sub">From [${fromName}]</span>
        </div>
        <div class="pop-mode-tabs">
          <button class="pop-btn-mode ${mode === 'triad' ? 'active' : ''}" data-target-mode="triad">3화음</button>
          <button class="pop-btn-mode ${mode === '7th' ? 'active' : ''}" data-target-mode="7th">7th/텐션</button>
        </div>
      </div>
      <div class="popover-scroll-body">
        <div class="branch-chords-grid">
          ${candidates.map(c => {
            const chordData = c.chord || CHORD_DATABASE[c.id] || {};
            const sym = chordData.displayName || c.id;
            const fn = chordData.functionType || (c.type === 'secondary' ? 'Secondary' : c.type === 'modal' ? 'Modal' : 'Tonic');
            const roman = chordData.roman || '';
            const desc = c.relation || chordData.functionDesc || '';
            return `
              <div class="branch-chord-card function-${fn.toLowerCase()}" data-id="${c.id}">
                <div class="chip-top">
                  <span class="chip-sym">${sym}</span>
                  <span class="chip-fn tag-${fn.toLowerCase()}">${fn}</span>
                </div>
                <div class="chip-bot">
                  <span class="chip-roman">${roman}</span>
                  <span class="chip-desc" title="${desc}">${desc.slice(0, 16)}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Mode switch tabs inside popover
    popover.querySelectorAll('.pop-btn-mode').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextMode = btn.dataset.targetMode;
        this.currentBranchMode = nextMode;
        this.showBranchPopover(currentChordId, insertIndex, clientX, clientY, nextMode);
      });
    });

    // Position calculation
    const rect = this.viewport.getBoundingClientRect();
    let posX = Math.max(10, Math.min(rect.width - 290, clientX - rect.left));
    let posY = Math.max(10, Math.min(rect.height - 260, clientY - rect.top));

    popover.style.left = `${posX}px`;
    popover.style.top = `${posY}px`;

    // Audio preview on hover & Click to insert
    popover.querySelectorAll('.branch-chord-card').forEach(card => {
      const chordId = card.dataset.id;
      const targetChord = CHORD_DATABASE[chordId];

      card.addEventListener('mouseenter', () => {
        if (targetChord && targetChord.voicing) {
          audioEngine.playChord(targetChord.voicing, targetChord.bassNote, 0.4);
        }
      });

      card.addEventListener('click', (e) => {
        e.stopPropagation();
        stateStore.insertChord(chordId, insertIndex);
        this.closePopovers();
      });
    });

    this.overlayLayer.appendChild(popover);
    this.activePopover = popover;
  }

  /**
   * Show Node Context Menu (Inversion, Tension, Substitute, Remove)
   */
  showContextMenu(chordId, stepIndex, clientX, clientY) {
    this.closePopovers();
    const chord = CHORD_DATABASE[chordId];
    if (!chord) return;

    const menu = document.createElement('div');
    menu.className = 'node-context-menu';

    let tensionsHtml = '';
    if (chord.tensions && chord.tensions.length > 0) {
      tensionsHtml = `
        <div class="ctx-group-title">⚡ TENSION EXTENSION</div>
        <div class="ctx-buttons-row">
          ${chord.tensions.map(t => `<button class="ctx-item-btn" data-action="tension" data-id="${t.id}">${t.label}</button>`).join('')}
        </div>
      `;
    }

    let inversionsHtml = '';
    if (chord.inversions && chord.inversions.length > 0) {
      inversionsHtml = `
        <div class="ctx-group-title">🔄 INVERSIONS</div>
        <div class="ctx-buttons-row">
          ${chord.inversions.map(inv => `<button class="ctx-item-btn" data-action="inversion" data-id="${inv.id}">${inv.label}</button>`).join('')}
        </div>
      `;
    }

    let subsHtml = '';
    if (chord.substitutes && chord.substitutes.length > 0) {
      subsHtml = `
        <div class="ctx-group-title">🔀 HARMONIC SUBSTITUTES</div>
        <div class="ctx-buttons-row">
          ${chord.substitutes.map(sub => `<button class="ctx-item-btn" data-action="substitute" data-name="${sub}">${sub}</button>`).join('')}
        </div>
      `;
    }

    menu.innerHTML = `
      <div class="ctx-header">
        <span class="ctx-name">${chord.displayName}</span>
        <span class="ctx-roman">${chord.roman}</span>
      </div>
      <div class="ctx-body">
        ${tensionsHtml}
        ${inversionsHtml}
        ${subsHtml}
        <div class="ctx-divider"></div>
        <button class="ctx-action-danger" data-action="delete">✕ 이 코드 삭제</button>
      </div>
    `;

    const rect = this.viewport.getBoundingClientRect();
    let posX = Math.max(10, Math.min(rect.width - 200, clientX - rect.left));
    let posY = Math.max(10, Math.min(rect.height - 220, clientY - rect.top));

    menu.style.left = `${posX}px`;
    menu.style.top = `${posY}px`;

    menu.querySelectorAll('.ctx-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.dataset.action;
        const targetId = btn.dataset.id;
        if (targetId && CHORD_DATABASE[targetId]) {
          stateStore.replaceStep(stepIndex, targetId);
        }
        this.closePopovers();
      });
    });

    menu.querySelector('.ctx-action-danger').addEventListener('click', (e) => {
      e.stopPropagation();
      stateStore.removeStep(stepIndex);
      this.closePopovers();
    });

    this.overlayLayer.appendChild(menu);
    this.activePopover = menu;
  }

  /**
   * Quick Spawner for Empty Canvas (Double Click) - Supports Triad & 7th
   */
  showQuickSpawner(clientX, clientY, forcedMode = null) {
    this.closePopovers();

    let mode = forcedMode || this.currentBranchMode || 'triad';
    const startChords = getStartCandidates(mode);

    const spawner = document.createElement('div');
    spawner.className = 'node-branch-popover quick-spawner';
    spawner.innerHTML = `
      <div class="popover-header">
        <div class="pop-title-group">
          <span class="pop-title">✨ QUICK CHORD SPAWN</span>
          <span class="pop-sub">C Ionian (${mode === 'triad' ? '3화음' : '7th'})</span>
        </div>
        <div class="pop-mode-tabs">
          <button class="pop-btn-mode ${mode === 'triad' ? 'active' : ''}" data-target-mode="triad">3화음</button>
          <button class="pop-btn-mode ${mode === '7th' ? 'active' : ''}" data-target-mode="7th">7th/텐션</button>
        </div>
      </div>
      <div class="popover-scroll-body">
        <div class="branch-chords-grid">
          ${startChords.map(c => {
            const chordData = c.chord || CHORD_DATABASE[c.id] || {};
            const sym = chordData.displayName || c.id;
            const fn = chordData.functionType || (c.type === 'secondary' ? 'Secondary' : c.type === 'modal' ? 'Modal' : 'Tonic');
            const roman = chordData.roman || '';
            const desc = c.relation || chordData.functionDesc || '';
            return `
              <div class="branch-chord-card function-${fn.toLowerCase()}" data-id="${c.id}">
                <div class="chip-top">
                  <span class="chip-sym">${sym}</span>
                  <span class="chip-fn tag-${fn.toLowerCase()}">${fn}</span>
                </div>
                <div class="chip-bot">
                  <span class="chip-roman">${roman}</span>
                  <span class="chip-desc" title="${desc}">${desc.slice(0, 16)}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Mode switch tabs
    spawner.querySelectorAll('.pop-btn-mode').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextMode = btn.dataset.targetMode;
        this.currentBranchMode = nextMode;
        this.showQuickSpawner(clientX, clientY, nextMode);
      });
    });

    const rect = this.viewport.getBoundingClientRect();
    let posX = Math.max(10, Math.min(rect.width - 290, clientX - rect.left));
    let posY = Math.max(10, Math.min(rect.height - 240, clientY - rect.top));

    spawner.style.left = `${posX}px`;
    spawner.style.top = `${posY}px`;

    spawner.querySelectorAll('.branch-chord-card').forEach(card => {
      const chordId = card.dataset.id;
      const targetChord = CHORD_DATABASE[chordId];

      card.addEventListener('mouseenter', () => {
        if (targetChord && targetChord.voicing) {
          audioEngine.playChord(targetChord.voicing, targetChord.bassNote, 0.4);
        }
      });

      card.addEventListener('click', (e) => {
        e.stopPropagation();
        stateStore.insertChord(chordId);
        this.closePopovers();
      });
    });

    this.overlayLayer.appendChild(spawner);
    this.activePopover = spawner;
  }
}
