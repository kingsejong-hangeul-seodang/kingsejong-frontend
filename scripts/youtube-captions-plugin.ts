import { execFile } from 'node:child_process'
import { access } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import type { Plugin } from 'vite'

const execute = promisify(execFile)
const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

export function youtubeCaptionsPlugin(): Plugin {
  return {
    name: 'local-youtube-captions',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__youtube-captions', async (req, res) => {
        const send = (status: number, text: string) => {
          res.writeHead(status, {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
          })
          res.end(text)
        }

        const host = req.headers.host ?? ''
        const origin = req.headers.origin
        if (
          !loopbackAddresses.has(req.socket.remoteAddress ?? '') ||
          !/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host) ||
          (origin !== `http://${host}` && origin !== `https://${host}`)
        ) {
          send(403, '로컬 등록 도구에서만 자막을 가져올 수 있어요.')
          return
        }
        if (req.method !== 'POST') {
          send(405, '등록 도구의 자막 불러오기 버튼을 사용해 주세요.')
          return
        }
        const videoId = new URLSearchParams(req.url?.split('?')[1]).get('videoId') ?? ''
        if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
          send(400, '유튜브 영상 ID를 확인해 주세요.')
          return
        }

        const script = join(homedir(), 'kingsejong-data', 'youtube-captions.py')
        try {
          await access(script)
        } catch {
          send(404, '이 PC의 kingsejong-data 폴더에 youtube-captions.py가 없어요.')
          return
        }

        const windows = process.platform === 'win32'
        try {
          const { stdout } = await execute(
            windows ? 'py.exe' : 'python3',
            [...(windows ? ['-3'] : []), script, videoId],
            {
              encoding: 'utf8',
              env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
              maxBuffer: 1024 * 1024,
              timeout: 45_000,
              windowsHide: true,
            },
          )
          send(
            stdout.trim() ? 200 : 422,
            stdout.trim() || '이 영상에서 한국어 자막을 찾지 못했어요.',
          )
        } catch (error) {
          const failure = error as { code?: unknown; stderr?: unknown }
          if (typeof failure.stderr === 'string' && failure.stderr.includes('한국어 자막이 없는')) {
            send(422, '이 영상에 한국어 자막이 없어요.')
          } else if (failure.code === 'ENOENT') {
            send(503, '이 PC에서 Python을 실행할 수 없어요.')
          } else {
            send(502, '이 PC에서도 유튜브 자막을 가져오지 못했어요.')
          }
        }
      })
    },
  }
}
