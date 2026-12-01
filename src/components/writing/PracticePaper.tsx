import { useUiText } from '@/app/useUiText'
import { useWriting } from './useWriting'
import { ManuscriptPaper } from './ManuscriptPaper'
import { WritingCell } from './WritingCell'
import styles from './ManuscriptPaper.module.css'
import type { ReactNode } from 'react'
export function PracticePaper({
  count,
  columns = count,
  cellSize = 144,
  groups,
  renderGuide,
}: {
  count: number
  columns?: number
  cellSize?: number
  groups?: readonly number[] | undefined
  renderGuide?: ((index: number) => ReactNode) | undefined
}) {
  const t = useUiText()
  const { count: written, submitting } = useWriting()
  return (
    <div className={styles.practice} inert={submitting}>
      <ManuscriptPaper
        count={count}
        columns={columns}
        cellSize={cellSize}
        groups={groups}
        // 띄어 쓰는 자리 간격. 칸을 키워도 묶음 사이가 너무 벌어지지 않게 96px까지만
        groupGap={groups && groups.length > 1 ? Math.min(cellSize, 96) : undefined}
        caption={
          <p role="status" aria-live="polite">
            {t('{0}칸 중 {1}칸을 썼어요', count, Math.min(written, count))}
          </p>
        }
        renderCell={(index) => <WritingCell index={index}>{renderGuide?.(index)}</WritingCell>}
      />
    </div>
  )
}
