import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View, Button } from "react-native";
import { useBgm } from "../context/BgmContext";

const Item = ({ label, onPress }) => (
  <Pressable style={styles.btn} onPress={onPress}>
    <Text style={styles.btnText}>{label}</Text>
  </Pressable>
);

export default function MainScreen({ setCurrent }) {

  const { playTrack, toggleMute, muted } = useBgm();

  useEffect(() => {
    playTrack("main"); // 메인 BGM 실행
  }, []);

  return (
    <View style={styles.wrap}>
      <Item label="게임 시작" onPress={() => setCurrent("Game")} />
      <Button title={muted ? "Unmute" : "Mute"} onPress={toggleMute} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12, backgroundColor: "#0b1020" },
  btn: { width: 260, paddingVertical: 16, backgroundColor: "#1e293b", borderRadius: 14, borderWidth: 1, borderColor: "#334155", alignItems: "center" },
  btnText: { color: "#e2e8f0", fontSize: 18, fontWeight: "700" },
  bgmBtn: { position: "absolute", top: 40, right: 20, width: 60, height: 30, backgroundColor: "#ef4444", borderRadius: 8, justifyContent: "center", alignItems: "center" },
});
