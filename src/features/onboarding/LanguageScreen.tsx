import { useUiText } from '@/app/useUiText'
import onboardingStyles from '@/features/onboarding/Onboarding.module.css'
import { useSession } from '@/app/useSession'
import { navigate } from '@/app/router'
import { ChoiceCard } from '@/components/ui/ChoiceCard'
import { SejongMessage } from '@/components/SejongMessage'

import styles from '@/styles/screens.module.css'
import { Button } from '@/components/ui/Button'
import { skipCodeLogin } from '@/api/api'

export default function Lang() {
  const t = useUiText()
  const { preferences, update, notify } = useSession()
  function handleContinue() {
    notify('')
    navigate(skipCodeLogin ? 'experience' : 'login')
  }
  return (
    <div className={styles.centeredScreen} data-node-id="67:792" data-name="lang — 언어 선택">
      <div className={styles.fullHeightCenteredPage} data-node-id="67:793" data-name="page">
        <div className={styles.sectionHeader} data-node-id="67:794" data-name="hero">
          <img
            className={onboardingStyles.brandLogo}
            src="/assets/brand/logo-vertical.webp"
            alt="킹세종 한글서당"
            width={600}
            height={370}
          />
        </div>
        <SejongMessage
          className={styles.verticalGuide}
          title={t('어서 오세요, 한글서당이에요')}
          description={t('어떤 말로 안내할까요?')}
          src={'/assets/characters/sejong-brush.webp'}
          vertical={true}
          characterWidth={200}
          characterHeight={319.6}
        />
        <div className={onboardingStyles.stackedChoices} data-node-id="67:810" data-name="choices">
          <ChoiceCard
            className={onboardingStyles.emphasizedChoice}
            data-node-id="67:811"
            data-name="선택 카드/선택"
            kind="선택 카드/선택"
            label={t('한국어 한국어로 안내해요')}
            selected={preferences.language === '한국어'}
            onClick={() => update({ language: '한국어' })}
          >
            <p className={onboardingStyles.choiceTitle} data-node-id="I67:811;19:253">
              한국어
            </p>
            <p className={styles.rowDescription} data-node-id="I67:811;19:254">
              {t('한국어로 안내해요')}
            </p>
          </ChoiceCard>
          <ChoiceCard
            className={onboardingStyles.plainChoice}
            data-node-id="67:814"
            data-name="선택 카드/기본"
            kind="선택 카드/기본"
            label={t('English 영어로 안내해요')}
            selected={preferences.language === 'English'}
            onClick={() => update({ language: 'English' })}
          >
            <p className={onboardingStyles.choiceTitle} data-node-id="I67:814;19:257">
              English
            </p>
            <p className={styles.rowDescription} data-node-id="I67:814;19:258">
              {t('영어로 안내해요')}
            </p>
          </ChoiceCard>
        </div>
      </div>
      <div className={styles.footer} data-node-id="67:817" data-name="cta">
        <Button
          className={styles.primaryButton}
          data-node-id="67:818"
          data-name="버튼/주"
          variant="primary"
          data-action="버튼/주"
          aria-label={t('시작하기')}
          onClick={handleContinue}
        >
          <p className={styles.primaryButtonText} data-node-id="I67:818;19:41">
            {t('시작하기')}
          </p>
        </Button>
      </div>
    </div>
  )
}
