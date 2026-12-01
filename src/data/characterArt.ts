// 킹세종 그림들의 몸(발) 위치 보정. 그림 가운데와 발 가운데의 차이 (그림 너비 대비 %).
// 붓을 든 손이 한쪽으로 나와 있어서, 가운데 정렬할 때 발이 가운데 오도록 그림을 이만큼 옮긴다
const bodyOffset: Record<string, number> = {
  '/assets/figma/04d6d.png': -5.1,
  '/assets/figma/df22d.png': -10.3,
  '/assets/characters/king-sejong-complete.png': -1.1,
}

// 비율이 정해진 그림 (세로 ÷ 가로). 상자 높이를 이 비율로 정한다
const imageRatio: Record<string, number> = {
  '/assets/characters/sejong-brush.webp': 1059 / 800,
}

export const characterShift = (src: string | undefined) => (src ? (bodyOffset[src] ?? 0) : 0)
export const characterRatio = (src: string | undefined) => (src ? imageRatio[src] : undefined)
