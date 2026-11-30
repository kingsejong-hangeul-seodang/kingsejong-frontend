import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import styles from './patterns.module.css'
export function ContentCard({
  kind,
  label,
  poster,
  title,
  artist,
  subtitle,
  description,
  className = '',
  onClick,
}: {
  kind: 'pop' | 'drama'
  label: string
  poster: ReactNode
  title: string
  artist?: string | undefined
  subtitle?: string | undefined
  description: ReactNode
  className?: string | undefined
  onClick: () => void
}) {
  return (
    <button
      type="button"
      data-action="c-card"
      aria-label={label}
      onClick={onClick}
      data-name="c-card"
      data-kind={kind}
      className={`${className} ${styles.contentCard}`}
    >
      {poster}
      <div className={styles.contentBody} data-name="c-body">
        {artist && <p className={styles.artist}>{artist}</p>}
        <p className={styles.cardTitle}>{title}</p>
        {subtitle && <ScrollingSubtitle title={subtitle} />}
        <p className={styles.cardExercise}>{description}</p>
      </div>
    </button>
  )
}

function ScrollingSubtitle({ title }: { title: string }) {
  const titleRef = useRef<HTMLParagraphElement>(null)
  const marqueeRef = useRef<HTMLParagraphElement>(null)
  const [scrollDistance, setScrollDistance] = useState(0)

  useLayoutEffect(() => {
    const heading = titleRef.current!
    const marquee = marqueeRef.current!

    function measure() {
      const clipped =
        heading.scrollHeight > heading.clientHeight || heading.scrollWidth > heading.clientWidth
      setScrollDistance(clipped ? Math.max(0, marquee.offsetWidth - heading.clientWidth) : 0)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(heading)
    observer.observe(marquee)
    return () => observer.disconnect()
  }, [title])

  return (
    <div
      className={styles.titleViewport}
      data-title-overflow={scrollDistance > 0}
      style={
        {
          '--title-scroll-distance': `${scrollDistance}px`,
          '--title-scroll-duration': `${Math.max(2, scrollDistance / 80)}s`,
        } as CSSProperties
      }
    >
      <p ref={titleRef} className={`${styles.sceneTitle} ${styles.clampedTitle}`}>
        {title}
      </p>
      <p
        ref={marqueeRef}
        className={`${styles.sceneTitle} ${styles.marqueeTitle}`}
        aria-hidden="true"
      >
        {title}
      </p>
    </div>
  )
}
