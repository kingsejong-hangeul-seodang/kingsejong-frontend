import { useSession } from '@/app/useSession'
import styles from '@/components/BrushTitle.module.css'

type Art = { src: string; width: number; height: number; alt?: string }

// 붓글씨 제목 그림 (public/assets/brand/title-*.webp). 한국어(ko)·영어(en) 그림이 따로 있다
const brushTitles: Record<string, { text: string; ko: Art; en: Art }> = {
  login: {
    text: '로그인',
    ko: { src: '/assets/brand/title-login.webp', width: 600, height: 219 },
    en: { src: '/assets/brand/title-login-en.webp', alt: 'Login', width: 420, height: 192 },
  },
  jamo: {
    text: '자모 도감',
    ko: { src: '/assets/brand/title-jamo.webp', width: 656, height: 192 },
    en: {
      src: '/assets/brand/title-jamo-en.webp',
      alt: 'Consonant and Vowel Guide',
      width: 2148,
      height: 192,
    },
  },
  records: {
    text: '쓰기 기록',
    ko: { src: '/assets/brand/title-records.webp', width: 648, height: 192 },
    en: {
      src: '/assets/brand/title-records-en.webp',
      alt: 'Writing Records',
      width: 1151,
      height: 192,
    },
  },
  mypage: {
    text: '마이페이지',
    ko: { src: '/assets/brand/title-mypage.webp', width: 760, height: 192 },
    en: { src: '/assets/brand/title-mypage-en.webp', alt: 'My Page', width: 613, height: 192 },
  },
  levelup: {
    text: '레벨 업!',
    ko: { src: '/assets/brand/title-levelup.webp', width: 521, height: 192 },
    en: { src: '/assets/brand/title-levelup-en.webp', alt: 'Level Up!', width: 645, height: 192 },
  },
}

export function BrushTitle({
  name,
  size = 'page',
  align = 'start',
  className = '',
}: {
  name: 'login' | 'jamo' | 'records' | 'mypage' | 'levelup'
  size?: 'page' | 'hero'
  align?: 'start' | 'center'
  className?: string
}) {
  const { preferences } = useSession()
  const title = brushTitles[name]!
  const art = preferences.language === 'English' ? title.en : title.ko
  return (
    <h1 className={`${styles.title} ${className}`} data-size={size} data-align={align}>
      <img src={art.src} alt={art.alt ?? title.text} width={art.width} height={art.height} />
    </h1>
  )
}
