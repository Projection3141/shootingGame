/** utils/joystick.js */
/** 드래그 조이스틱 오버레이(반투명 큰 원 + 작은 원, 지속 이동 콜백) */
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

/** 공용 유틸: 드래그 벡터를 반경으로 클램프 */
const clampVector = (dx, dy, R) => {
  const len = Math.hypot(dx, dy);
  if (len === 0) return { kx: 0, ky: 0, len: 0 };
  const scale = Math.min(1, R / len);
  return { kx: dx * scale, ky: dy * scale, len };
};

/**
 * JoystickOverlay
 * props:
 *  - onTick(mx, my): TICK마다 호출되는 이동량(px/틱)
 *  - outerR=80, innerR=40, dead=12, tickMs=80, speed=12
 *  - visible=true  (필요 시 숨김)
 *  - colors: { outerBg, outerBorder, innerBg, innerBorder }
 */
export function JoystickOverlay({
  onTick,
  onStop,
  outerR = 80,
  innerR = 40,
  dead = 12,
  tickMs = 80,
  speed = 12,
  visible = true,
  colors = {
    outerBg: "rgba(255,255,255,0.1)",
    outerBorder: "rgba(255,255,255,0.25)",
    innerBg: "rgba(255,255,255,0.25)",
    innerBorder: "rgba(255,255,255,0.35)",
  },
}) {
  /** 내부 상태: 원점/현재 / 활성 */
  const [joy, setJoy] = useState({ active: false, ox: 0, oy: 0, cx: 0, cy: 0 });
  const joyRef = useRef(joy);
  useEffect(() => { joyRef.current = joy; }, [joy]);

  /** 루프 타이머 */
  const timerRef = useRef(null);

  /** 이동 루프: 활성 중 매 tickMs마다 onTick 호출 */
  const startLoop = () => {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => {
      const j = joyRef.current;
      if (!j.active) return;

      const { kx, ky, len } = clampVector(j.cx - j.ox, j.cy - j.oy, outerR);
      if (len < dead) return;

      /** 단위 벡터 → 속도(px/틱) 적용 */
      const clen = Math.hypot(kx, ky) || 1;
      const nx = kx / clen, ny = ky / clen;
      const mx = nx * speed, my = ny * speed;

      onTick && onTick(mx, my); /** /** 부모가 실제 이동 수행 */
    }, tickMs);
  };
  const stopLoop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };
  useEffect(() => () => stopLoop(), []);

  /** 터치 핸들러 */
  const onTouchStart = (e) => {
    if (!visible) return;
    const { locationX, locationY } = e.nativeEvent;
    const next = { active: true, ox: locationX, oy: locationY, cx: locationX, cy: locationY };
    joyRef.current = next;
    setJoy(next);
    startLoop();
  };
  const onTouchMove = (e) => {
    if (!joyRef.current.active) return;
    const { locationX, locationY } = e.nativeEvent;
    joyRef.current = { ...joyRef.current, cx: locationX, cy: locationY };
    setJoy((j) => ({ ...j, cx: locationX, cy: locationY }));
  };
  const onTouchEnd = () => {
    joyRef.current = { ...joyRef.current, active: false };
    setJoy((j) => ({ ...j, active: false }));
    
    onTick && onTick(0, 0);
    onStop && onStop();
    stopLoop();
  };

  /** 노브(작은 원) 위치 계산(큰 원 반경 내 클램프) */
  const { kx, ky } = clampVector(joy.cx - joy.ox, joy.cy - joy.oy, outerR);

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: "transparent" }]}
      pointerEvents="auto"
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={onTouchStart}
      onResponderMove={onTouchMove}
      onResponderRelease={onTouchEnd}
      onResponderTerminate={onTouchEnd}
    >
      {visible && joy.active && (
        <>
          {/* 큰 원 */}
          <View
            pointerEvents="none"
            style={[
              styles.outer,
              {
                left: joy.ox - outerR,
                top: joy.oy - outerR,
                width: outerR * 2,
                height: outerR * 2,
                borderRadius: outerR,
                backgroundColor: colors.outerBg,
                borderColor: colors.outerBorder,
              },
            ]}
          />
          {/* 작은 원(손가락 따라 이동) */}
          <View
            pointerEvents="none"
            style={[
              styles.inner,
              {
                left: joy.ox + kx - innerR,
                top: joy.oy + ky - innerR,
                width: innerR * 2,
                height: innerR * 2,
                borderRadius: innerR,
                backgroundColor: colors.innerBg,
                borderColor: colors.innerBorder,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: "absolute",
    borderWidth: 1,
  },
  inner: {
    position: "absolute",
    borderWidth: 1,
  },
});

export default JoystickOverlay;
