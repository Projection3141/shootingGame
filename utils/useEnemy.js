/** utils/useEnemy.js */

import { useEffect, useRef, useState } from "react";
import { useSprite } from "./useSprite";

export function useEnemy({ size, initialPos, charPos, container, speed, tickMs }) {
  /** 스프라이트 기본 기능 */
  const enemy = useSprite({ type: "enemy", size, initialPos, moveCfg: { maxStep: speed, duration: 50 } });

  /** 추적 on/off */
  const [chasing, setChasing] = useState(false);          /** true일 때 moveToChar 루프 가동 */

  /** 타이머/상태 ref */
  const aiRef = useRef({ live: false, timer: null });

  /** 추적 루프 */
  useEffect(() => {
    /** /** 조건: 추적 on + 컨테이너 유효 */
    if (!chasing) return;
    if (container?.width == null || container?.height == null) return;

    /** 시작 */
    aiRef.current.live = true;

    const loop = () => {
      if (!aiRef.current.live) return;
      enemy.moveToChar(charPos?.x, charPos?.y, container.width, container.height);
      aiRef.current.timer = setTimeout(loop, tickMs);
    };
    aiRef.current.timer = setTimeout(loop, tickMs);

    /** 정리 */
    return () => {
      aiRef.current.live = false;
      if (aiRef.current.timer) clearTimeout(aiRef.current.timer);
      aiRef.current.timer = null;
    };
  }, [chasing, charPos?.x, charPos?.y, container?.width, container?.height]);

  /** 공개 API : 추적, 정지, 소멸 */
  const startChasing = () => {
    aiRef.current.live = true;
    setChasing(true);
  };
  const stopChasing = () => {
    aiRef.current.live = false;
    if (aiRef.current.timer) clearTimeout(aiRef.current.timer);
    aiRef.current.timer = null;
    setChasing(false);
  };
  const extinctEnemy = () => {
    stopChasing();
    enemy.kill();                 /** useSprite 내부에서 visible=false 처리 */
  };

  return {
    ...enemy,
    chasing,
    startChasing,
    stopChasing,
    extinctEnemy,
  };
}

/** 사용자가 원한 이름 제공(권장은 useEnemy지만, 둘 다 제공) */
export const createEnemy = (props) => useEnemy(props);
