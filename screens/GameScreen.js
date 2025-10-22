/** screens/GameScreen.js */
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View, Animated, Button, ImageBackground } from "react-native";
import { useBgm } from "../context/BgmContext";
import { useSprite, isCollide } from "../utils/useSprite";
import { useEnemy } from "../utils/useEnemy";                  /** (직접 사용하지 않더라도 종속성 유지) */
import JoystickOverlay from "../utils/joystick";
import usePreloadFrames from "../utils/usePreloadFrames";
import EnemyActor from "../app/components/enemyActor";

let ENEMY_ID = 0;

export default function GameScreen() {
  /** 배경음 */
  const { playTrack, toggleMute, muted } = useBgm();
  useEffect(() => { playTrack("battle"); }, []);

  /** 컨테이너 크기 */
  const [container, setContainer] = useState({ width: 0, height: 0 });

  /** 캐릭터 */
  const char = useSprite({ type: "char", size: 50, initialPos: { x: 135, y: 250 } });

  /** 캐릭터 프레임 선로딩(첫 표시/교체 시 깜빡임 완화) */
  usePreloadFrames(char.frames);

  /** 적 목록(시드) */
  const [enemies, setEnemies] = useState([
    { id: ++ENEMY_ID, initialPos: { x: 135, y: 15 }, speed: 6, tickMs: 40 },   /** 초기 1마리 */
  ]);

  /** 적 생성 (목록에 시드 추가 → EnemyActor가 훅 생성/관리) */
  const spawnEnemy = () => {
    const speed = 2 + Math.floor(Math.random() * 1); /** 2~3 */
    setEnemies((list) => [
      ...list,
      { id: ++ENEMY_ID, initialPos: { x: 60 + (ENEMY_ID % 5) * 40, y: 20 }, speed, tickMs: 40 },
    ]);
  };

  /** 자식(EnemyActor) 소멸 통지 시 목록에서 제거 */
  const handleExtinct = (id) => {
    setEnemies((list) => list.filter((e) => e.id !== id));
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Button title="몬스터 생성" onPress={spawnEnemy} />
        <Button title={muted ? "음소거" : "Bgm 재생"} onPress={toggleMute} />
      </View>

      <View style={styles.stage}>
        <ImageBackground
          source={require("../assets/backgroundImage2.jpg")}
          style={styles.container}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setContainer({ width, height });
          }}
        >
          {char.visible ? (
            <Animated.View style={[styles.character, char.position.getLayout(), { zIndex: 2 }]}>
              <Animated.Image
                defaultSource={char.frames?.[0]}                                   /** 첫 프레임 고정 */
                source={char.frames?.[char.frameIndex] ?? char.frames?.[0]}        /** 안전 가드 */
                style={{ width: char.size, height: char.size }}
                fadeDuration={0}
                progressiveRenderingEnabled={false}
              />
            </Animated.View>
          ) : null}

          {enemies.map((seed) => (
            <EnemyActor
              key={seed.id}
              id={seed.id}
              initialPos={seed.initialPos}
              char={char}
              container={container}
              onExtinct={handleExtinct}
              speed={seed.speed}
              tickMs={seed.tickMs ?? 40}
            />
          ))}

          {/* 드래그 조이스틱: tick마다 char.moveBy, 손 떼면 stopMove (기존 UX 유지) */}
          <JoystickOverlay
            onTick={(mx, my) => char.moveBy(mx, my, container.width, container.height)}
            onStop={() => char.stopMove()}
            outerR={80} innerR={40} dead={8} tickMs={40} speed={6}
            visible={true}
            colors={{
              outerBg: "rgba(255,255,255,0.1)",
              outerBorder: "rgba(255,255,255,0.25)",
              innerBg: "rgba(255,255,255,0.25)",
              innerBorder: "rgba(255,255,255,0.35)",
            }}
          />
        </ImageBackground>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /** 전체 레이아웃은 기존 유지 */
  wrap: { flex: 1, backgroundColor: "#0b1020", paddingTop: 50, paddingBottom: 15 },
  back: { position: "absolute", right: 17, top: 40, zIndex: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#1f2937", borderRadius: 10 },
  stage: { flex: 1, position: "relative", margin: 10, borderRadius: 5, borderColor: "#141c18ff", borderWidth: 1, backgroundColor: "#11241fff" },
  container: { flex: 1, backgroundColor: "#253840ff" },  /** backgroundImg → backgroundColor 로 수정 */
  character: { position: "absolute" },
  enemy: { position: "absolute" },
  row: { position: "absolute", alignSelf: "center", flexDirection: "row", gap: 20, marginTop: 12 },
});
