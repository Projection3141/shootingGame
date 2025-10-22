import React, { useMemo, useEffect } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useCollection } from "../context/CollectionContext";
import { getImageUri, HIDDEN_URI } from "../utils";
import { useBgm } from "../context/BgmContext";

export default function CollectionScreen({ navigation }) {
  const { collection } = useCollection();
  const data = useMemo(() => collection.sort((a, b) => a.number - b.number), [collection]);

  const { playTrack } = useBgm();
  
  useEffect(() => {
    playTrack("collection"); // 전투 BGM 실행
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>도감</Text>
      <FlatList
        data={data}
        keyExtractor={(it) => String(it.number)}
        numColumns={3}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image
              source={{ uri: item.hidden ? HIDDEN_URI : getImageUri(item.number) }}
              style={styles.img}
            />
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>#{item.number} · {item.rank}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1020" },
  back: { position: "absolute", right: 14, top: 12, zIndex: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#1f2937", borderRadius: 10 },
  backText: { color: "#fff", fontWeight: "700" },
  title: { textAlign: "center", color: "#e2e8f0", fontSize: 22, fontWeight: "800", marginTop: 14, marginBottom: 8 },
  grid: { paddingHorizontal: 12, paddingBottom: 20 },
  card: { flex: 1, margin: 6, backgroundColor: "#111827", borderRadius: 12, padding: 8, alignItems: "center", borderWidth: 1, borderColor: "#1f2937" },
  img: { width: "100%", aspectRatio: 1, borderRadius: 8, marginBottom: 6 },
  name: { color: "#f8fafc", fontWeight: "700" },
  meta: { color: "#94a3b8", fontSize: 12 },
});
