import React, { useEffect } from "react";
import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";
import { useBgm } from "../context/BgmContext";

export default function StartScreen({ navigation }) {

  const { playTrack, toggleMute, currentTrack, muted } = useBgm();

  useEffect(() => {
    playTrack("start"); // 메인 BGM 실행
  }, []);

  /** 현재 시각 */
  const hour = new Date().getHours();

  /** 07~18시 → img1, 19~06시 → img2 */
  const bgImg =
    hour >= 7 && hour < 19
      ? require("../assets/startscreen-day_ver.png")    // 낮 이미지
      : require("../assets/startscreen-night_ver.png"); // 밤 이미지


  return (
    <ImageBackground
      source={ bgImg }
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Text style={styles.title}>게임</Text>
        <Pressable style={styles.startButton} onPress={() => navigation.replace("Main")}>
          <Text style={styles.startButtonText}>게임 시작</Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, width: "100%", height: "100%"},
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center", gap: 16 },
  title: { position: "absolute", top: 240, textAlign: "center", color: "#fff", fontSize: 28, fontWeight: "700" },
  startButton: {  position: "absolute", bottom: 170, paddingVertical: 14, paddingHorizontal: 28, backgroundColor: "#4f46e5", borderRadius: 12 },
  startButtonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
});
