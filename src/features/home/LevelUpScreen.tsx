import { useState } from 'react'
import { BrushTitle } from '@/components/BrushTitle'
import { hasFinalConsonant } from '@/utils/korean'
import { useUiText } from '@/app/useUiText'
import { useSession } from '@/app/useSession'
import { navigate } from '@/app/router'
import { useNextContent } from '@/features/learning/hooks/useNextContent'
import { levels } from '@/data/levels'
import { Panel } from '@/components/ui/Panel'
import { SejongMessage } from '@/components/SejongMessage'
import { Button } from '@/components/ui/Button'
import styles from '@/styles/screens.module.css'
import levelUpStyles from './LevelUpScreen.module.css'

function getPreviewLevel() {
  if (!import.meta.env.DEV) return undefined
  const value = new URLSearchParams(window.location.search).get('levelupPreview')
  if (value === null) return undefined
  const levelNo = Number(value)
  return Number.isInteger(levelNo) && levelNo >= 2 && levelNo <= levels.length ? levelNo : 2
}

export default function LevelUpScreen() {
  const t = useUiText()
  const { draft, saveDraft, preferences } = useSession()
  const { goNext, label } = useNextContent()
  const reward = draft?.reward
  const [previewLevel, setPreviewLevel] = useState(getPreviewLevel)
  const active = previewLevel !== undefined || (reward?.leveledUp ?? false)
  const levelNo =
    previewLevel ??
    reward?.level.no ??
    levels.findLastIndex((item) => item.exp <= preferences.exp) + 1
  const character = levels[levelNo - 1]?.image ?? levels[0].image
  const previousLevel = previewLevel === undefined ? reward?.previousLevelNo : previewLevel - 1
  const previous = active && previousLevel ? levels[previousLevel - 1]?.image : undefined
  const name = previewLevel === undefined ? reward?.level.name : levels[previewLevel - 1]?.name
  const exp =
    previewLevel === undefined
      ? (reward?.level.exp ?? preferences.exp)
      : levels[previewLevel - 1]!.exp

  const fromResult = previewLevel === undefined && Boolean(reward)
  function acknowledge() {
    if (previewLevel === undefined && draft?.reward?.leveledUp)
      saveDraft({ ...draft, reward: { ...draft.reward, leveledUp: false } })
  }

  return (
    <div className={styles.centeredScreen} data-name="levelup">
      <div className={styles.fullHeightCenteredPage}>
        <BrushTitle name="levelup" size="hero" align="center" />
        {import.meta.env.DEV && previewLevel !== undefined && (
          <Panel className={styles.narrowPanel}>
            <div className={styles.wrappingGrid} role="group" aria-label={t('레벨 업')}>
              {levels.slice(1).map(({ name }, index) => {
                const level = index + 2
                return (
                  <Button
                    key={level}
                    variant={level === previewLevel ? 'primary' : 'secondary'}
                    aria-pressed={level === previewLevel}
                    onClick={() => setPreviewLevel(level)}
                  >
                    Lv. {level} · {t(name)}
                  </Button>
                )
              })}
            </div>
          </Panel>
        )}
        <SejongMessage
          className={styles.verticalGuide}
          title={
            active
              ? t(hasFinalConsonant(name) ? '‘{0}’이 됐어요' : '‘{0}’가 됐어요', t(name ?? ''))
              : t('지금은 ‘{0}’ 단계예요', t(levels[levelNo - 1]?.name ?? ''))
          }
          description={t('누적 {0} EXP', exp)}
          src={character}
          vertical
          characterWidth={200}
          characterHeight={298.6}
        />
        {previous && (
          <Panel className={styles.narrowPanel}>
            <div className={levelUpStyles.evolution}>
              <img src={previous} alt={t('이전 킹세종')} />
              <span aria-hidden="true">→</span>
              <img src={character} alt={t('성장한 킹세종')} />
            </div>
          </Panel>
        )}
      </div>
      <div className={styles.footer}>
        <div className={styles.buttonRow}>
          <Button
            className={styles.secondaryAction}
            variant="secondary"
            onClick={() => {
              acknowledge()
              navigate('mypage')
            }}
          >
            {t('내 킹세종 보기')}
          </Button>
          <Button
            className={styles.primaryAction}
            onClick={() => {
              acknowledge()
              // 제출 결과에서 넘어왔으면 그 결과로 돌아가 정답을 보거나 다시 쓸 수 있게 한다
              if (fromResult) window.history.back()
              else if (previewLevel === undefined) goNext()
              else navigate('home')
            }}
          >
            {fromResult ? t('돌아가기') : previewLevel === undefined ? label : t('홈으로')}
          </Button>
        </div>
      </div>
    </div>
  )
}
