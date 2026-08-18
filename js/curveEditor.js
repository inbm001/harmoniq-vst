/**
 * Harmonic Contour Curve Visualizer & Controller
 * 1:1 Pixel Exact Rendering (Zero Distortion, Perfect Circles, Ultra-Crisp Glow)
 */

import { getVoicingByContour } from './contourEngine.js';

export class CurveEditor {
  constructor(containerElement, onContourChange) {
    this.container = containerElement;
    this.onContourChange = onContourChange;
    this.points = []; // Array of levels: 0~100
    this.isDragging = false;
    this.activePointIndex = -1;

    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="curve-editor-wrapper">
        <div class="curve-header">
          <div class="curve-title-box">
            <span class="curve-icon">📈</span>
            <span class="curve-title">CONTOUR CURVE</span>
            <span class="curve-sub">보이싱 높이 및 인버전 곡선 흐름</span>
          </div>
          <div class="curve-presets">
            <button class="btn-curve-shape" data-shape="flat" title="기본 1옥타브 밀집">─ Flat</button>
            <button class="btn-curve-shape" data-shape="asc" title="점점 고조되는 상승 빌드업">↗ Ascend</button>
            <button class="btn-curve-shape" data-shape="desc" title="차분하게 가라앉는 하행">↘ Descend</button>
            <button class="btn-curve-shape" data-shape="arch" title="중간에서 클라이맥스를 찍는 아치형">⌒ Arch</button>
            <button class="btn-curve-shape" data-shape="wave" title="물결치는 역동적 웨이브">〰 Wave</button>
          </div>
        </div>
        <div class="curve-canvas-box">
          <svg class="curve-svg">
            <defs>
              <linearGradient id="curveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35"/>
                <stop offset="100%" stop-color="#0284c7" stop-opacity="0.0"/>
              </linearGradient>
            </defs>
            <path class="curve-area" d="" fill="url(#curveGradient)"></path>
            <path class="curve-line" d="" fill="none" stroke="#38bdf8" stroke-width="2.5"></path>
          </svg>
          <!-- 1:1 Pixel Exact HTML Nodes (Never Distorted) -->
          <div class="curve-nodes-layer"></div>
        </div>
      </div>
    `;

    this.canvasBox = this.container.querySelector('.curve-canvas-box');
    this.svg = this.container.querySelector('.curve-svg');
    this.linePath = this.container.querySelector('.curve-line');
    this.areaPath = this.container.querySelector('.curve-area');
    this.nodesLayer = this.container.querySelector('.curve-nodes-layer');

    this.bindEvents();

    // Auto re-render on window resize to maintain 1:1 crispness
    window.addEventListener('resize', () => {
      this.renderCurve();
    });
  }

  bindEvents() {
    const presetBtns = this.container.querySelectorAll('.btn-curve-shape');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const shape = btn.dataset.shape;
        this.applyShape(shape);
      });
    });

    window.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        this.activePointIndex = -1;
      }
    });

    this.canvasBox.addEventListener('mousemove', (e) => {
      if (!this.isDragging || this.activePointIndex < 0) return;
      const rect = this.canvasBox.getBoundingClientRect();
      const relativeY = (e.clientY - rect.top) / rect.height;
      const clampedY = Math.max(0.12, Math.min(0.88, relativeY));
      
      const level = Math.round((1 - clampedY) * 100);
      this.points[this.activePointIndex] = level;

      this.renderCurve();
      if (this.onContourChange) {
        this.onContourChange(this.activePointIndex, level, true);
      }
    });
  }

  syncWithProgression(progressionLength) {
    if (this.points.length !== progressionLength) {
      const newPoints = [];
      for (let i = 0; i < progressionLength; i++) {
        newPoints.push(this.points[i] !== undefined ? this.points[i] : 45);
      }
      this.points = newPoints;
    }
    this.renderCurve();
  }

  applyShape(shape) {
    const len = this.points.length;
    if (len === 0) return;

    for (let i = 0; i < len; i++) {
      const t = len > 1 ? i / (len - 1) : 0.5;
      if (shape === 'flat') {
        this.points[i] = 40;
      } else if (shape === 'asc') {
        this.points[i] = Math.round(25 + t * 65);
      } else if (shape === 'desc') {
        this.points[i] = Math.round(90 - t * 65);
      } else if (shape === 'arch') {
        this.points[i] = Math.round(30 + Math.sin(t * Math.PI) * 60);
      } else if (shape === 'wave') {
        this.points[i] = Math.round(50 + Math.sin(t * Math.PI * 2) * 35);
      }
    }

    this.renderCurve();
    if (this.onContourChange) {
      for (let i = 0; i < len; i++) {
        this.onContourChange(i, this.points[i], i === 0);
      }
    }
  }

  renderCurve() {
    const len = this.points.length;
    this.nodesLayer.innerHTML = '';

    if (len === 0) {
      this.linePath.setAttribute('d', '');
      this.areaPath.setAttribute('d', '');
      return;
    }

    const rect = this.canvasBox.getBoundingClientRect();
    const width = rect.width || 800;
    const height = rect.height || 52;

    const coords = [];
    const paddingX = 40;
    const paddingY = 12;

    for (let i = 0; i < len; i++) {
      const x = len === 1 ? width / 2 : paddingX + (i / (len - 1)) * (width - paddingX * 2);
      const level = this.points[i];
      const y = height - paddingY - (level / 100) * (height - paddingY * 2);
      coords.push({ x, y, level, index: i });
    }

    // Build Exact 1:1 Smooth Bézier Path
    let lineD = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const cx = (p0.x + p1.x) / 2;
      lineD += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    this.linePath.setAttribute('d', lineD);

    const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`;
    this.areaPath.setAttribute('d', areaD);

    // Render Ultra-Crisp 1:1 HTML Knobs + Badges
    coords.forEach(pt => {
      const nodeWrapper = document.createElement('div');
      nodeWrapper.className = 'curve-interactive-node';
      nodeWrapper.style.left = `${pt.x}px`;
      nodeWrapper.style.top = `${pt.y}px`;

      const invText = pt.level < 25 ? 'Low' : (pt.level < 50 ? 'Mid' : (pt.level < 75 ? 'High' : 'Peak'));

      nodeWrapper.innerHTML = `
        <div class="node-badge-tag">
          <span class="badge-num">[${pt.index + 1}]</span>
          <span class="badge-inv">${invText}</span>
        </div>
        <div class="node-knob-circle"></div>
      `;

      nodeWrapper.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        this.isDragging = true;
        this.activePointIndex = pt.index;
      });

      this.nodesLayer.appendChild(nodeWrapper);
    });
  }

  getContourLevel(index) {
    return this.points[index] !== undefined ? this.points[index] : 45;
  }
}
