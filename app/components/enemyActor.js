/** components/EnemyActor.jsx */
/** 목적: Hook 순서 고정(충돌 후에도 안전) + 프레임 선로딩 + 깜빡임 완화(defaultSource) */
import React, { useEffect } from "react";
import { Animated } from "react-native";
import { useEnemy } from "../../utils/useEnemy";
import { isCollide } from "../../utils/useSprite";
import usePreloadFrames from "../../utils/usePreloadFrames";

export default function EnemyActor({ id, initialPos, char, container, onExtinct, speed, tickMs }) {
  /** 1) 항상 같은 순서/개수로 Hook 호출 (조건문 X) */
  const enemy = useEnemy({
    size: 50,
    initialPos,
    charPos: char.basePos,
    container,
    speed,
    tickMs,
  });

  /** 2) 프레임 선로딩(첫 표시/교체 시 깜빡임 완화) */
  usePreloadFrames(enemy.frames);

  /** 3) 컨테이너 준비되면 추적 시작(조건부 실행이지만 Hook 자체는 항상 호출) */
  useEffect(() => {
    if (container.width && container.height) enemy.startChasing();
    /** 정리는 useEnemy 내부에서 수행됨 */
  }, [container.width, container.height]);

  /** 4) 충돌 시 추적 중지 + 소멸 */
  useEffect(() => {
    const collide = isCollide(
      { x: char.basePos.x, y: char.basePos.y, size: char.size },
      { x: enemy.basePos.x, y: enemy.basePos.y, size: enemy.size }
    );
    if (collide) {
      enemy.stopChasing();
      enemy.extinctEnemy();
    }
  }, [char.basePos, enemy.basePos]);

  /** 5) 소멸되면 상위에 통지 (목록에서 제거) */
  useEffect(() => {
    if (!enemy.visible) onExtinct(id);
  }, [enemy.visible]);

  /** 6) 렌더 조건 분기(모든 Hook 호출 후) */
  if (!enemy.visible) return null;

  /** 7) 프레임 유효성 가드 + defaultSource로 첫 프레임 고정 */
  const hasFrames = Array.isArray(enemy.frames) && enemy.frames.length > 0;

  return (
    <Animated.View style={[{ position: "absolute", zIndex: 1 }, enemy.position.getLayout()]}>
      {hasFrames ? (
        <Animated.Image
          /** 첫 로딩 순간 깜빡임 방지용 기본 프레임 */
          defaultSource={enemy.frames[0]}
          source={enemy.frames[enemy.frameIndex] ?? enemy.frames[0]}
          style={{ width: enemy.size, height: enemy.size, opacity: 0.95 }}
          fadeDuration={0}                       /** 안드로이드 페이드 제거 */
          progressiveRenderingEnabled={false}    /** 점진 렌더 끔 */
        />
      ) : (
        /** 프레임 경로 문제 등 실패 시에도 "생성됨"을 확인할 수 있는 Fallback 박스 */
        <Animated.View style={{ width: enemy.size, height: enemy.size, backgroundColor: "#ff6699", opacity: 0.8 }} />
      )}
    </Animated.View>
  );
}
