/**
 * Global State Store for Harmoniq VST Multi-View Engine
 */

import { CHORD_DATABASE, PRESETS } from './theoryEngine.js';
import { audioEngine } from './audioEngine.js';
import { getVoicingByContour } from './contourEngine.js';

class StateStore {
  constructor() {
    this.progression = ['Cmaj7', 'G/B', 'Am7', 'Em7', 'Fmaj7', 'G7'];
    this.activeStepIndex = 0;
    this.insertIndex = 6;
    this.contourPoints = [50, 50, 50, 50, 50, 50]; // Y: 0~100 (Center = 50)
    this.stepPositions = [0, 2, 4, 6, 8, 10]; // X: Beat start positions
    this.stepDurations = [2, 2, 2, 2, 2, 2]; // Duration in beats
    this.currentView = 'v4';
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Compatibility Aliases for ViewTracker & Wheel
  setContourPoint(index, level) {
    this.setContourLevel(index, level, false);
  }

  replaceChord(index, newChordId) {
    if (index >= 0 && index < this.progression.length) {
      this.activeStepIndex = index;
      this.replaceActiveChord(newChordId);
    }
  }

  emit(event, data) {
    this.listeners.forEach(fn => fn(event, data, this));
  }

  notify(eventType, data) {
    this.listeners.forEach(fn => fn(eventType, data, this));
  }

  setStepPositionBeat(stepIndex, targetBeat) {
    if (stepIndex <= 0 || stepIndex >= this.progression.length) return;
    
    // Snap to 0.25 (1/16th note) or 0.5 (8th note)
    const snappedBeat = Math.round(targetBeat * 2) / 2;
    const minBeat = (this.stepPositions[stepIndex - 1] || 0) + 0.5;
    const maxBeat = (this.stepPositions[stepIndex + 1] || 16) - 0.5;

    const clampedBeat = Math.max(minBeat, Math.min(maxBeat, snappedBeat));
    this.stepPositions[stepIndex] = clampedBeat;

    // Recalculate durations based on vertex X positions
    for (let i = 0; i < this.progression.length; i++) {
      const nextPos = this.stepPositions[i + 1] !== undefined ? this.stepPositions[i + 1] : (this.stepPositions[i] + 2);
      this.stepDurations[i] = Math.max(0.5, nextPos - this.stepPositions[i]);
    }

    this.notify('duration_change', { stepIndex, beat: clampedBeat });
  }

  setStepDuration(stepIndex, beats) {
    if (stepIndex >= 0 && stepIndex < this.stepDurations.length) {
      this.stepDurations[stepIndex] = Math.max(0.5, Math.min(8, beats));
      this.notify('duration_change', { stepIndex, beats: this.stepDurations[stepIndex] });
    }
  }

  setView(viewId) {
    this.currentView = viewId;
    this.notify('view_change', viewId);
  }

  setInsertSlot(slotIndex) {
    this.insertIndex = Math.max(0, Math.min(slotIndex, this.progression.length));
    this.notify('insert_slot_change', this.insertIndex);
  }

  setProgression(newProgression) {
    this.progression = [...newProgression];
    while (this.contourPoints.length < this.progression.length) {
      this.contourPoints.push(45);
    }
    if (this.contourPoints.length > this.progression.length) {
      this.contourPoints = this.contourPoints.slice(0, this.progression.length);
    }
    if (this.activeStepIndex >= this.progression.length) {
      this.activeStepIndex = Math.max(0, this.progression.length - 1);
    }
    this.insertIndex = this.progression.length;
    this.notify('progression_change', this.progression);
  }

  insertChord(chordId, targetIndex = null) {
    const idx = targetIndex !== null ? targetIndex : this.insertIndex;
    this.progression.splice(idx, 0, chordId);
    this.contourPoints.splice(idx, 0, 45);
    this.activeStepIndex = idx;
    this.insertIndex = idx + 1;
    this.notify('progression_change', this.progression);
    this.previewActiveChord();
  }

  replaceActiveChord(newChordId) {
    if (this.activeStepIndex < 0 || this.activeStepIndex >= this.progression.length) return;
    this.progression[this.activeStepIndex] = newChordId;
    this.notify('progression_change', this.progression);
    this.previewActiveChord();
  }

  removeStep(index) {
    if (index < 0 || index >= this.progression.length) return;
    this.progression.splice(index, 1);
    this.contourPoints.splice(index, 1);
    if (this.progression.length === 0) {
      this.activeStepIndex = -1;
      this.insertIndex = 0;
    } else {
      this.activeStepIndex = Math.min(this.activeStepIndex, this.progression.length - 1);
      this.insertIndex = Math.min(this.insertIndex, this.progression.length);
    }
    this.notify('progression_change', this.progression);
    if (this.activeStepIndex >= 0) {
      this.previewActiveChord();
    }
  }

  setActiveStep(index) {
    if (index < 0 || index >= this.progression.length) return;
    this.activeStepIndex = index;
    this.insertIndex = index + 1;
    this.notify('selection_change', index);
    this.previewActiveChord();
  }

  setContourLevel(index, level, triggerAudio = true) {
    if (index < 0 || index >= this.contourPoints.length) return;
    this.contourPoints[index] = level;
    this.notify('contour_change', { index, level });
    if (triggerAudio) {
      this.previewStepChord(index);
    }
  }

  getResolvedChordData(index) {
    if (index < 0 || index >= this.progression.length) return null;
    const chordId = this.progression[index];
    const baseChord = CHORD_DATABASE[chordId];
    if (!baseChord) return null;
    const level = this.contourPoints[index] !== undefined ? this.contourPoints[index] : 45;
    const dynamicVoicing = getVoicingByContour(baseChord, level);
    return { ...baseChord, voicing: dynamicVoicing, contourLevel: level, stepIndex: index };
  }

  previewStepChord(index) {
    const chordData = this.getResolvedChordData(index);
    if (!chordData) return;
    audioEngine.playChord(chordData, null, false, null, true);
    this.notify('chord_played', chordData);
  }

  previewActiveChord() {
    if (this.activeStepIndex >= 0) {
      this.previewStepChord(this.activeStepIndex);
    }
  }

  loadPreset(presetIdx) {
    const preset = PRESETS[presetIdx];
    if (!preset) return;
    this.progression = [...preset.chords];
    this.contourPoints = this.progression.map(() => 45);
    this.activeStepIndex = 0;
    this.insertIndex = this.progression.length;
    this.notify('progression_change', this.progression);
    this.previewActiveChord();
  }
}

export const stateStore = new StateStore();
