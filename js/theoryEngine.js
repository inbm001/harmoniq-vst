/**
 * Music Theory Engine with Complete Triads, 7ths, and Advanced Neo-Soul Tensions
 * Key Center: C Major / C Ionian
 */

export const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

export const CHORD_DATABASE = {
  // ==========================================
  // --- 1. Pure Diatonic Triads (순수 3화음) ---
  // ==========================================
  'C': {
    symbol: 'C',
    displayName: 'C',
    roman: 'I',
    functionType: 'Tonic',
    functionDesc: '순수 으뜸 3화음 (안정과 귀결의 기본)',
    root: 'C',
    bassNote: 'C3',
    voicing: ['C4', 'E4', 'G4'],
    nextSuggestions: ['G', 'F', 'Am', 'Dm', 'Em', 'G/B', 'E7/G#', 'F/G'],
    inversions: [
      { id: 'C', label: '기본형' },
      { id: 'C/E', label: '1전위 (C/E)' },
      { id: 'C/G', label: '2전위 (C/G)' }
    ],
    tensions: [
      { id: 'Cadd9', label: 'add9' },
      { id: 'Cmaj7', label: 'maj7' },
      { id: 'Csus4', label: 'sus4' }
    ],
    substitutes: ['Am (vi 대리)', 'Em (iii 대리)']
  },
  'Dm': {
    symbol: 'Dm',
    displayName: 'Dm',
    roman: 'ii',
    functionType: 'Subdominant',
    functionDesc: '순수 2도 마이너 3화음 (부드러운 전개)',
    root: 'D',
    bassNote: 'D3',
    voicing: ['D4', 'F4', 'A4'],
    nextSuggestions: ['G', 'G7', 'F', 'Em', 'C'],
    inversions: [
      { id: 'Dm', label: '기본형' },
      { id: 'Dm/F', label: '1전위 (Dm/F)' }
    ],
    tensions: [
      { id: 'Dm7', label: '7th (Dm7)' },
      { id: 'Dm9', label: '9th (Dm9)' }
    ],
    substitutes: ['F (IV 대리)', 'F/G (도미넌트)']
  },
  'Em': {
    symbol: 'Em',
    displayName: 'Em',
    roman: 'iii',
    functionType: 'Tonic',
    functionDesc: '순수 3도 마이너 3화음 (서정적 토닉 대리)',
    root: 'E',
    bassNote: 'E3',
    voicing: ['E4', 'G4', 'B4'],
    nextSuggestions: ['Am', 'F', 'Dm', 'C'],
    inversions: [
      { id: 'Em', label: '기본형' },
      { id: 'Em/G', label: '1전위 (Em/G)' }
    ],
    tensions: [
      { id: 'Em7', label: '7th (Em7)' }
    ],
    substitutes: ['C (으뜸)', 'G/B (도미넌트)']
  },
  'F': {
    symbol: 'F',
    displayName: 'F',
    roman: 'IV',
    functionType: 'Subdominant',
    functionDesc: '순수 4도 서브도미넌트 3화음 (밝고 힘찬 확장)',
    root: 'F',
    bassNote: 'F3',
    voicing: ['F3', 'A3', 'C4'],
    nextSuggestions: ['G', 'G7', 'C', 'Em', 'Am', 'Fm'],
    inversions: [
      { id: 'F', label: '기본형' },
      { id: 'F/A', label: '1전위 (F/A)' },
      { id: 'F/C', label: '2전위 (F/C)' }
    ],
    tensions: [
      { id: 'Fadd9', label: 'add9' },
      { id: 'Fmaj7', label: 'maj7' }
    ],
    substitutes: ['Dm (ii 대리)', 'Fm (모달)']
  },
  'G': {
    symbol: 'G',
    displayName: 'G',
    roman: 'V',
    functionType: 'Dominant',
    functionDesc: '순수 5도 도미넌트 3화음 (C로 강하게 해결)',
    root: 'G',
    bassNote: 'G3',
    voicing: ['G3', 'B3', 'D4'],
    nextSuggestions: ['C', 'Am', 'C/E', 'Em'],
    inversions: [
      { id: 'G', label: '기본형' },
      { id: 'G/B', label: '1전위 (G/B)' }
    ],
    tensions: [
      { id: 'G7', label: '7th (G7)' },
      { id: 'G7sus4', label: 'sus4' }
    ],
    substitutes: ['G/B (카논)', 'F/G (팝 도미넌트)']
  },
  'Am': {
    symbol: 'Am',
    displayName: 'Am',
    roman: 'vi',
    functionType: 'Tonic',
    functionDesc: '순수 6도 나란한조 마이너 3화음 (아련한 감성)',
    root: 'A',
    bassNote: 'A3',
    voicing: ['A3', 'C4', 'E4'],
    nextSuggestions: ['Em', 'Dm', 'F', 'G', 'E7/G#'],
    inversions: [
      { id: 'Am', label: '기본형' },
      { id: 'Am/C', label: '1전위 (Am/C)' }
    ],
    tensions: [
      { id: 'Am7', label: '7th (Am7)' },
      { id: 'Am9', label: '9th (Am9)' }
    ],
    substitutes: ['C (I)', 'F (IV)']
  },
  'Fm': {
    symbol: 'Fm',
    displayName: 'Fm',
    roman: 'iv',
    functionType: 'Modal',
    functionDesc: '순수 4도 마이너 3화음 (모달 눈물샘 종지)',
    root: 'F',
    bassNote: 'F3',
    voicing: ['F3', 'Ab3', 'C4'],
    nextSuggestions: ['C', 'Em'],
    inversions: [{ id: 'Fm', label: '기본형' }],
    tensions: [{ id: 'Fm6', label: 'Fm6' }],
    substitutes: ['Ab', 'Fm6']
  },

  // ==========================================
  // --- 2. 7ths & Neo-Soul Tensions (고급 화음) ---
  // ==========================================
  'Cmaj7': {
    symbol: 'Cmaj7',
    displayName: 'Cmaj7',
    roman: 'Imaj7',
    functionType: 'Tonic',
    functionDesc: '세련되고 따뜻한 으뜸 7화음 (시티팝/R&B 기본)',
    root: 'C',
    bassNote: 'C3',
    voicing: ['C4', 'E4', 'G4', 'B4'],
    nextSuggestions: ['G/B', 'Dm7', 'Fmaj7', 'G7', 'Am7', 'F/G', 'E7/G#', 'Fm6', 'B7#9'],
    inversions: [
      { id: 'C', label: '3화음 (C)' },
      { id: 'Cmaj7', label: '기본형' },
      { id: 'Cmaj7/E', label: '1전위' }
    ],
    tensions: [
      { id: 'Cadd9', label: 'add9' },
      { id: 'Cmaj9', label: 'maj9' }
    ],
    substitutes: ['Am7', 'Em7']
  },
  'Cadd9': {
    symbol: 'Cadd9',
    displayName: 'Cadd9',
    roman: 'I(add9)',
    functionType: 'Tonic',
    functionDesc: '9음(D)이 더해져 맑고 서정적인 어쿠스틱 팝 울림',
    root: 'C',
    bassNote: 'C3',
    voicing: ['C4', 'E4', 'G4', 'D5'],
    nextSuggestions: ['G/B', 'Fmaj7', 'Am7', 'Dm7', 'F/G'],
    inversions: [{ id: 'C', label: '3화음' }, { id: 'Cadd9', label: '기본형' }],
    tensions: [{ id: 'Cmaj7', label: 'maj7' }, { id: 'Cmaj9', label: 'maj9' }],
    substitutes: ['Am7', 'Em7']
  },
  'Cmaj9': {
    symbol: 'Cmaj9',
    displayName: 'Cmaj9',
    roman: 'Imaj9',
    functionType: 'Tonic',
    functionDesc: '풍성한 9th 텐션의 네오소울/재즈 토닉 (E-G-B-D)',
    root: 'C',
    bassNote: 'C3',
    voicing: ['E4', 'G4', 'B4', 'D5'],
    nextSuggestions: ['Am9', 'Am7', 'Dm9', 'Fmaj9', 'E7/G#', 'B7#9', 'A7b13', 'F/G'],
    inversions: [{ id: 'C', label: '3화음' }, { id: 'Cmaj7', label: '7th' }, { id: 'Cmaj9', label: '기본형' }],
    tensions: [{ id: 'Cmaj7', label: 'maj7' }],
    substitutes: ['Am9', 'Em11']
  },
  'Dm7': {
    symbol: 'Dm7',
    displayName: 'Dm7',
    roman: 'ii7',
    functionType: 'Subdominant',
    functionDesc: '2-5-1 진행의 완벽한 시작점, 부드러운 전개',
    root: 'D',
    bassNote: 'D3',
    voicing: ['D4', 'F4', 'A4', 'C5'],
    nextSuggestions: ['G7', 'G13', 'F/G', 'Db7', 'Dbmaj7'],
    inversions: [
      { id: 'Dm', label: '3화음' },
      { id: 'Dm7', label: '기본형' },
      { id: 'Dm7/G', label: 'G 베이스' }
    ],
    tensions: [
      { id: 'Dm9', label: '9th (Dm9)' },
      { id: 'Dm11', label: '11th (Dm11)' }
    ],
    substitutes: ['Fmaj7', 'F/G']
  },
  'Dm9': {
    symbol: 'Dm9',
    displayName: 'Dm9',
    roman: 'ii9',
    functionType: 'Subdominant',
    functionDesc: '네오소울 시그니처 9th 코드 (F-A-C-E 그루브)',
    root: 'D',
    bassNote: 'D3',
    voicing: ['F4', 'A4', 'C5', 'E5'],
    nextSuggestions: ['G13', 'G7', 'F/G', 'Dbmaj7', 'Db7'],
    inversions: [{ id: 'Dm', label: '3화음' }, { id: 'Dm7', label: '7th' }, { id: 'Dm9', label: '기본형' }],
    tensions: [{ id: 'Dm11', label: '11th' }],
    substitutes: ['Fmaj9', 'F/G']
  },
  'Dm11': {
    symbol: 'Dm11',
    displayName: 'Dm11',
    roman: 'ii11',
    functionType: 'Subdominant',
    functionDesc: '4도 적층(Quartal)의 깊은 네오소울 오픈 보이싱',
    root: 'D',
    bassNote: 'D3',
    voicing: ['F4', 'C5', 'E5', 'G5'],
    nextSuggestions: ['G13', 'G7', 'Dbmaj7'],
    inversions: [{ id: 'Dm9', label: '9th' }, { id: 'Dm11', label: '기본형' }],
    tensions: [],
    substitutes: ['Fmaj7#11']
  },
  'Em7': {
    symbol: 'Em7',
    displayName: 'Em7',
    roman: 'iii7',
    functionType: 'Tonic',
    functionDesc: '애수 어린 토닉 대리, Am7으로의 연결 다리',
    root: 'E',
    bassNote: 'E3',
    voicing: ['E4', 'G4', 'B4', 'D5'],
    nextSuggestions: ['Am7', 'Ebdim7', 'A7b13', 'Dm7', 'Fm6'],
    inversions: [
      { id: 'Em', label: '3화음' },
      { id: 'Em7', label: '기본형' },
      { id: 'Em7/G', label: '1전위' }
    ],
    tensions: [
      { id: 'Em11', label: '11th (Em11)' }
    ],
    substitutes: ['Cmaj7', 'G/B']
  },
  'Em11': {
    symbol: 'Em11',
    displayName: 'Em11',
    roman: 'iii11',
    functionType: 'Tonic',
    functionDesc: '11음(A)이 들어간 몽환적인 딥 네오소울 3도 마이너',
    root: 'E',
    bassNote: 'E3',
    voicing: ['G4', 'D5', 'F#5', 'A5'],
    nextSuggestions: ['A7b13', 'A7/C#', 'Am9', 'Dm9'],
    inversions: [{ id: 'Em7', label: '7th' }, { id: 'Em11', label: '기본형' }],
    tensions: [],
    substitutes: ['Cmaj9']
  },
  'Fmaj7': {
    symbol: 'Fmaj7',
    displayName: 'Fmaj7',
    roman: 'IVmaj7',
    functionType: 'Subdominant',
    functionDesc: '감정이 고조되고 확장되는 서브도미넌트의 대표',
    root: 'F',
    bassNote: 'F3',
    voicing: ['F3', 'A3', 'C4', 'E4'],
    nextSuggestions: ['Em7', 'G7', 'G13', 'F/G', 'Fm6'],
    inversions: [
      { id: 'F', label: '3화음' },
      { id: 'Fmaj7', label: '기본형' }
    ],
    tensions: [
      { id: 'Fadd9', label: 'add9' },
      { id: 'Fmaj9', label: 'maj9' }
    ],
    substitutes: ['Dm7', 'Fm6']
  },
  'Fmaj9': {
    symbol: 'Fmaj9',
    displayName: 'Fmaj9',
    roman: 'IVmaj9',
    functionType: 'Subdominant',
    functionDesc: 'Tom Misch 스타일 네오소울/재즈 팝 서브도미넌트',
    root: 'F',
    bassNote: 'F3',
    voicing: ['A3', 'C4', 'E4', 'G4'],
    nextSuggestions: ['Em7', 'Em11', 'Ebdim7', 'G13'],
    inversions: [{ id: 'F', label: '3화음' }, { id: 'Fmaj9', label: '기본형' }],
    tensions: [{ id: 'Fmaj7', label: '7th' }],
    substitutes: ['Dm9']
  },
  'G7': {
    symbol: 'G7',
    displayName: 'G7',
    roman: 'V7',
    functionType: 'Dominant',
    functionDesc: '강한 긴장감을 유발하며 C(으뜸화음)로 완벽한 귀결',
    root: 'G',
    bassNote: 'G3',
    voicing: ['G3', 'B3', 'D4', 'F4'],
    nextSuggestions: ['Cmaj7', 'Cmaj9', 'C', 'Am7', 'Abmaj7'],
    inversions: [
      { id: 'G', label: '3화음' },
      { id: 'G7', label: '기본형' },
      { id: 'G7/B', label: '1전위' }
    ],
    tensions: [
      { id: 'G13', label: '13th (네오소울 팝)' },
      { id: 'G7sus4', label: 'sus4' }
    ],
    substitutes: ['F/G', 'Db7']
  },
  'G13': {
    symbol: 'G13',
    displayName: 'G13(sus4)',
    roman: 'V13',
    functionType: 'Dominant',
    functionDesc: '13음(E)이 추가된 세련되고 그루비한 네오소울 도미넌트',
    root: 'G',
    bassNote: 'G3',
    voicing: ['F3', 'A3', 'C4', 'E4'],
    nextSuggestions: ['Cmaj9', 'Cmaj7', 'Am9'],
    inversions: [{ id: 'G7', label: '7th' }, { id: 'G13', label: '기본형' }],
    tensions: [{ id: 'F/G', label: 'F/G' }],
    substitutes: ['Db7', 'F/G']
  },
  'G7sus4': {
    symbol: 'G7sus4',
    displayName: 'G7sus4',
    roman: 'V7sus4',
    functionType: 'Dominant',
    functionDesc: '도미넌트의 3음 대신 4음이 들어가 부유하며 C로 진행',
    root: 'G',
    bassNote: 'G3',
    voicing: ['G3', 'C4', 'D4', 'F4'],
    nextSuggestions: ['G7', 'G13', 'Cmaj7'],
    inversions: [{ id: 'G7sus4', label: '기본형' }],
    tensions: [{ id: 'G13', label: '13th' }],
    substitutes: ['F/G', 'Dm7/G']
  },
  'Am7': {
    symbol: 'Am7',
    displayName: 'Am7',
    roman: 'vi7',
    functionType: 'Tonic',
    functionDesc: 'C 메이저의 나란한조, 아련하고 서정적인 마이너 토닉',
    root: 'A',
    bassNote: 'A3',
    voicing: ['A3', 'C4', 'E4', 'G4'],
    nextSuggestions: ['Em7', 'Em11', 'Dm7', 'Dm9', 'Fmaj7', 'E7/G#', 'A7b13'],
    inversions: [
      { id: 'Am', label: '3화음' },
      { id: 'Am7', label: '기본형' }
    ],
    tensions: [
      { id: 'Am9', label: '9th' }
    ],
    substitutes: ['Cmaj7', 'Fmaj7']
  },
  'Am9': {
    symbol: 'Am9',
    displayName: 'Am9',
    roman: 'vi9',
    functionType: 'Tonic',
    functionDesc: 'B음이 추가되어 더 깊고 아련한 마이너 사운드',
    root: 'A',
    bassNote: 'A3',
    voicing: ['C4', 'E4', 'G4', 'B4'],
    nextSuggestions: ['Dm9', 'Dm11', 'Fmaj9'],
    inversions: [{ id: 'Am', label: '3화음' }, { id: 'Am9', label: '기본형' }],
    tensions: [{ id: 'Am7', label: '7th' }],
    substitutes: ['Cmaj9']
  },

  // ==========================================
  // --- 3. Slash & Passing Chords ---
  // ==========================================
  'G/B': {
    symbol: 'G/B',
    displayName: 'G/B',
    roman: 'V/3',
    functionType: 'Dominant',
    functionDesc: '베이스 C→B→A의 부드러운 스텝다운 캐논 진행 핵심',
    root: 'G',
    bassNote: 'B2',
    voicing: ['G3', 'D4', 'G4'],
    nextSuggestions: ['Am7', 'Am', 'C/E', 'Fmaj7'],
    inversions: [{ id: 'G', label: '3화음' }, { id: 'G/B', label: '기본형' }],
    tensions: [],
    substitutes: ['Em7', 'G7']
  },
  'C/E': {
    symbol: 'C/E',
    displayName: 'C/E',
    roman: 'I/3',
    functionType: 'Tonic',
    functionDesc: '베이스 D→E→F 또는 C→E→F의 자연스러운 베이스 상승선',
    root: 'C',
    bassNote: 'E3',
    voicing: ['G3', 'C4', 'E4'],
    nextSuggestions: ['Fmaj7', 'Dm7', 'Fm6'],
    inversions: [{ id: 'C', label: '3화음' }, { id: 'C/E', label: '기본형' }],
    tensions: [],
    substitutes: ['Em7', 'Cmaj7']
  },
  'F/G': {
    symbol: 'F/G',
    displayName: 'F/G',
    roman: 'IV/V',
    functionType: 'Dominant',
    functionDesc: 'G9sus4 효과를 내며 촌스럽지 않은 세련된 팝 도미넌트',
    root: 'F',
    bassNote: 'G3',
    voicing: ['F3', 'A3', 'C4'],
    nextSuggestions: ['Cmaj7', 'Cmaj9', 'Am7'],
    inversions: [{ id: 'F/G', label: '기본형' }],
    tensions: [{ id: 'G13', label: '13th' }],
    substitutes: ['G7', 'Dm7/G']
  },
  'Dm7/G': {
    symbol: 'Dm7/G',
    displayName: 'Dm7/G',
    roman: 'ii7/V',
    functionType: 'Dominant',
    functionDesc: 'G11 사운드를 내는 대표적인 시티팝/발라드 해결 코드',
    root: 'D',
    bassNote: 'G3',
    voicing: ['F3', 'A3', 'C4', 'D4'],
    nextSuggestions: ['Cmaj7', 'Cadd9', 'Am7'],
    inversions: [{ id: 'Dm7/G', label: '기본형' }],
    tensions: [{ id: 'F/G', label: 'F/G' }],
    substitutes: ['G7', 'F/G']
  },
  'Ebdim7': {
    symbol: 'Ebdim7',
    displayName: 'Ebdim7',
    roman: '#iiodim7',
    functionType: 'Dominant',
    functionDesc: 'Em7과 Dm9 사이(E → Eb → D)를 반음으로 잇는 네오소울 크로매틱 패싱',
    root: 'Eb',
    bassNote: 'Eb3',
    voicing: ['Eb3', 'Gb3', 'A3', 'C4'],
    nextSuggestions: ['Dm9', 'Dm7', 'Dm11'],
    inversions: [{ id: 'Ebdim7', label: '기본형' }],
    tensions: [],
    substitutes: ['B7/D#', 'G7']
  },

  // ==========================================
  // --- 4. Secondary Dominants & Hendrix Chords ---
  // ==========================================
  'E7/G#': {
    symbol: 'E7/G#',
    displayName: 'E7/G#',
    roman: 'V7/vi',
    functionType: 'Secondary',
    functionDesc: 'Am7(vi)으로 가기 위한 강력한 세컨더리 도미넌트 (G→G#→A)',
    root: 'E',
    bassNote: 'Ab2',
    voicing: ['E3', 'B3', 'D4', 'Ab4'],
    nextSuggestions: ['Am7', 'Am9', 'Fmaj7'],
    inversions: [{ id: 'E7/G#', label: '기본형' }],
    tensions: [],
    substitutes: ['Bb7']
  },
  'A7/C#': {
    symbol: 'A7/C#',
    displayName: 'A7/C#',
    roman: 'V7/ii',
    functionType: 'Secondary',
    functionDesc: 'Dm7(ii)으로 연결되는 화려한 세컨더리 도미넌트 (C→C#→D)',
    root: 'A',
    bassNote: 'Db3',
    voicing: ['A3', 'E4', 'G4', 'Db5'],
    nextSuggestions: ['Dm7', 'Dm9', 'Dm11'],
    inversions: [{ id: 'A7/C#', label: '기본형' }],
    tensions: [{ id: 'A7b13', label: 'b13' }],
    substitutes: ['Eb7']
  },
  'A7b13': {
    symbol: 'A7b13',
    displayName: 'A7(b13)',
    roman: 'V7(b13)/ii',
    functionType: 'Secondary',
    functionDesc: "b13(F음)이 더해져 D'Angelo 특유의 끈적한 그루브를 만드는 네오소울 세컨더리",
    root: 'A',
    bassNote: 'A2',
    voicing: ['G4', 'Db5', 'F5', 'A5'],
    nextSuggestions: ['Dm9', 'Dm11', 'Dm7'],
    inversions: [{ id: 'A7/C#', label: '기본' }, { id: 'A7b13', label: '기본형' }],
    tensions: [],
    substitutes: ['Eb7']
  },
  'B7#9': {
    symbol: 'B7#9',
    displayName: 'B7(#9)',
    roman: 'V7(#9)/iii',
    functionType: 'Secondary',
    functionDesc: '지미 헨드릭스/네오소울 시그니처 #9 불협화음 텐션 세컨더리',
    root: 'B',
    bassNote: 'B2',
    voicing: ['A3', 'Eb4', 'G4', 'D5'],
    nextSuggestions: ['Em11', 'Em7', 'Am9'],
    inversions: [{ id: 'B7#9', label: '기본형' }],
    tensions: [],
    substitutes: ['F7']
  },
  'D7': {
    symbol: 'D7',
    displayName: 'D7',
    roman: 'V7/V',
    functionType: 'Secondary',
    functionDesc: 'G7(V)으로 가는 도미넌트 오브 도미넌트(더블 도미넌트)',
    root: 'D',
    bassNote: 'D3',
    voicing: ['D3', 'F#3', 'A3', 'C4'],
    nextSuggestions: ['G7', 'G13', 'F/G'],
    inversions: [{ id: 'D7', label: '기본형' }],
    tensions: [],
    substitutes: ['Ab7']
  },

  // ==========================================
  // --- 5. Modal Interchange & Substitutes ---
  // ==========================================
  'Fm6': {
    symbol: 'Fm6',
    displayName: 'Fm6',
    roman: 'iv6',
    functionType: 'Modal',
    functionDesc: 'C 마이너에서 빌려온 마법의 눈물샘 자극 서브도미넌트 마이너',
    root: 'F',
    bassNote: 'F3',
    voicing: ['F3', 'Ab3', 'C4', 'D4'],
    nextSuggestions: ['Cmaj7', 'Cmaj9', 'Em7'],
    inversions: [{ id: 'Fm', label: '3화음' }, { id: 'Fm6', label: '기본형' }],
    tensions: [],
    substitutes: ['Abmaj7', 'Dbmaj7']
  },
  'Abmaj7': {
    symbol: 'Abmaj7',
    displayName: 'Abmaj7',
    roman: 'bVImaj7',
    functionType: 'Modal',
    functionDesc: '영화음악과 애니메이션 오프닝의 웅장한 모달 차용',
    root: 'Ab',
    bassNote: 'Ab2',
    voicing: ['Ab3', 'C4', 'Eb4', 'G4'],
    nextSuggestions: ['Bb7', 'Cmaj7', 'Cmaj9'],
    inversions: [{ id: 'Abmaj7', label: '기본형' }],
    tensions: [],
    substitutes: ['Fm7', 'Dbmaj7']
  },
  'Bb7': {
    symbol: 'Bb7',
    displayName: 'Bb7',
    roman: 'bVII7',
    functionType: 'Modal',
    functionDesc: '백도어(Backdoor) 도미넌트로 Cmaj7으로 멋지게 해결',
    root: 'Bb',
    bassNote: 'Bb2',
    voicing: ['Bb3', 'D4', 'F4', 'Ab4'],
    nextSuggestions: ['Cmaj7', 'Cmaj9'],
    inversions: [{ id: 'Bb7', label: '기본형' }],
    tensions: [],
    substitutes: ['G7', 'Fm6']
  },
  'Dbmaj7': {
    symbol: 'Dbmaj7',
    displayName: 'Dbmaj7',
    roman: 'subVmaj7',
    functionType: 'Modal',
    functionDesc: '크로매틱 반음 하행의 종착역, 환상적인 서브도미넌트 마이너 대리',
    root: 'Db',
    bassNote: 'Db3',
    voicing: ['F4', 'Ab4', 'C5', 'F5'],
    nextSuggestions: ['Cmaj9', 'Cmaj7'],
    inversions: [{ id: 'Dbmaj7', label: '기본형' }],
    tensions: [{ id: 'Db7', label: '7th' }],
    substitutes: ['Fm6', 'Dm9']
  },
  'Db7': {
    symbol: 'Db7',
    displayName: 'Db7',
    roman: 'subV7',
    functionType: 'Secondary',
    functionDesc: 'G7의 트라이톤 대리코드(반음 하행 Db→C 해결)',
    root: 'Db',
    bassNote: 'Db3',
    voicing: ['Db3', 'F3', 'Ab3', 'B3'],
    nextSuggestions: ['Cmaj7', 'Cmaj9'],
    inversions: [{ id: 'Db7', label: '기본형' }],
    tensions: [{ id: 'Dbmaj7', label: 'maj7' }],
    substitutes: ['G7']
  },
  'G7b9': {
    symbol: 'G7b9',
    displayName: 'G7(b9)',
    roman: 'V7(b9)',
    functionType: 'Dominant',
    functionDesc: '어둡고 극적인 긴장감을 주는 얼터드 도미넌트',
    root: 'G',
    bassNote: 'G3',
    voicing: ['G3', 'B3', 'D4', 'F4', 'Ab4'],
    nextSuggestions: ['Cmaj7', 'Cmaj9', 'Am7'],
    inversions: [{ id: 'G7b9', label: '기본형' }],
    tensions: [{ id: 'G13', label: '13th' }],
    substitutes: ['Db7']
  },
  'Cmaj7#11': {
    symbol: 'Cmaj7#11',
    displayName: 'Cmaj7(#11)',
    roman: 'Imaj7(#11)',
    functionType: 'Tonic',
    functionDesc: '신비롭고 몽환적인 리디안 모던 사운드',
    root: 'C',
    bassNote: 'C3',
    voicing: ['C4', 'E4', 'G4', 'B4', 'F#4'],
    nextSuggestions: ['Dm9', 'Fmaj7', 'Am9'],
    inversions: [{ id: 'Cmaj7#11', label: '기본형' }],
    tensions: [{ id: 'Cmaj9', label: 'maj9' }],
    substitutes: ['Em7', 'Am9']
  },
  'Fm7b5': {
    symbol: 'Fm7b5',
    displayName: 'Fm7(b5)',
    roman: 'ivø7',
    functionType: 'Modal',
    functionDesc: '감성적인 하프 디미니쉬 모달 차용',
    root: 'F',
    bassNote: 'F3',
    voicing: ['F3', 'Ab3', 'B3', 'Eb4'],
    nextSuggestions: ['Cmaj7', 'Cmaj9'],
    inversions: [{ id: 'Fm7b5', label: '기본형' }],
    tensions: [],
    substitutes: ['Db7']
  }
};

/**
 * Famous 6-Chord & Neo-Soul Progression Presets
 */
export const PRESETS = [
  {
    name: '👑 [J-Pop/가요] 6-Chord 왕도 캐논 진행',
    chords: ['Cmaj7', 'G/B', 'Am7', 'Em7', 'Fmaj7', 'G7']
  },
  {
    name: '🍷 [Neo-Soul] Tom Misch 크로매틱 반음 하행',
    chords: ['Fmaj9', 'Em7', 'Ebdim7', 'Dm9', 'Dbmaj7', 'Cmaj9']
  },
  {
    name: "🎷 [Neo-Soul] D'Angelo / Badu 13th 딥 루프",
    chords: ['Dm9', 'G13', 'Cmaj9', 'A7b13', 'Dm9', 'G13']
  },
  {
    name: '🌙 [Dark Neo-Soul] B7(#9) 헨드릭스 세컨더리',
    chords: ['Cmaj9', 'B7#9', 'Em11', 'A7b13', 'Dm9', 'Dbmaj7']
  },
  {
    name: '🎸 [Acoustic] 6-Chord 순수 3화음 진행',
    chords: ['C', 'G', 'Am', 'Em', 'F', 'G']
  },
  {
    name: '✨ [City Pop] 서브도미넌트 마이너 루프',
    chords: ['Fmaj7', 'G7', 'Em7', 'Am7', 'Dm7', 'F/G']
  }
];

export function getStartCandidates(chordMode = '7th') {
  if (chordMode === 'triad') {
    return [
      { id: 'C', chord: CHORD_DATABASE['C'], type: 'standard', relation: '순수 으뜸 3화음 (I)' },
      { id: 'Am', chord: CHORD_DATABASE['Am'], type: 'standard', relation: '나란한조 마이너 (vi)' },
      { id: 'Em', chord: CHORD_DATABASE['Em'], type: 'standard', relation: '3도 마이너 (iii)' },
      { id: 'F', chord: CHORD_DATABASE['F'], type: 'standard', relation: '서브도미넌트 (IV)' },
      { id: 'Dm', chord: CHORD_DATABASE['Dm'], type: 'standard', relation: '2도 마이너 (ii)' },
      { id: 'G', chord: CHORD_DATABASE['G'], type: 'standard', relation: '5도 도미넌트 (V)' },
      { id: 'G/B', chord: CHORD_DATABASE['G/B'], type: 'slash', relation: '카논 하행 분수 (V/3)' },
      { id: 'C/E', chord: CHORD_DATABASE['C/E'], type: 'slash', relation: '상승 분수 (I/3)' },
      { id: 'E7/G#', chord: CHORD_DATABASE['E7/G#'], type: 'secondary', relation: '세컨더리 (V7/vi)' },
      { id: 'Fm', chord: CHORD_DATABASE['Fm'], type: 'modal', relation: '단조 차용 (iv)' }
    ];
  }

  return [
    { id: 'Cmaj9', chord: CHORD_DATABASE['Cmaj9'], type: 'standard', relation: '네오소울 으뜸 9화음 (Imaj9)' },
    { id: 'Cmaj7', chord: CHORD_DATABASE['Cmaj7'], type: 'standard', relation: '으뜸 7화음 (Imaj7)' },
    { id: 'Am9', chord: CHORD_DATABASE['Am9'], type: 'standard', relation: '감성 마이너 9화음 (vi9)' },
    { id: 'Fmaj9', chord: CHORD_DATABASE['Fmaj9'], type: 'standard', relation: '네오소울 서브도미 (IVmaj9)' },
    { id: 'Dm9', chord: CHORD_DATABASE['Dm9'], type: 'standard', relation: '2-5-1 9th 서브도미 (ii9)' },
    { id: 'Dm11', chord: CHORD_DATABASE['Dm11'], type: 'standard', relation: '네오소울 11th (ii11)' },
    { id: 'G13', chord: CHORD_DATABASE['G13'], type: 'standard', relation: '네오소울 13th 도미넌트 (V13)' },
    { id: 'G7', chord: CHORD_DATABASE['G7'], type: 'standard', relation: '정통 도미넌트 긴장 (V7)' },
    { id: 'G/B', chord: CHORD_DATABASE['G/B'], type: 'slash', relation: '카논 하행 분수 (V/3)' },
    { id: 'Ebdim7', chord: CHORD_DATABASE['Ebdim7'], type: 'slash', relation: '크로매틱 반음 패싱' },
    { id: 'B7#9', chord: CHORD_DATABASE['B7#9'], type: 'secondary', relation: '지미 헨드릭스 #9 세컨더리' },
    { id: 'A7b13', chord: CHORD_DATABASE['A7b13'], type: 'secondary', relation: "D'Angelo b13 세컨더리" },
    { id: 'Dbmaj7', chord: CHORD_DATABASE['Dbmaj7'], type: 'modal', relation: '크로매틱 종착역 subVmaj7' },
    { id: 'Fm6', chord: CHORD_DATABASE['Fm6'], type: 'modal', relation: '눈물샘 단조 차용 (iv6)' }
  ];
}

export function getInsertCandidates(prevChordId, nextChordId, chordMode = '7th') {
  if (!prevChordId && !nextChordId) {
    return getStartCandidates(chordMode);
  }

  const results = [];
  const added = new Set();

  const addCandidate = (id, type, relation) => {
    if (CHORD_DATABASE[id] && !added.has(id)) {
      results.push({
        id,
        chord: CHORD_DATABASE[id],
        type,
        relation
      });
      added.add(id);
    }
  };

  // Followup Suggestions
  if (prevChordId && CHORD_DATABASE[prevChordId]) {
    const list = CHORD_DATABASE[prevChordId].nextSuggestions || [];
    list.forEach(id => {
      if (CHORD_DATABASE[id]) {
        const type = id.includes('/') ? 'slash' : (['E7/G#', 'A7/C#', 'A7b13', 'B7#9', 'D7', 'Db7'].includes(id) ? 'secondary' : (['Fm', 'Fm6', 'Abmaj7', 'Bb7', 'Dbmaj7'].includes(id) ? 'modal' : 'standard'));
        addCandidate(id, type, CHORD_DATABASE[id].functionDesc);
      }
    });
  }

  // Prepend & Passing
  if (nextChordId) {
    if (nextChordId.startsWith('Am')) {
      addCandidate('E7/G#', 'secondary', 'vi(Am)로 강하게 이끄는 세컨더리 도미넌트 (V7/vi)');
    } else if (nextChordId.startsWith('Dm')) {
      addCandidate('A7/C#', 'secondary', 'ii(Dm)로 이끄는 세컨더리 도미넌트 (V7/ii)');
      addCandidate('A7b13', 'secondary', '네오소울 b13 세컨더리 (V7b13/ii)');
    } else if (nextChordId.startsWith('Em')) {
      addCandidate('B7#9', 'secondary', 'iii(Em)로 이끄는 #9 세컨더리 (V7#9/iii)');
    } else if (nextChordId.startsWith('C')) {
      addCandidate('G13', 'standard', '네오소울 13th 도미넌트 귀결');
      addCandidate('G7', 'standard', '으뜸음 완벽 귀결 (V7 ➔ I)');
      addCandidate('Dbmaj7', 'modal', '크로매틱 서브도미넌트 해결');
    }
  }

  const fillers = chordMode === 'triad'
    ? ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'G/B', 'C/E', 'E7/G#', 'Fm', 'Abmaj7', 'Bb7']
    : ['Cmaj9', 'Cmaj7', 'Dm9', 'Dm11', 'Em11', 'Fmaj9', 'G13', 'G7', 'A7b13', 'B7#9', 'Ebdim7', 'Dbmaj7', 'G/B', 'F/G', 'Fm6'];

  fillers.forEach(id => {
    if (!added.has(id) && CHORD_DATABASE[id]) {
      const type = id.includes('/') ? 'slash' : (['E7/G#', 'A7/C#', 'A7b13', 'B7#9', 'D7', 'Db7'].includes(id) ? 'secondary' : (['Fm', 'Fm6', 'Abmaj7', 'Bb7', 'Dbmaj7'].includes(id) ? 'modal' : 'standard'));
      addCandidate(id, type, CHORD_DATABASE[id].functionDesc);
    }
  });

  return results;
}
