/** 프레임 선로딩 최적화:
 *  - 모듈 전역 캐시(중복 호출 X)
 *  - InteractionManager로 '화면 안정 후' 지연
 *  - 최대 N장만 선로딩(나머지는 플레이 중 점진 로딩)
 */
import { useEffect } from "react";
import { Image, Platform } from "react-native";
import { InteractionManager } from "react-native";

const _uriCache = new Set();     /** 이미 처리한 uri */
const MAX_PRELOAD = 8;           /** 최초 선로딩 상한 */

export default function usePreloadFrames(framesInput) {
  if (!Array.isArray(framesInput) || framesInput.length === 0) return;

  /** frames 배열이 매번 새로 생겨도 'resolve된 uri' 기준으로만 비교 */
  const uris = [];
  for (let i = 0; i < Math.min(framesInput.length, MAX_PRELOAD); i++) {
    try {
      const uri = Image.resolveAssetSource(framesInput[i])?.uri;
      if (uri && !_uriCache.has(uri)) uris.push(uri);
    } catch {}
  }

  useEffect(() => {
    if (uris.length === 0) return;
    let cancelled = false;

    const task = InteractionManager.runAfterInteractions(() => {
      if (cancelled) return;

      uris.forEach((uri) => {
        _uriCache.add(uri);
        /** 네트워크/파일 모두 시도(실패 무시) */
        Image.prefetch(uri).catch(() => {});
        /** 디코딩 트리거 */
        Image.getSize(uri, () => {}, () => {});
      });
    });

    return () => {
      cancelled = true;
      task?.cancel?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [/** 의존: 해시만 반영 → 문자열화 비용↓ */
    uris.join("|")
  ]);
}

/** 플랫폼별 prop 헬퍼(안드roid에서만 강제 비활성화) */
export const imgPerfProps = Platform.select({
  android: { fadeDuration: 0, progressiveRenderingEnabled: false },
  ios:     { fadeDuration: 0 }, /** iOS progressive는 영향 적음 */
  default: { fadeDuration: 0 },
});
