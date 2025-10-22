/** src/context/GoldContext.js
 * - 전역 골드 상태 관리 (영구저장)
 * - addGold: 골드 획득 (+)
 * - subGold: 골드 사용 (-, 부족 시 false 반환)
 */
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "sg.gold";
const GoldCtx = createContext(null);

export function GoldProvider({ children }) {
  /** 현재 보유 골드 */
  const [gold, setGold] = useState(0);

  /** 초기 로드 */
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const v = raw ? parseInt(raw, 10) : 0;
        setGold(Number.isFinite(v) ? v : 0);
      } catch {
        setGold(0);
      }
    })();
  }, []);

  /** 저장 */
  const persist = useCallback(async (next) => {
    setGold(next);
    try { await AsyncStorage.setItem(KEY, String(next)); } catch {}
  }, []);

  /** 골드 획득 */
  const addGold = useCallback((amount = 0) => {
    /** 음수 방지 */
    const a = Math.max(0, Math.floor(amount));
    persist(gold + a);
  }, [gold, persist]);

  /** 골드 사용 (부족 시 false, 성공 시 true) */
  const subGold = useCallback((amount = 0) => {
    const a = Math.max(0, Math.floor(amount));
    if (gold < a) return false;
    persist(gold - a);
    return true;
  }, [gold, persist]);

  /** 개발/디버그용 리셋 */
  const resetGold = useCallback(() => persist(0), [persist]);

  const value = useMemo(() => ({ gold, addGold, subGold, resetGold }), [gold, addGold, subGold, resetGold]);

  return <GoldCtx.Provider value={value}>{children}</GoldCtx.Provider>;
}

/** 훅: 전역 골드 접근 */
export function useGold() {
  const ctx = useContext(GoldCtx);
  if (!ctx) throw new Error("GoldProvider 미설정");
  return ctx;
}
