type MeaningSource = {
  meaning?: string | null
  lines?: readonly { text: string; translation?: string | null }[] | null
}

const compact = (text: string) => text.replace(/\s+/g, '')

// 쓸 글이 들어 있는 자막 줄의 번역 (없으면 null)
export function lineTranslation(source: MeaningSource, target: string) {
  const key = compact(target)
  if (!key) return null
  const line = source.lines?.find(
    (item) => item.translation?.trim() && compact(item.text).includes(key),
  )
  return line?.translation?.trim() ?? null
}

// 정답의 영어 뜻. 쓸 글 자체의 뜻(meaning)이 있으면 그것, 없으면 그 글이 들어 있는 자막 줄의 번역
export function answerMeaning(source: MeaningSource, target: string) {
  return source.meaning?.trim() || lineTranslation(source, target)
}
