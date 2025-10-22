/** 순수 유틸 모듈 */

export function getRank(n) {
  if (n >= 1 && n <= 5) return "Legendary";
  if (n <= 15) return "Unique";
  if (n <= 30) return "Epic";
  if (n <= 60) return "Rare";
  return "Normal";
}

export function roll1to100() {
  return Math.floor(Math.random() * 100) + 1;
}

export function getImageUri(num) {
  return `https://picsum.photos/seed/sg-${num}/200/200`;
}

export const HIDDEN_URI = "https://placehold.co/200x200?text=HIDDEN";
