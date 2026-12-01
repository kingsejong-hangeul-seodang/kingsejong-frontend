import { useSession } from '@/app/useSession'
import { useUiText } from '@/app/useUiText'
import styles from '@/components/BrushTitle.module.css'

// 붓글씨 제목 그림 (public/assets/brand/title-*.webp). 영어일 때는 같은 뜻을 동국체 글자로 쓴다
const brushTitles = {
  login: { src: '/assets/brand/title-login.webp', text: '로그인', width: 600, height: 219 },
  jamo: { src: '/assets/brand/title-jamo.webp', text: '자모 도감', width: 656, height: 192 },
  records: { src: '/assets/brand/title-records.webp', text: '쓰기 기록', width: 648, height: 192 },
  mypage: { src: '/assets/brand/title-mypage.webp', text: '마이페이지', width: 760, height: 192 },
  growth: {
    src: '/assets/brand/title-growth.webp',
    text: '내 킹세종의 성장',
    width: 1096,
    height: 192,
  },
  levelup: { src: '/assets/brand/title-levelup.webp', text: '레벨 업!', width: 521, height: 192 },
} as const

export function BrushTitle({
  name,
  size = 'page',
  align = 'start',
  className = '',
}: {
  name: keyof typeof brushTitles
  size?: 'page' | 'hero'
  align?: 'start' | 'center'
  className?: string
}) {
  const t = useUiText()
  const { preferences } = useSession()
  const title = brushTitles[name]
  return (
    <h1 className={`${styles.title} ${className}`} data-size={size} data-align={align}>
      {preferences.language === 'English' ? (
        t(title.text)
      ) : (
        <img src={title.src} alt={title.text} width={title.width} height={title.height} />
      )}
    </h1>
  )
}
