/** screens/ShopScreen.js
 * - 상점 화면: 골드 충전 모달 + 뽑기(200골드 차감)
 * - BGM: shop 트랙 재생
 * - 도감 해제: 랜덤 번호 뽑아 hidden → false
 */
import React, { useState, useEffect } from "react";
import { Pressable, StyleSheet, Text, View, Alert, Modal } from "react-native";
import { useCollection } from "../context/CollectionContext";
import { roll1to100 } from "../utils";
import { useBgm } from "../context/BgmContext";
import { useGold } from "../context/GoldContext";

export default function ShopScreen() {
  /** 도감 전역 */
  const { collection, reveal } = useCollection();

  /** 골드 전역 */
  const { gold, addGold, subGold } = useGold(); /** add/sub 이름으로 변경된 버전 가정 */

  /** 최근 뽑기 결과 */
  const [last, setLast] = useState(null);

  /** 충전 모달 표시 여부 */
  const [visible, setVisible] = useState(false);

  /** 상점 BGM */
  const { playTrack } = useBgm();
  useEffect(() => {
    playTrack("shop");
  }, []);

  /** 충전 금액 처리 */
  const handleCharge = (amount) => {
    addGold(amount);        /** 지정 수치 충전 */
    setVisible(false);      /** 모달 닫기 */
  };

  /** 뽑기(200골드 차감 후 진행) */
  const onDraw = () => {
    /** 200 차감 시도: 실패 시 안내 후 중단 */
    const ok = subGold(200);
    if (!ok) {
      Alert.alert("골드 부족", "뽑기에는 200골드가 필요함.");
      return;
    }
    /** 차감 성공 → 추첨 로직 */
    const n = roll1to100();
    setLast(n);
    const found = collection.find((c) => c.number === n);
    if (found && found.hidden) reveal(n);
  };

  return (
    <View style={styles.wrap}>
      {/* 상단 타이틀 + 보유골드 */}
      <Text style={styles.title}>상점</Text>
      <Text style={styles.gold}>보유 골드: 💰 {gold}</Text>

      {/* 충전 버튼 */}
      <Pressable style={styles.chargeBtn} onPress={() => setVisible(true)}>
        <Text style={styles.chargeText}>충전</Text>
      </Pressable>

      {/* 뽑기 버튼 (200골드 소모) */}
      <Pressable style={styles.draw} onPress={onDraw}>
        <Text style={styles.drawText}>뽑기 (-200)</Text>
      </Pressable>

      {/* 결과 표시 */}
      <Text style={styles.result}>
        {last ? `결정 번호: ${last}` : "아직 미결정"}
      </Text>

      {/* 충전 모달 */}
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>골드 충전</Text>
            <View style={styles.row}>
              <Pressable style={[styles.amountBtn, styles.ok]} onPress={() => handleCharge(300)}>
                <Text style={styles.amountTxt}>+300</Text>
              </Pressable>
              <Pressable style={[styles.amountBtn, styles.ok]} onPress={() => handleCharge(500)}>
                <Text style={styles.amountTxt}>+500</Text>
              </Pressable>
              <Pressable style={[styles.amountBtn, styles.ok]} onPress={() => handleCharge(2000)}>
                <Text style={styles.amountTxt}>+2000</Text>
              </Pressable>
            </View>
            <Pressable style={styles.cancelBtn} onPress={() => setVisible(false)}>
              <Text style={styles.cancelTxt}>닫기</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  /** 화면 레이아웃 */
  wrap: {
    flex: 1,
    backgroundColor: "#0b1020",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  title: {
    position: "absolute",
    top: 16,
    color: "#e2e8f0",
    fontSize: 22,
    fontWeight: "800",
  },
  gold: { color: "#e2e8f0", marginBottom: 12, fontWeight: "700" },

  /** 충전 버튼 */
  chargeBtn: {
    marginTop: 8,
    backgroundColor: "#22c55e",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  chargeText: { color: "#0b1020", fontWeight: "900" },

  /** 뽑기 버튼 */
  draw: {
    marginTop: 16,
    backgroundColor: "#4f46e5",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  drawText: { color: "#fff", fontWeight: "800", fontSize: 16 },

  /** 결과 텍스트 */
  result: { marginTop: 12, color: "#e2e8f0", fontSize: 16, fontWeight: "700" },

  /** 모달 스타일 */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalBox: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#111827",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#374151",
    alignItems: "center",
  },
  modalTitle: { color: "#e5e7eb", fontSize: 18, fontWeight: "800", marginBottom: 12 },
  row: { flexDirection: "row", gap: 12, marginVertical: 8 },
  amountBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#334155",
    minWidth: 80,
    alignItems: "center",
  },
  amountTxt: { color: "#0b1020", fontWeight: "900" },
  ok: { backgroundColor: "#facc15" },
  cancelBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#374151",
  },
  cancelTxt: { color: "#e5e7eb", fontWeight: "700" },
});
