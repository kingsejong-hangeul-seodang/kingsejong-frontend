import assert from 'node:assert/strict'
import test from 'node:test'
import { answerMeaning, lineTranslation } from '../src/data/answerMeaning.ts'

const lines = [
  { text: '새벽 연희동에서', translation: 'At dawn, in Yeonhui-dong' },
  { text: '너를 기다려', translation: null },
]

test('쓸 글의 뜻이 있으면 그것을 쓴다', () => {
  assert.equal(answerMeaning({ meaning: 'dawn, daybreak', lines }, '새벽'), 'dawn, daybreak')
})

test('뜻이 없으면 그 글이 든 자막 줄 번역을 쓴다 (띄어쓰기 무시)', () => {
  assert.equal(answerMeaning({ meaning: '', lines }, '새벽연희동에서'), 'At dawn, in Yeonhui-dong')
})

test('둘 다 없으면 null', () => {
  assert.equal(answerMeaning({ meaning: null, lines }, '너를'), null)
  assert.equal(answerMeaning({}, '새벽'), null)
})

test('자막 줄 번역이 없으면 lineTranslation은 null (중수 뜻 칩을 보여 줄 때)', () => {
  assert.equal(lineTranslation({ lines: [] }, '내 가치를'), null)
  assert.equal(lineTranslation({ lines }, '새벽'), 'At dawn, in Yeonhui-dong')
})
