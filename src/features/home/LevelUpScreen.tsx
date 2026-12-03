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

// 레벨 업 축하 효과: 단청 색 종이·금빛 반짝이·자모가 터졌다가 흩날린다 (값은 고정이라 화면마다 같다)
const confettiColors = ['#b8472a', '#e0b04a', '#2f5d8c', '#3e7b57', '#f3d68a']
const jamo = ['ㄱ', 'ㄴ', 'ㅎ', 'ㅅ', 'ㅇ', 'ㅏ', 'ㅗ', 'ㅣ', '한', '글']
const pieces = Array.from({ length: 36 }, (_, index) => {
  const angle = (index / 36) * Math.PI * 2 + (index % 3) * 0.21
  const distance = 180 + ((index * 53) % 260)
  return {
    kind: index % 4 === 0 ? 'jamo' : index % 3 === 0 ? 'spark' : 'paper',
    x: Math.round(Math.cos(angle) * distance),
    y: Math.round(Math.sin(angle) * distance * 0.8 - 60),
    fall: 420 + ((index * 37) % 380),
    spin: ((index * 97) % 720) - 360,
    delay: (index % 6) * 0.05,
    duration: 2.4 + ((index * 13) % 10) / 10,
    color: confettiColors[index % confettiColors.length]!,
    text: jamo[index % jamo.length]!,
  }
})

// 화면 위에서 전체 너비로 쏟아지는 조각
const rain = Array.from({ length: 70 }, (_, index) => ({
  kind: index % 5 === 0 ? 'jamo' : index % 4 === 0 ? 'spark' : 'paper',
  left: ((index * 37) % 100) + ((index * 7) % 10) / 10,
  sway: ((index * 29) % 120) - 60,
  spin: ((index * 83) % 900) - 450,
  delay: ((index * 17) % 30) / 10,
  duration: 3.2 + ((index * 11) % 25) / 10,
  scale: 0.8 + ((index * 19) % 7) / 10,
  color: confettiColors[(index * 3) % confettiColors.length]!,
  text: jamo[(index * 7) % jamo.length]!,
}))

function Rain() {
  return (
    <div className={levelUpStyles.rain} aria-hidden="true">
      {rain.map((piece, index) => (
        <span
          key={index}
          className={levelUpStyles.drop}
          data-kind={piece.kind}
          style={
            {
              left: `${piece.left}%`,
              '--sway': `${piece.sway}px`,
              '--spin': `${piece.spin}deg`,
              '--delay': `${0.3 + piece.delay}s`,
              '--duration': `${piece.duration}s`,
              '--scale': piece.scale,
              '--color': piece.color,
            } as React.CSSProperties
          }
        >
          {piece.kind === 'jamo' ? piece.text : null}
        </span>
      ))}
    </div>
  )
}

function Celebration() {
  return (
    <div className={levelUpStyles.celebration} aria-hidden="true">
      {pieces.map((piece, index) => (
        <span
          key={index}
          className={levelUpStyles.piece}
          data-kind={piece.kind}
          style={
            {
              '--x': `${piece.x}px`,
              '--y': `${piece.y}px`,
              '--fall': `${piece.fall}px`,
              '--spin': `${piece.spin}deg`,
              '--delay': `${0.35 + piece.delay}s`,
              '--duration': `${piece.duration}s`,
              '--color': piece.color,
            } as React.CSSProperties
          }
        >
          {piece.kind === 'jamo' ? piece.text : null}
        </span>
      ))}
    </div>
  )
}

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
    <div
      className={`${styles.centeredScreen} ${levelUpStyles.screen}`}
      data-name="levelup"
      data-celebrate={active}
    >
      {active && <Rain />}
      <div className={`${styles.fullHeightCenteredPage} ${levelUpStyles.page}`}>
        <div className={levelUpStyles.title}>
          <BrushTitle name="levelup" size="hero" align="center" />
        </div>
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
        <div className={levelUpStyles.hero}>
          <div className={levelUpStyles.rays} aria-hidden="true" />
          {active && <Celebration />}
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
            characterWidth={220}
            characterHeight={328.5}
          />
        </div>
        {previous && (
          <Panel className={`${styles.narrowPanel} ${levelUpStyles.evolutionPanel}`}>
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
