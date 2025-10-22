import React, { createContext, useContext, useState, useEffect } from "react";
import { Audio } from "expo-av";

const BgmContext = createContext();

export function BgmProvider({ children }) {
  const [sound, setSound] = useState(null); // 현재 재생 중인 사운드
  const [currentTrack, setCurrentTrack] = useState(null); // 현재 트랙 이름
  const [muted, setMuted] = useState(false);

  // 앱 종료 / Provider 해제 시 unload
  useEffect(() => {
    return () => {
      if (sound) sound.unloadAsync();
    };
  }, [sound]);

  /** 트랙별 mp3 매핑 */
  const tracks = {
    start: require("../assets/bgm/start.mp3"),
    main: require("../assets/bgm/main.mp3"),
    battle: require("../assets/bgm/battle.mp3"),
    shop: require("../assets/bgm/shop.mp3"),
    collection: require("../assets/bgm/collection.mp3"),
  };

  /** 특정 트랙 재생 */
  async function playTrack(name) {
    if (!tracks[name]) return;

    // 현재 트랙이 같으면 무시
    if (currentTrack === name) return;

    // 기존 사운드 unload
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
    }

    // 새 사운드 로드
    const { sound: newSound } = await Audio.Sound.createAsync(tracks[name], {
      isLooping: true,
      volume: 0.5,
    });

    setSound(newSound);
    setCurrentTrack(name);

    if (muted) {
      await newSound.setIsMutedAsync(true);
    } else {
      await newSound.playAsync();
    }
  }

  /** 일시정지 */
  async function pauseTrack() {
    if (sound) await sound.pauseAsync();
  }

  /** 다시 재생 */
  async function resumeTrack() {
    if (sound) await sound.playAsync();
  }

  /** 정지 */
  async function stopTrack() {
    if (sound) await sound.stopAsync();
    setCurrentTrack(null);
  }

  /** 음소거 토글 */
  async function toggleMute() {
    if (sound) {
      const newMuted = !muted;
      await sound.setIsMutedAsync(newMuted);
      setMuted(newMuted);
    } else {
      setMuted(!muted);
    }
  }

  return (
    <BgmContext.Provider
      value={{
        currentTrack,
        muted,
        playTrack,
        pauseTrack,
        resumeTrack,
        stopTrack,
        toggleMute,
      }}
    >
      {children}
    </BgmContext.Provider>
  );
}

export function useBgm() {
  return useContext(BgmContext);
}
