import { useUiText } from '@/app/useUiText'
import { homeScreen } from '@/app/learningFlow'
import { navigate } from '@/app/router'
import { useSession } from '@/app/useSession'
import { contentById, practiceContents } from '@/data/content'
import { catalogId, catalogKey, useCatalogList } from '@/hooks/useCatalog'

export function useNextContent() {
  const t = useUiText()
  const { contentId, draft, preferences, practiceTarget, selectContent, notify } = useSession()
  const current = draft?.contentId === contentId ? draft.catalogContent : undefined
  const fromCatalog = catalogId(contentId) !== null
  const mode = fromCatalog ? (current?.mode ?? preferences.mode) : contentById(contentId).mode
  const nextId = current?.nextContentId
  const stage = draft?.stage ?? preferences.stage
  const { data: items } = useCatalogList(
    mode,
    stage,
    fromCatalog && nextId != null && !practiceTarget && mode !== 'basic',
  )
  const returnsHome = !practiceTarget && fromCatalog && nextId == null
  const label = t(practiceTarget ? '다른 자모 고르기' : returnsHome ? '홈으로' : '다음 글 쓰기')
  function goNext() {
    notify('')
    if (practiceTarget) {
      navigate('dogam')
      return
    }
    if (fromCatalog) {
      if (nextId == null) {
        navigate(homeScreen(mode))
        return
      }
      const thumbnail = items?.find((item) => item.id === nextId)?.thumbnailUrl
      selectContent(catalogKey(nextId), thumbnail)
    } else {
      const choices = practiceContents(mode, stage)
      selectContent(
        choices[(choices.findIndex((item) => item.id === contentId) + 1) % choices.length]!.id,
      )
    }
    navigate(`write-${stage}`)
  }
  return { goNext, label, mode, returnsHome }
}
