import { useStrokeReference } from '@/hooks/useStudy'
import { donggukFontName } from './reference'
import { useGuideFont } from './guideFont'

// 정답 획은 늘 서버(GET /api/v1/reference/strokes → 엔진 정답 획 사전)에서 받는다.
// 프론트에 사본을 두면 엔진 사전이 바뀔 때 어긋나서(예: ㅍ 획순) 두지 않는다.
export function useAnswerStrokes(target: string) {
  const guide = useGuideFont()
  const remote = useStrokeReference(target)
  const remoteFont = remote.data?.font
  const remoteDongguk = remoteFont?.replace(/-/g, ' ').toUpperCase() === donggukFontName
  const dongguk = guide.data?.font === donggukFontName || remoteDongguk
  const strokes: Record<string, NonNullable<typeof remote.data>['items'][number]['strokes']> = {}
  // 가이드 글꼴이 동국체인데 서버가 다른 글꼴 획을 주면 겹쳐 그리지 않는다
  if (!dongguk || remoteDongguk)
    for (const item of remote.data?.items ?? [])
      if (item.strokes.length)
        strokes[item.char] = item.strokes.toSorted((first, second) => first.order - second.order)
  return {
    strokes,
    font: dongguk ? donggukFontName : remoteFont,
    loading: remote.loading,
    error: remote.error ?? '',
    retry: remote.error ? remote.retry : undefined,
  }
}
