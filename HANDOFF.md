# 🚀 Harmoniq VST - Office Session Handover Document (Handoff)

**작성 일시**: 2026-08-19 08:30 (KST)  
**프로젝트 경로**: `/Users/inbm_mini/Documents/antigravity/코드진행`  
**현재 QA 상태**: 🏆 **100% PASS** (`test-suite.mjs` 7/7 전 항목 통과)

---

## 1. 📌 현재 프로젝트 상태 요약 (Current Milestone)

- **V4 All-in-One Rhythm & Piano-Roll Studio 완성**:
  1. **상단 좌측 (50%) - 6-Axis Harmonic Radar**:
     - 6개 축(토닉, 서브도미, 도미넌트, 분수/경과, 세컨더리, 모달차용) 3단계 동심원 계층 정렬 (3화음 ➔ 7th ➔ 텐션).
     - 중앙 검은 박스 제거 및 은은한 레이더망 복구, 12시 방향 노드 천장 잘림 없는 황금비율 여백 확보.
     - 우측 상단 6-AXIS HARMONY 컬러 범례 뱃지 완비.
  2. **상단 우측 (340px) - Dedicated Chord Inspector**:
     - 현재 선택 코드 로마숫자/기능 요약, 전위 칩, 텐션 칩, 대리코드 칩, **보이스 리딩 연결성 가이드** 완비.
     - 칩 호버 시 오디오 프리뷰 & 클릭 시 타임라인 즉시 치환.
  3. **하단 (50%) - 16-Beat DAW Piano-Roll Tracker**:
     - C3~G5 28개 세로 건반(C3/C4/C5 옥타브 라벨 표시)과 **높이 8px의 도톰한 직사각형 민트색 화음 막대 & 블루 베이스 막대** DAW 그래픽 완비.
     - **황금색 꼭지점 (2D Vertex)**: 각 코드 블록의 가로(X) & 세로(Y) 정중앙에 배치.
       - 좌우 드래그: 16비트 리듬 간격 스냅 및 박자 분할.
       - 상하 드래그: 0~100 인버전(기본형/1전위/2전위/텐션) 보이싱 실시간 변환 및 사운드 재생.
     - **피그마 1:1 `➕` 삽입 슬롯**: 코드 블록 사이사이 끼워넣기 및 끝단 `➕ NEW CHORD` 슬롯 탑재.
  4. **최하단 고정 트랜스포트 툴바**:
     - `▶ PLAY`, `■ STOP`, `BEATS (2/4/1)`, `BPM 90 슬라이더`, `↺ Undo`, `✕ Clear` 완벽 연동.
  5. **기존 뷰 보존**:
     - V1 Matrix, V2 Wheel, V3 Graph 기존 화면도 100% 정상 작동.

---

## 2. 🧪 QA 테스트 결과 매트릭스 (100% PASS)

| Test ID | Test Name | Result | Detail |
| :--- | :--- | :---: | :--- |
| **TC-01** | Local Dev Server Health | ✅ PASS | Python PID 86317 (port 8000) 정상 가동 |
| **TC-02** | All 11 JS Core Modules Syntax | ✅ PASS | 11개 JS 모듈 구문 에러 0건, 무결성 100% |
| **TC-03** | Harmonic Engine & Database | ✅ PASS | 40개 화음 DB & 6대 시그니처 프리셋 완벽 로드 |
| **TC-04** | StateStore 2D Vertex & Inversion | ✅ PASS | X축 16비트 스냅 & Y축 0~100 인버전 정합성 검증 |
| **TC-05** | Figma 1:1 CSS & Legacy Suppression | ✅ PASS | V4 100vh 풀스크린 및 하단 구버전 패널 완전 숨김 |
| **TC-06** | V4 Studio DOM Components | ✅ PASS | ➕ 슬롯, 보이스리딩, 2D 드래그, 트랜스포트 완비 |
| **TC-07** | 6-Axis Radar Complexity Hierarchy | ✅ PASS | 안쪽(3화음) ➔ 중간(7th) ➔ 바깥(텐션) 정렬 |

---

## 3. 🏢 사무실에서 이어서 작업하는 방법

### Step 1. 최신 코드 가져오기 (Office PC)
```bash
# 터미널 열고 작업 폴더로 이동
cd /path/to/코드진행

# 최신 커밋 땡겨받기
git pull origin main
```

### Step 2. 로컬 서버 켜고 브라우저 열기
```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속 후 Cmd + Shift + R
```

### Step 3. Antigravity에 전달할 프롬프트
사무실 Antigravity에 아래 한 줄만 복사해서 전달하면 모든 맥락을 완벽히 이어받습니다:
> **"HANDOFF.md 확인했어. 집에서 V4 Rhythm Studio 100% QA 통과한 상태이고, 여기서 인버전 튜닝 및 추가 사운드 고도화 작업 이어갈게."**

---

## 4. 📂 주요 파일 구조 및 역할

- `index.html`: 메인 VST 레이아웃 및 뷰 스위처 구조 (CSS v=5 캐시 버스팅 적용)
- `css/views.css`: V4 풀스크린 2단 레이아웃, 6-Axis 레이더, 도톰한 피아노롤 음표 바, 트랜스포트 바
- `js/viewTracker.js`: V4 일체형 스튜디오 (상단 레이더/인스펙터 + 하단 16비트 정중앙 꼭지점 피아노롤)
- `js/theoryEngine.js`: 40개 화음 데이터베이스 및 6대 프리셋, 세컨더리 도미넌트 우선순위
- `js/stateStore.js`: 2D 꼭지점(X: stepPositions, Y: contourPoints) 및 인버전 상태 관리
- `test-suite.mjs`: 자율 E2E 무결성 검증 테스트 스위트 (100% PASS 검증용)
- `figma_harmoniq_integrated_layout.svg`: 1280x800 기준 피그마 1:1 공식 벡터 디자인 도면
