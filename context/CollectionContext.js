/**
 * 도감 데이터 전역 관리
 * - AsyncStorage로 저장/불러오기
 * - reveal() : 뽑힌 캐릭터 해제
 */
import React, { createContext, useState, useEffect, useContext, useCallback, useMemo } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import baseData from "../data/collectionData.json";
import { getRank } from "../utils";

const KEY = "sg.collection";
const CollectionCtx = createContext(null);

export function CollectionProvider({ children }) {
  const [collection, setCollection] = useState([]);

  const normalize = useCallback((arr) => {
    return arr.map((it) => {
      const n = Number(it.number);
      return {
        name: String(it.name ?? n),
        number: n,
        rank: it.rank || getRank(n),
        hidden: it.hidden ?? true,
      };
    });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const saved = raw ? JSON.parse(raw) : null;
        if (saved && Array.isArray(saved) && saved.length === 100) {
          setCollection(normalize(saved));
        } else {
          setCollection(normalize(baseData));
        }
      } catch {
        setCollection(normalize(baseData));
      }
    })();
  }, [normalize]);

  const persist = useCallback(async (next) => {
    setCollection(next);
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const reveal = useCallback(
    (num) => {
      persist(collection.map((c) => (c.number === num ? { ...c, hidden: false } : c)));
    },
    [collection, persist]
  );

  const reset = useCallback(() => {
    persist(normalize(baseData));
  }, [persist, normalize]);

  const value = useMemo(() => ({ collection, reveal, reset }), [collection, reveal, reset]);

  return <CollectionCtx.Provider value={value}>{children}</CollectionCtx.Provider>;
}

export function useCollection() {
  const ctx = useContext(CollectionCtx);
  if (!ctx) throw new Error("CollectionProvider 미설정");
  return ctx;
}
