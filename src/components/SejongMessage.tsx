import type { CSSProperties } from 'react'
import styles from '@/components/SejongMessage.module.css'

// 그림 가운데와 캐릭터 몸 가운데의 차이 (그림 너비 대비 %). 붓을 든 손이 왼쪽으로 나와 있어서
// 세로로 놓을 때 몸(발)이 말풍선 꼬리 위에 오도록 그림을 이만큼 옮긴다
const bodyOffset: Record<string, number> = {
  '/assets/figma/fc462.png': -12.4,
}
export function SejongMessage({
  title,
  description,
  src = '/assets/figma/fc462.png',
  vertical = false,
  characterWidth = 120,
  characterHeight = 191.8,
  className = '',
}: {
  title: string
  description?: string
  src?: string
  vertical?: boolean
  characterWidth?: number
  characterHeight?: number
  className?: string | undefined
}) {
  return (
    <div
      className={`${className} ${styles.message}`}
      data-name="say"
      data-layout={vertical ? 'vertical' : 'horizontal'}
      style={
        {
          '--character-width': `${characterWidth}px`,
          '--character-height': `${characterHeight}px`,
          '--character-shift': `${vertical ? (bodyOffset[src] ?? 0) : 0}%`,
        } as CSSProperties
      }
    >
      <div className={styles.character} data-name="킹세종">
        <img src={src} alt="" />
      </div>
      <div className={styles.bubble} data-name="bubble">
        <p className={styles.title}>{title}</p>
        {description && <p className={styles.description}>{description}</p>}
      </div>
    </div>
  )
}
