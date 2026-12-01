// 마지막 글자에 받침이 있는지 (이/가, 을/를 고르기). 한글 음절이 아니면 받침 없음으로 본다
export function hasFinalConsonant(word: string | undefined) {
  const last = word?.trim().at(-1)
  if (!last) return false
  const code = last.charCodeAt(0) - 0xac00
  return code >= 0 && code <= 11171 && code % 28 !== 0
}
