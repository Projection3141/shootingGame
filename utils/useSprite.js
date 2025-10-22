/** utils/useSprite.js */

/** 기능: 생성 / 이동 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Animated } from "react-native";
import { getFrames, frameInterval } from "./frames";

/** 내부 유틸 */
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/** 스프라이트 훅 */
export function useSprite({ type, size, initialPos, moveCfg = {} }) {

  const MAX_STEP = moveCfg.maxStep ?? 8;   /** 한 스텝 최대 px (기본 8) */
  const DURATION = moveCfg.duration ?? 50; /** 한 스텝 애니 시간(ms) */

  /** 위치 */
  const [basePos, setBasePos] = useState(initialPos);            /** 논리 좌표 */
  const basePosRef = useRef(initialPos);              /** 최신 좌표 보관용 ref */
  useEffect(() => { basePosRef.current = basePos; }, [basePos]); /** 항상 최신화 */

  const position = useRef(new Animated.ValueXY(initialPos)).current;  /** 화면 좌표 */

  /** 상태 */
  const [state, setState] = useState("idle");
  const [frameIndex, setFrameIndex] = useState(0);
  const [visible, setVisible] = useState(true);             /** 화면 표시 여부 */ 


  /** move 프레임 집합 */
  const moveFrames = useMemo(() => getFrames(type, "move") || [], [type]);
  const frames = moveFrames;


  /** 진행중 플래그 + 대기 방향 */
  const movingRef = useRef(false);                 /** 현재 한 스텝 애니 진행중 */
  const pendingDirRef = useRef({ dx: 0, dy: 0 });  /** 최신 입력 방향(큐) */

  /** 루프 on/off */
  const [playing, setPlaying] = useState(false);
  const setPlayingSafe = (on) => { setPlaying(on); setState(on ? "move" : "idle"); };


 /** 프레임 루프: playingRef=true일 때만 진행 */
  useEffect(() => {
    if (!playing || frames.length <= 1) return;

    let i = frameIndex;    /** 인덱스 유지 → 깜빡임 방지 */
    
    const iv = setInterval(() => {
      i = (i + 1) % frames.length;
      setFrameIndex(i);
    }, frameInterval("move"));

    return () => clearInterval(iv);
  }, [playing, frames.length]);

  /** 1스텝 애니메이션 */
  const animateStep = (dxRaw, dyRaw, containerW, containerH) => {
    const cur = basePosRef.current;

    /** /** 벡터 길이 클램프: 너무 큰 입력도 MAX_STEP로 제한 */
    const len = Math.hypot(dxRaw, dyRaw);
    const k = len > 0 ? Math.min(1, MAX_STEP / len) : 0;
    const dx = dxRaw * k;
    const dy = dyRaw * k;

    const nx = clamp(cur.x + dx, 0, Math.max(0, containerW - size));
    const ny = clamp(cur.y + dy, 0, Math.max(0, containerH - size));

    if (nx === cur.x && ny === cur.y) {
      movingRef.current = false;
      /** 다음 벡터 없으면 정지 */
      const { dx: ndx, dy: ndy } = pendingDirRef.current;
      if (ndx === 0 && ndy === 0) setPlayingSafe(false);
      return;
    }

    /** 진행 시작 시에만 재생 */
    if (!playing) setPlayingSafe(true);

    setBasePos({ x: nx, y: ny });
    movingRef.current = true;

    Animated.timing(position, {
      toValue: { x: nx, y: ny },
      duration: DURATION,
      useNativeDriver: false,
    }).start(() => {
      movingRef.current = false;

      /** 완료 후 최신 벡터로 다음 스텝 이어가기 */
      const { dx: ndx, dy: ndy } = pendingDirRef.current;
      if (ndx !== 0 || ndy !== 0) {
        animateStep(ndx, ndy, containerW, containerH);
      } else {
        setPlayingSafe(false);
      }
    });
  };

  /** 연속 입력(joystick 이동) */
  const moveBy = (dx, dy, containerW, containerH) => {
    if (containerW == null || containerH == null) return;

    pendingDirRef.current = { dx, dy };

    /** 진행중이 아니면 즉시 1스텝 시작 */
    if (!movingRef.current && (dx !== 0 || dy !== 0)) {
      animateStep(dx, dy, containerW, containerH);
    }
  };

  /** 정지(joystick 종료 시 호출) */
  const stopMove = () => {
    pendingDirRef.current = { dx: 0, dy: 0 };  /** 진행중 스텝 마치고 종료 */

    /** 강제 정지 */
    // position.stopAnimation(() => { movingRef.current = false; setState("idle"); });
  };

  /** 타겟 추적(적 AI) */
  const moveToChar = (tx, ty, cw, ch) => {
    if (typeof tx !== "number" || typeof ty !== "number" || cw == null || ch == null) return;
    
    const cur = basePosRef.current;
    const vx = tx - cur.x;
    const vy = ty - cur.y;

    /** 타겟까지의 방향 단위벡터 × MAX_STEP */
    const L = Math.hypot(vx, vy) || 1;
    const dx = (vx / L) * MAX_STEP;
    const dy = (vy / L) * MAX_STEP;

    pendingDirRef.current = { dx, dy };
    if (!movingRef.current) animateStep(dx, dy, cw, ch);
  };


  /** 행동(임시) */
  const playOnceMove = () => {
    if (!moveFrames.length) return;

    setPlaying(true);

    const ms = frameInterval("move") * Math.max(1, moveFrames.length);
    const t = setTimeout(() => setState("idle"), ms);

    return () => clearTimeout(t);
  };
  const attack = () => { playOnceMove(); };
  const hit = () => { playOnceMove(); };
  const kill = () => setVisible(false);   /** 소멸 */

  
  return {
    /** 렌더/상태 */
    visible, position, basePos, size,
    state, setState, frameIndex, frames,
    /** 이동 */
    moveBy, moveToChar, stopMove,
    /** 액션 */
    attack, hit, kill,
  };
}

/** 충돌(AABB) */
export const isCollide = (a, b) => {
  return !(
    a.x + a.size < b.x ||
    b.x + b.size < a.x ||
    a.y + a.size < b.y ||
    b.y + b.size < a.y
  );
};
