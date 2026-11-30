const videoLabel = String.raw`(?:official\s+)?(?:m\/?v|music video|lyrics?|lyric video|가사(?:\s*\/\s*lyrics)?|뮤직비디오)`
const bracketedVideoLabel = new RegExp(
  String.raw`\[\s*${videoLabel}\s*\]|\(\s*${videoLabel}\s*\)`,
  'giu',
)

function comparableName(name: string) {
  return name
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

function matchesArtist(text: string, artist: string) {
  return [text, ...text.split(/[()（）]/u)].some((part) => comparableName(part) === artist)
}

function creditWithoutVideoTitle(title: string, source: string) {
  const suffix = ` - ${title}`
  return (source.endsWith(suffix) ? source.slice(0, -suffix.length) : source).trim()
}

export function songCardText(title: string, source: string) {
  const creditText = creditWithoutVideoTitle(title, source)
  const artist =
    creditText === source.trim() ? (creditText.split(/\s+[-·]\s+/u, 1)[0] ?? '') : creditText
  const cleanTitle = title.replace(bracketedVideoLabel, ' ').replace(/\s+/gu, ' ').trim()
  const parts = cleanTitle.split(/(\s+[-–—_|]\s+)/u)
  const credit = comparableName(artist)

  if (credit && parts.length > 1) {
    if (matchesArtist(parts[0]!, credit)) return { title: parts.slice(2).join(''), artist }
    if (matchesArtist(parts.at(-1)!, credit)) return { title: parts.slice(0, -2).join(''), artist }
  }

  return { title: cleanTitle || title, artist }
}

function dramaCredit(title: string, source: string) {
  const original = source.trim()
  const credit = creditWithoutVideoTitle(title, original)
  if (credit !== original || !title.trim()) return credit

  for (const match of original.matchAll(/\s+[-–—]\s+/gu)) {
    const clipTitle = original.slice(match.index + match[0].length)
    if (clipTitle && (clipTitle.startsWith(title) || title.startsWith(clipTitle))) {
      return original.slice(0, match.index).trim()
    }
  }
  return credit
}

function thumbnailKey(url: string | null) {
  const value = url?.trim()
  const videoId =
    /^https?:\/\/(?:i\d*\.ytimg\.com|img\.youtube\.com)\/(?:vi|vi_webp)\/([\w-]{11})\//i.exec(
      value ?? '',
    )?.[1]
  return videoId ? `youtube:${videoId}` : value
}

// Saved clips created before the content API included their registered work name.
const correctedDramaTitles = [
  ['잔뜩 웅크린 박보영(미지)의 마음을 알아주는', '미지의 서울'],
  ['고마워요, 아저씨. 나에게 잘해준 이선균을 향한', '나의 아저씨'],
  ['근데 여기서 더 어떻게 열심히 하니', '슬기로운 감빵생활'],
] as const

function correctedDramaWork(title: string, source: string, thumbnailUrl: string | null) {
  if (thumbnailKey(thumbnailUrl) === 'youtube:LueDsE4R0gY') return '미지의 서울'
  const videoTitles = [comparableName(title), comparableName(source)]
  return correctedDramaTitles.find(([prefix]) => {
    const normalized = comparableName(prefix)
    return videoTitles.some((value) => value.startsWith(normalized))
  })?.[1]
}

export function dramaWorkFromThumbnail(
  thumbnailUrl: string | null,
  works: readonly { name: string; imageUrl: string | null }[],
) {
  const key = thumbnailKey(thumbnailUrl)
  if (!key) return undefined
  const names = new Set(
    works.filter((work) => thumbnailKey(work.imageUrl) === key).map(({ name }) => name),
  )
  return names.size === 1 ? names.values().next().value : undefined
}

function workMentionedInTitle(title: string, workNames: readonly string[]) {
  const names = [...new Set(workNames)].sort((first, second) => second.length - first.length)
  const comparableTitle = comparableName(title)
  const fullName = names.find((name) => {
    const comparable = comparableName(name)
    return comparable.length >= 4 && comparableTitle.includes(comparable)
  })
  if (fullName) return fullName

  const ending = comparableName(title.trimEnd().match(/[가-힣]+(?:\s+[가-힣]+)*$/u)?.[0] ?? '')
  if (ending.length < 4) return undefined
  const matches = names.filter((name) => comparableName(name).startsWith(ending))
  return matches.length === 1 ? matches[0] : undefined
}

export function dramaCardText(
  title: string,
  source: string,
  workNames: readonly string[] = [],
  tasteName?: string | null,
  thumbnailUrl: string | null = null,
) {
  const credit = dramaCredit(title, source)

  const standaloneCredit = credit === source.trim()
  const [, legacyWork = credit, episode = ''] =
    (standaloneCredit ? /^(.*?)\s+(?:·\s*)?(\d+\s*화)$/u.exec(credit) : null) ?? []
  const prefixedWork = workNames
    .filter(
      (name) =>
        name &&
        standaloneCredit &&
        (credit.startsWith(`${name} - `) || credit.startsWith(`${name} · `)),
    )
    .sort((first, second) => second.length - first.length)[0]
  const registeredWork = [credit, legacyWork].find((name) => name && workNames.includes(name))
  const comparableWork = comparableName(legacyWork)
  const normalizedWork = comparableWork
    ? workNames.find((name) => comparableName(name) === comparableWork)
    : undefined
  const comparableTitle = comparableName(title)
  const sourceIsVideoTitle =
    !credit ||
    (standaloneCredit &&
      comparableTitle &&
      comparableWork &&
      (comparableTitle.startsWith(comparableWork) || comparableWork.startsWith(comparableTitle)))
  const work =
    correctedDramaWork(title, source, thumbnailUrl) ||
    tasteName?.trim() ||
    (registeredWork ??
      prefixedWork ??
      normalizedWork ??
      (sourceIsVideoTitle ? workMentionedInTitle(title, workNames) : undefined) ??
      (sourceIsVideoTitle && !episode ? '' : legacyWork))
  if (!work) return { title: '', subtitle: title }
  const scenePrefix = [`${work} - `, `[${work}]`].find((prefix) => title.startsWith(prefix))
  const scene = scenePrefix ? title.slice(scenePrefix.length).trim() : title
  const subtitle = [
    comparableName(work) === comparableWork ? episode : '',
    scene === work ? '' : scene,
  ]
    .filter(Boolean)
    .join(' · ')
  return { title: work, subtitle }
}
