import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { assignStroke } from '../src/components/writing/inkGeometry.ts'
import { feedbackMarks, retryCellIndexes } from '../src/data/writingFeedback.ts'
import type { WritingDraft } from '../src/data/writingTypes.ts'
import { createStrokeReplay, strokeProgress } from '../src/data/strokeReplay.ts'
import type { ReferenceStroke } from '../src/api/api.ts'

test('replay draws the reference in order and completes both sides before the next cell', () => {
  const reference: ReferenceStroke[] = [
    { order: 1, role: 'cho', jamo: 'ㅂ', points: [[0, 0]] },
    { order: 2, role: 'cho', jamo: 'ㅂ', points: [[0, 1]] },
    { order: 3, role: 'jung', jamo: 'ㅗ', points: [[1, 1]] },
  ]
  const ink = [
    { image: '', written: true, strokes: [{ points: [[1, 1, 0, 0.5]] }] },
    { image: '', written: true, strokes: Array.from({ length: 4 }, () => ({ points: [] })) },
  ] satisfies WritingDraft['cells']
  const timeline = createStrokeReplay(ink, [reference, reference])
  assert.deepEqual(timeline, {
    user: [[0], [3, 4, 5, 6]],
    answer: [
      [0, 1, 2],
      [3, 4, 5],
    ],
    length: 7,
  })
  assert.deepEqual(strokeProgress(timeline.answer[0]!, 0.5), [0.5, 0, 0])
  assert.deepEqual(strokeProgress(timeline.user[0]!, 2.5), [1])
  assert.deepEqual(strokeProgress(timeline.answer[0]!, 2.5), [1, 1, 0.5])
  assert.deepEqual(strokeProgress(timeline.answer[0]!, timeline.length), [1, 1, 1])

  const aligned = createStrokeReplay(
    ink,
    [reference, reference],
    [
      { mark: 'char', targetIndex: 0 },
      { mark: 'none', targetIndex: 1, cellIndex: 0 },
      { mark: 'char', cellIndex: 1 },
    ],
  )
  assert.deepEqual(aligned, {
    user: [[3], [6, 7, 8, 9]],
    answer: [
      [0, 1, 2],
      [3, 4, 5],
    ],
    length: 10,
  })
})

test('crossing a cell boundary assigns the stroke to the majority cell and ignores outside points', () => {
  const cells = ['a', 'b'].map((id, index) => ({
    id,
    bounds: { left: index * 100, top: 0, width: 100, height: 100 },
  }))
  assert.deepEqual(
    assignStroke(
      [
        [80, 10, 0, 0.25],
        [125, 25, 10, 0.5],
        [150, 50, 30, 0.7],
        [250, 10, 40, 0.6],
      ],
      cells,
      'a',
    ),
    {
      id: 'b',
      points: [
        [72, 72, 10, 0.5],
        [144, 144, 30, 0.7],
      ],
    },
  )
  assert.equal(assignStroke([[250, 10, 0, 0.5]], cells, 'a'), undefined)
})

test('intermediate results mark only the wrong syllable and advanced summary hides character errors', () => {
  const grade = JSON.parse(
    readFileSync(new URL('./fixtures/grade_response_intermediate.json', import.meta.url), 'utf8'),
  )
  const draft: WritingDraft = {
    source: 'write-mid',
    stage: 'mid',
    target: '보고 싶었어',
    grade,
    cells: grade.cells.map(() => ({ image: '', written: false, strokes: [] })),
  }
  assert.deepEqual(retryCellIndexes(draft), [2, 3, 4])
  assert.deepEqual(feedbackMarks(draft), ['none', 'none', 'char', 'none', 'none'])
  assert.deepEqual(feedbackMarks(draft, true), ['none', 'none', 'char', 'none', 'none'])
  grade.engineVersion = '0.1.0-stub'
  assert.deepEqual(feedbackMarks(draft), ['none', 'none', 'char', 'none', 'none'])
  assert.deepEqual(retryCellIndexes(draft), [2, 3, 4])

  const advanced = { ...draft, stage: 'pro' as const }
  assert.equal(
    feedbackMarks(advanced).every((mark) => mark === 'none'),
    true,
  )
  assert.deepEqual(retryCellIndexes(advanced), [])

  grade.engineVersion = 'local-demo-stub'
  assert.deepEqual(retryCellIndexes(draft), [])
})

test('results highlight only the stroke error when letters and spacing are correct', () => {
  const grade = JSON.parse(
    readFileSync(new URL('./fixtures/grade_response_beginner.json', import.meta.url), 'utf8'),
  )
  const draft: WritingDraft = {
    source: 'write-beginner',
    stage: 'beginner',
    target: '바다',
    grade,
    cells: grade.cells.map(() => ({ image: '', written: false, strokes: [] })),
  }
  for (const stage of ['beginner', 'mid', 'pro'] as const) {
    assert.deepEqual(feedbackMarks({ ...draft, stage }), ['none', 'stroke'])
  }
})
