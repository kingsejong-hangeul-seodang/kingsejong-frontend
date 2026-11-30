import { useUiText } from '@/app/useUiText'
import { Button } from '@/components/ui/Button'
import styles from './Records.module.css'

export function EmptyRecords({ onPractice }: { onPractice: () => void }) {
  const t = useUiText()
  return (
    <div className={styles.emptyState}>
      <p>{t('아직 저장한 글씨가 없어요. 한 줄 써 볼까요?')}</p>
      <Button onClick={onPractice}>{t('연습할 글 고르기')}</Button>
    </div>
  )
}
