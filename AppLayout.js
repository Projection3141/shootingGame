// AppLayout.js
import React, { useState } from "react";
import { Image, View, Text, Pressable, StyleSheet } from "react-native";
import MainScreen from "./screens/MainScreen";
import ShopScreen from "./screens/ShopScreen";
import CollectionScreen from "./screens/CollectionScreen";
import GameScreen from "./screens/GameScreen";
import { useGold } from "./context/GoldContext";

export default function AppLayout() {
    const [current, setCurrent] = useState("Main");
  const { gold } = useGold(); /** 전역 골드 */

    // 임시 player 정보
    const player = { profileImage: require("./assets/userProfileImage.jpg"), nickname: "신창섭", level: 5, gold: gold };

    const renderScreen = () => {
        switch (current) {
            case "Collection":
                return <CollectionScreen />;
            case "Shop":
                return <ShopScreen />;
            case "Main":
                return <MainScreen />;
            default:
                return <MainScreen />;
        }
    };

    return (
        <View style={styles.container}>
            {/* 상단바 */}
            <View style={styles.topBar}>
                <View style={styles.profile}>
                    <Image style={styles.profileImage} source={player.profileImage}></Image>
                    <Text style={styles.text}>{player.nickname}</Text>
                </View>
                <Text style={styles.text}>Lv.{player.level}</Text>
                <Text style={styles.text}>💰 {player.gold}</Text>
            </View>

            {/* 중앙 화면 */}
            <View style={styles.content}>
                {current === "Main" && <MainScreen setCurrent={setCurrent} />}
                {current === "Game" && <GameScreen />}
                {current === "Shop" && <ShopScreen />}
                {current === "Collection" && <CollectionScreen />}
            </View>

            {/* 하단바 */}
            <View style={styles.bottomBar}>
                <Pressable onPress={() => setCurrent("Collection")}>
                    <Text style={styles.btn}>도감</Text>
                </Pressable>
                <Pressable onPress={() => setCurrent("Main")}>
                    <Text style={styles.btn}>메인</Text>
                </Pressable>
                <Pressable onPress={() => setCurrent("Shop")}>
                    <Text style={styles.btn}>상점</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    topBar: {
        paddingTop: 30,
        height: 80,
        backgroundColor: "#1e293b",
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
    },
    profile: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },
    profileImage: {
        width: 30,
        height: 30
    },
    content: { flex: 1, backgroundColor: "#0f172a" },
    bottomBar: {
        height: 60,
        backgroundColor: "#1e293b",
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
    },
    text: { color: "#fff", fontWeight: "600" },
    btn: { color: "#facc15", fontSize: 16 },
});
