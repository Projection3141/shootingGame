# 프로젝트 개요 (폴더/파일 역할 요약)

각 폴더와 주요 파일 정리

---

## 루트
- [App.js](App.js) — 앱 진입점, UI 최상단 구성 ([`App`](App.js))
- [AppLayout.js](AppLayout.js) — 전체 레이아웃(상단바/콘텐츠/하단바) ([`AppLayout`](AppLayout.js))
- [AppProviders.js](AppProviders.js) — 전역 Provider 합성 (`CollectionProvider`, `GoldProvider`, `BgmProvider`) ([`AppProviders`](AppProviders.js))
- [index.js](index.js) — Expo 루트 등록 ([index.js](index.js))
- [package.json](package.json) — 의존성/스크립트

---

## app/
주요 앱 전용 UI/네이티브 연동 코드 보관.

- app/components/
  - [app/components/enemyActor.js](app/components/enemyActor.js) — RN 레이어에서 적을 관리하는 컴포넌트. 훅 순서 고정, 프레임 선로딩, 충돌 감지 및 소멸 통지 ([`EnemyActor`](app/components/enemyActor.js))
  - [app/components/PixiStage.js](app/components/PixiStage.js) — WebView 안의 PIXI를 제어하는 래퍼(boot/resize/postMessage API). ([`PixiStage`](app/components/PixiStage.js))
- app/pixi/
  - [app/pixi/index.html](app/pixi/index.html) — WebView 내에서 PIXI.js를 실행하는 HTML/스크립트(렌더링 + 충돌 감지 브릿지)

---

## utils/
게임 로직/입력/프레임 관련 유틸 모음.

- [utils/useSprite.js](utils/useSprite.js) — 스프라이트 훅: 위치/애니/이동 관리 및 충돌 유틸 ([`useSprite`](utils/useSprite.js), [`isCollide`](utils/useSprite.js))
- [utils/useEnemy.js](utils/useEnemy.js) — 적 전용 훅: `useSprite` 기반 AI 추적 루프 제공 ([`useEnemy`](utils/useEnemy.js), `createEnemy`)
- [utils/usePreloadFrames.js](utils/usePreloadFrames.js) — 로컬 require 이미지 프레임을 미리 디코딩/캐시하여 깜빡임 완화 ([`usePreloadFrames`](utils/usePreloadFrames.js))
- [utils/joystick.js](utils/joystick.js) — 드래그 조이스틱 오버레이(입력 → onTick 콜백) ([`JoystickOverlay`](utils/joystick.js))
- [utils/frames.js](utils/frames.js) — 상태별 프레임 정의 및 간격 제공 ([`getFrames`](utils/frames.js), [`frameInterval`](utils/frames.js))
- [utils/index.js](utils/index.js) — 범용 유틸: `getRank`, `roll1to100`, `getImageUri`, `HIDDEN_URI` (참조: [utils/index.js](utils/index.js))

---

## screens/
화면별 컴포넌트(각 화면은 BGM 호출/화면 구성 담당).

- [screens/StartScreen.js](screens/StartScreen.js) — 시작 화면, 시작 BGM 재생 ([`StartScreen`](screens/StartScreen.js))
- [screens/MainScreen.js](screens/MainScreen.js) — 메인 메뉴, BGM 재생 및 네비 액션 ([`MainScreen`](screens/MainScreen.js))
- [screens/GameScreen.js](screens/GameScreen.js) — 게임 화면 (캐릭터/적 관리, 조이스틱 입력, 프레임 선로딩) ([`GameScreen`](screens/GameScreen.js))
- [screens/ShopScreen.js](screens/ShopScreen.js) — 상점(골드 충전, 뽑기 로직) ([`ShopScreen`](screens/ShopScreen.js))
- [screens/CollectionScreen.js](screens/CollectionScreen.js) — 도감 표시(컬렉션 데이터 사용) ([`CollectionScreen`](screens/CollectionScreen.js))

---

## context/
전역 상태 관리(AsyncStorage와 연동된 Provider들).

- [context/BgmContext.js](context/BgmContext.js) — BGM 재생 제어: `BgmProvider`, `useBgm` ([`BgmProvider`](context/BgmContext.js), [`useBgm`](context/BgmContext.js))
- [context/CollectionContext.js](context/CollectionContext.js) — 도감 상태 저장/복원/해제: `CollectionProvider`, `useCollection` ([`CollectionProvider`](context/CollectionContext.js), [`useCollection`](context/CollectionContext.js))
- [context/GoldContext.js](context/GoldContext.js) — 영구 저장되는 골드 상태: `GoldProvider`, `useGold` ([`GoldProvider`](context/GoldContext.js), [`useGold`](context/GoldContext.js))

---

## data/
- [data/collectionData.json](data/collectionData.json) — 기본 도감 데이터(100개). 앱 초기화/리셋 시 사용.

---

## 기타 (expo-av 폴더)
- `expo-av/` — 별도 테스트/샘플 앱. 루트와 유사한 구조로 Expo 샘플을 포함.

---

## 주요 상호작용 흐름 (요약)
- 화면 전환/레이아웃: [AppLayout.js](AppLayout.js), [AppProviders.js](AppProviders.js)
- 게임 화면: [screens/GameScreen.js](screens/GameScreen.js) — `useSprite`/`useEnemy`/`usePreloadFrames`/`joystick` 사용
- PIXI 기반 오버레이(선택적): [app/components/PixiStage.js](app/components/PixiStage.js) + [app/pixi/index.html](app/pixi/index.html)
- 전역 상태: [context/BgmContext.js](context/BgmContext.js), [context/CollectionContext.js](context/CollectionContext.js), [context/GoldContext.js](context/GoldContext.js)

