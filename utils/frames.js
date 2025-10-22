/** utils/frames.js */

/** 1) 상태별 프레임 세트 */

const CHARMOVE = [
  require("../assets/gameAssets/slimeMove/slime-01-01.png"),
  require("../assets/gameAssets/slimeMove/slime-01-02.png"),
  require("../assets/gameAssets/slimeMove/slime-01-03.png"),
  require("../assets/gameAssets/slimeMove/slime-01-04.png"),
  require("../assets/gameAssets/slimeMove/slime-01-05.png"),
  require("../assets/gameAssets/slimeMove/slime-01-06.png"),
  require("../assets/gameAssets/slimeMove/slime-01-07.png"),
  require("../assets/gameAssets/slimeMove/slime-01-08.png"),
  require("../assets/gameAssets/slimeMove/slime-01-09.png"),
  // require("../assets/gameAssets/slimeMove/slime-01-10.png"),
  // require("../assets/gameAssets/slimeMove/slime-01-11.png"), // 프레임이 11을 넘으면 깜빡임 증상 발현
  // require("../assets/gameAssets/slimeMove/slime-01-12.png"),
  // require("../assets/gameAssets/slimeMove/slime-01-13.png"),
  // require("../assets/gameAssets/slimeMove/slime-01-14.png"),
  // require("../assets/gameAssets/slimeMove/slime-01-15.png"),
  // require("../assets/gameAssets/slimeMove/slime-01-16.png"),
  // require("../assets/gameAssets/slimeMove/slime-01-17.png"),
];

/**
 * 
 */

const ENEMYMOVE = [
  require("../assets/gameAssets/charBody/KakaoTalk_Photo_2025-10-07-22-56-28 005.png"),
];

const SETS = {
  /** 캐릭터 */
  char: {
    // idle: ,                    /** 대기 */
    move: CHARMOVE,               /** 이동 */
    // attack: ,
    // hit: ,
    // dead: ,
  },
  /** 적(슬라임) */
  enemy: {
    // idle: ,
    move: ENEMYMOVE,
    // attack: ,
    // hit: ,
    // dead: ,
  },
};

/** 4) 외부 API */
export const getFrames = (type, state) => SETS[type][state];

/** 5) 상태별 프레임 간격(ms) */
export const frameInterval = (state) => {       /** 80~120ms 권장(부드럽고 과도한 교체X) */
  
  switch (state) {
    case "move": return 90;
    // case "attack": return 110;
    // case "hit": return 80;
    // case "dead": return 140;
    default: return 200; /** idle */
  }
};
