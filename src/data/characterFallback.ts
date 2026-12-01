import { characterShift } from '@/data/characterArt'

// 썸네일이 없을 때 쓰는 킹세종 전신 그림 (잘리지 않게 전신으로)
export const characterFallback = {
  pop: '/assets/figma/04d6d.png',
  drama: '/assets/characters/sejong-brush.webp',
} as const

// 예전 기본 그림(얼굴만 크게 잘린 그림)은 서버 데이터에도 남아 있어서 전신 그림으로 바꿔 보여 준다
const legacy: Record<string, keyof typeof characterFallback> = {
  '/assets/figma/3d07b.png': 'pop',
  '/assets/figma/547a2.png': 'drama',
}

/** 그림 주소가 비었거나 예전 기본 그림이면 전신 그림으로. fallback이면 발 가운데 맞춤 값도 준다 */
export function posterArt(url: string | null | undefined, kind: keyof typeof characterFallback) {
  const value = url?.trim()
  const fallbackKind = !value ? kind : legacy[value]
  if (!fallbackKind) return { src: value!, fallback: false, shift: 0 }
  const src = characterFallback[fallbackKind]
  return { src, fallback: true, shift: characterShift(src) }
}
