import assert from 'node:assert/strict'
import test from 'node:test'
import { hasFinalConsonant } from '../src/utils/korean.ts'

test('마지막 글자 받침으로 이/가를 고른다', () => {
  assert.equal(hasFinalConsonant('서당 입문'), true)
  assert.equal(hasFinalConsonant('집현전 학사'), false)
  assert.equal(hasFinalConsonant('킹세종'), true)
  assert.equal(hasFinalConsonant('Level'), false)
  assert.equal(hasFinalConsonant(undefined), false)
})
