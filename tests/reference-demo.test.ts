import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parseGuideFont } from '../src/features/learning/reference/guideFont.ts'
import { donggukFontName } from '../src/features/learning/reference/reference.ts'

// 정답 획은 서버에서 받는다. 프론트에는 초보 회색 가이드용 동국체 글꼴만 둔다
test('the public Dongguk guide font is a valid WOFF with glyph bounds', () => {
  const dir = 'public/data/dongguk'
  const guide = parseGuideFont(JSON.parse(readFileSync(`${dir}/guide-font.json`, 'utf8')))
  assert.equal(guide.font, donggukFontName)
  assert.equal(readFileSync(`${dir}/guide-font.woff`).toString('ascii', 0, 4), 'wOFF')
  for (const char of '가나다한글ㅎ') assert.ok(guide.bounds[char])
})
