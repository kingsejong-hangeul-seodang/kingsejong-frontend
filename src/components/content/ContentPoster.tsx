import { useUiText } from '@/app/useUiText'
import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import styles from './ContentArtwork.module.css'
import { posterArt } from '@/data/characterFallback'

type ArtworkKind = 'pop' | 'drama'

function PosterImage({
  url,
  kind,
  flushIllustration,
}: {
  url: string | null
  kind: ArtworkKind
  flushIllustration: boolean
}) {
  const [failed, setFailed] = useState(false)
  const art = posterArt(failed ? null : url, kind)
  return (
    <img
      className={styles.image}
      src={art.src}
      data-fallback={art.fallback}
      data-flush-illustration={
        flushIllustration && (art.fallback || art.src.startsWith('/assets/'))
      }
      style={art.shift ? { transform: `translateX(${art.shift}%)` } : undefined}
      alt=""
      loading="lazy"
      onError={art.fallback ? undefined : () => setFailed(true)}
    />
  )
}

export function ContentPoster({
  kind,
  thumbnailUrl,
  durationSec,
  compact = false,
  flushIllustration = false,
  tasteLabel,
  completed = false,
}: {
  kind: ArtworkKind
  thumbnailUrl?: string | null
  durationSec?: number | null
  compact?: boolean
  flushIllustration?: boolean
  tasteLabel?: string | undefined
  completed?: boolean | undefined
}) {
  const t = useUiText()
  const seconds =
    typeof durationSec === 'number' && Number.isFinite(durationSec)
      ? Math.max(0, Math.floor(durationSec))
      : null
  const duration =
    seconds === null ? null : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <div className={styles.poster} data-compact={compact}>
      <PosterImage
        key={thumbnailUrl}
        kind={kind}
        url={thumbnailUrl ?? null}
        flushIllustration={flushIllustration}
      />
      {(tasteLabel || completed) && (
        <div className={styles.badges}>
          {tasteLabel && <Badge tone="brand">{tasteLabel}</Badge>}
          {completed && <Badge tone="success">{t('완료')}</Badge>}
        </div>
      )}
      {duration && <span className={styles.duration}>{duration}</span>}
    </div>
  )
}
