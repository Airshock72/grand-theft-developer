const TRIES = 3
const STALL_MS = 10000

// Reads the whole file. Gives up when no data arrives for a while, so a stuck download can be retried.
async function download(url: string, signal: AbortSignal) {
  const attempt = new AbortController()
  const stop = () => attempt.abort()
  signal.addEventListener('abort', stop)
  let timer = setTimeout(stop, STALL_MS)
  try {
    const response = await fetch(url, { signal: attempt.signal })
    if (!response.ok || !response.body) throw new Error(`Video: ${response.status}`)
    const reader = response.body.getReader()
    const parts: Array<BlobPart> = []
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      parts.push(value)
      clearTimeout(timer)
      timer = setTimeout(stop, STALL_MS)
    }
    return new Blob(parts, { type: 'video/mp4' })
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', stop)
  }
}

// Plays the original file from memory: streaming it needs several requests, and one often got stuck
export function loadVideo(video: HTMLVideoElement, url: string) {
  const control = new AbortController()
  let objectUrl = ''
  const run = async () => {
    for (let i = 0; i < TRIES && !control.signal.aborted; i++) {
      try {
        const blob = await download(url, control.signal)
        if (control.signal.aborted) return
        objectUrl = URL.createObjectURL(blob)
        video.src = objectUrl
        return
      } catch {
        // Try again
      }
    }
    if (!control.signal.aborted) video.src = url
  }
  void run()
  return () => {
    control.abort()
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  }
}
