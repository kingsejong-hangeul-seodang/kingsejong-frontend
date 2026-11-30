import assert from 'node:assert/strict'
import test from 'node:test'
import {
  dramaCardText,
  dramaWorkFromThumbnail,
  songCardText,
} from '../src/features/home/mediaCardText.ts'

test('uses the K-pop credit and separates a recognized artist from the song title', () => {
  const title = '[MV] Zion.T(자이언티) _ Yanghwa BRDG(양화대교)'
  assert.deepEqual(songCardText(title, `자이언티 - ${title}`), {
    title: 'Yanghwa BRDG(양화대교)',
    artist: '자이언티',
  })
  const lyrics = '혁오(HYUKOH) - 위잉위잉 [가사/Lyrics]'
  assert.deepEqual(songCardText(lyrics, `혁오 - ${lyrics}`), { title: '위잉위잉', artist: '혁오' })
  assert.deepEqual(songCardText('연희동에서 - Zion.T', 'Zion.T - 연희동에서 - Zion.T'), {
    title: '연희동에서',
    artist: 'Zion.T',
  })
})

test('handles demo credits and preserves song text when the artist marker is ambiguous', () => {
  assert.deepEqual(songCardText('보고 싶었어', '하늘별 · 봄밤 편지'), {
    title: '보고 싶었어',
    artist: '하늘별',
  })
  assert.deepEqual(songCardText('A - B (Part 2)', ''), { title: 'A - B (Part 2)', artist: '' })
})

test('uses the registered drama name and moves the clip title below it', () => {
  const clip = '[이상한 변호사 우영우] 법정에 들어가는 영우'
  assert.deepEqual(dramaCardText(clip, `이상한 변호사 우영우 - ${clip}`), {
    title: '이상한 변호사 우영우',
    subtitle: '법정에 들어가는 영우',
  })
  assert.deepEqual(dramaCardText('서당의 봄', '서당의 봄 1화'), {
    title: '서당의 봄',
    subtitle: '1화',
  })
  assert.deepEqual(dramaCardText('늦은 밤에', '서당의 봄 · 3화'), {
    title: '서당의 봄',
    subtitle: '3화 · 늦은 밤에',
  })
  assert.deepEqual(dramaCardText('늦은 밤에', ''), { title: '', subtitle: '늦은 밤에' })
})

test('keeps the exact registered work name even when the source includes a different title', () => {
  assert.deepEqual(
    dramaCardText('새로 붙인 장면 제목', '이태원클라쓰 - 원래 유튜브 제목', [
      '이태원',
      '이태원클라쓰',
    ]),
    { title: '이태원클라쓰', subtitle: '새로 붙인 장면 제목' },
  )
  assert.deepEqual(dramaCardText('티저', '작품 2화 - 티저'), {
    title: '작품 2화',
    subtitle: '티저',
  })
})

test('uses the work name when a long video title is cut off or the source is missing', () => {
  const clipped = '(감히) 내 가치를 네가 정하지 마!! 내 인생은 이제 시작♨ 이태원 클'
  assert.deepEqual(dramaCardText(clipped, `이태원클라쓰 - ${clipped}라쓰`), {
    title: '이태원클라쓰',
    subtitle: clipped,
  })
  assert.deepEqual(dramaCardText(clipped, '', ['이태원클라쓰']), {
    title: '이태원클라쓰',
    subtitle: clipped,
  })
  assert.deepEqual(dramaCardText(clipped, '', ['이태원클라쓰', '이태원 클럽']), {
    title: '',
    subtitle: clipped,
  })
})

test('prefers the saved drama name even when both video title and source omit it', () => {
  const clip = '둘이 만나는 장면'
  assert.deepEqual(dramaCardText(clip, clip, ['다른 작품'], '이태원클라쓰'), {
    title: '이태원클라쓰',
    subtitle: clip,
  })
})

test('matches legacy clips only to an unambiguous work thumbnail', () => {
  const preview = 'https://i.ytimg.com/vi/Ka8gnRQrJNo/hqdefault.jpg'
  const thumbnail = 'https://img.youtube.com/vi/Ka8gnRQrJNo/mqdefault.jpg'
  const work = { name: '스타트업', imageUrl: preview }
  assert.equal(dramaWorkFromThumbnail(thumbnail, [work]), '스타트업')
  assert.equal(dramaWorkFromThumbnail(thumbnail, [work, { ...work, name: '다른 작품' }]), undefined)
  assert.deepEqual(dramaCardText('긴 영상 제목', '긴 영상 제목', ['스타트업']), {
    title: '',
    subtitle: '긴 영상 제목',
  })
})

test('uses the three confirmed drama names for their clips regardless of card order', () => {
  const titles = [
    '근데 여기서 더 어떻게 열심히 하니…?',
    '잔뜩 웅크린 박보영(미지)의 마음을 알아주는 유일한 사람, 할머니',
    '고마워요, 아저씨. 나에게 잘해준 이선균을 향한 이지은의 작별 인사',
  ]
  assert.deepEqual(
    titles.map((title) => dramaCardText(title, title).title),
    ['슬기로운 감빵생활', '미지의 서울', '나의 아저씨'],
  )
  assert.deepEqual(
    dramaCardText(
      '할머니를 만나는 장면',
      '',
      [],
      null,
      'https://i.ytimg.com/vi/LueDsE4R0gY/hqdefault.jpg',
    ),
    { title: '미지의 서울', subtitle: '할머니를 만나는 장면' },
  )
})
