import type { GradeResponse, ReferenceStroke } from '../api/api'
import type { SubmittedCell } from './writingTypes'

export const strokeReplayStepMs = 700

export function createStrokeReplay(
  ink: readonly SubmittedCell[],
  references: readonly ReferenceStroke[][],
  alignment?: GradeResponse['alignment'],
) {
  const user: number[][] = ink.map(() => [])
  const answer: number[][] = references.map(() => [])
  let length = 0

  function addCell(userIndex: number | null, answerIndex: number | null) {
    const userCount = userIndex == null ? 0 : (ink[userIndex]?.strokes.length ?? 0)
    const answerCount = answerIndex == null ? 0 : (references[answerIndex]?.length ?? 0)
    // Both sides start together, and the next cell waits for the longer side.
    if (userIndex != null && user[userIndex])
      user[userIndex] = Array.from({ length: userCount }, (_, index) => length + index)
    if (answerIndex != null && answer[answerIndex])
      answer[answerIndex] = Array.from({ length: answerCount }, (_, index) => length + index)
    length += Math.max(userCount, answerCount)
  }

  if (alignment?.length) {
    const usedInk = new Set<number>()
    const usedAnswer = new Set<number>()
    for (const { cellIndex, targetIndex } of alignment) {
      const i = cellIndex != null && !usedInk.has(cellIndex) ? cellIndex : null
      const j = targetIndex != null && !usedAnswer.has(targetIndex) ? targetIndex : null
      if (i != null) usedInk.add(i)
      if (j != null) usedAnswer.add(j)
      addCell(i, j)
    }
    user.forEach((_, i) => {
      if (!usedInk.has(i)) addCell(i, null)
    })
    answer.forEach((_, j) => {
      if (!usedAnswer.has(j)) addCell(null, j)
    })
  } else {
    for (let i = 0; i < Math.max(user.length, answer.length); i++)
      addCell(i < user.length ? i : null, i < answer.length ? i : null)
  }
  return { user, answer, length }
}

export function strokeProgress(slots: readonly number[], position: number) {
  return slots.map((step) => Math.min(1, Math.max(0, position - step)))
}
