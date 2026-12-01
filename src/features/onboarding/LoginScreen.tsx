import { useUiText } from '@/app/useUiText'
import onboardingStyles from '@/features/onboarding/Onboarding.module.css'
import { useSession } from '@/app/useSession'
import { navigate } from '@/app/router'
import { Panel } from '@/components/ui/Panel'
import { SejongMessage } from '@/components/SejongMessage'

import { AppBar } from '@/components/ui/AppBar'
import styles from '@/styles/screens.module.css'
import { Button } from '@/components/ui/Button'
import { CodeField } from '@/features/onboarding/components/CodeField'
import { useEnterSchool } from './useEnterSchool'

export default function Login() {
  const t = useUiText()
  const { preferences, notify } = useSession()
  const { enter, pending } = useEnterSchool()
  function handleBack() {
    notify('')
    navigate('lang')
  }
  function handleContinue() {
    const code = preferences.code.trim()
    if (!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(code)) {
      notify(t('로그인 코드를 입력해 주세요.'))
      return
    }
    void enter(code)
  }
  return (
    <div className={styles.centeredScreen} data-node-id="67:820" data-name="login — 로그인 코드">
      <AppBar title="" onBack={handleBack} />
      <div className={styles.centeredPage} data-node-id="67:825" data-name="page">
        <div className={styles.sectionHeader} data-name="hero">
          <h1 className={onboardingStyles.brushTitle}>
            {preferences.language === 'English' ? (
              t('로그인')
            ) : (
              <img
                className={onboardingStyles.brushTitleImage}
                src="/assets/brand/title-login.webp"
                alt="로그인"
                width={600}
                height={219}
              />
            )}
          </h1>
        </div>
        <SejongMessage
          className={styles.verticalGuide}
          title={t('로그인 코드를 입력해 주세요')}
          src={'/assets/figma/fc462.png'}
          vertical={true}
          characterWidth={200}
          characterHeight={319.6}
        />
        <Panel className={styles.narrowPanel} data-node-id="67:833" data-name="block">
          <div className={onboardingStyles.codeField} data-node-id="67:834" data-name="field">
            <p className={styles.controlLabel} data-node-id="67:835">
              {t('로그인 코드')}
            </p>
            <CodeField
              className={onboardingStyles.codeInput}
              data-node-id="67:836"
              data-name="input"
            />
          </div>
        </Panel>
      </div>
      <div className={styles.footer} data-node-id="67:847" data-name="cta">
        <Button
          className={styles.primaryButton}
          data-node-id="67:848"
          data-name="버튼/주"
          variant="primary"
          data-action="버튼/주"
          aria-label={t('들어가기')}
          disabled={pending}
          aria-busy={pending}
          onClick={handleContinue}
        >
          <p className={styles.primaryButtonText} data-node-id="I67:848;19:41">
            {pending ? t('확인 중…') : t('들어가기')}
          </p>
        </Button>
      </div>
    </div>
  )
}
