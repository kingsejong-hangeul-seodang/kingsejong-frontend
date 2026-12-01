import type { CSSProperties } from 'react'
import styles from '@/components/SejongMessage.module.css'
import { characterRatio, characterShift } from '@/data/characterArt'

export function SejongMessage({
  title,
  description,
  src = '/assets/characters/sejong-brush.webp',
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
          '--character-height': `${(characterRatio(src) ?? characterHeight / characterWidth) * characterWidth}px`,
          '--character-shift': `${vertical ? characterShift(src) : 0}%`,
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
