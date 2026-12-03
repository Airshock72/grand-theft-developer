// 1.42s at 24 frames a second
export const FRAME_COUNT = 34
export const FPS = 24

const once = (video: HTMLVideoElement, event: string) => new Promise<void>((done, fail) => {
  const timer = setTimeout(() => fail(new Error(`Video: no ${event}`)), 10000)
  video.addEventListener(event, () => {
    clearTimeout(timer)
    done()
  }, { once: true })
})

// Reads every frame into memory. Seeking the original takes about 70ms a frame, too slow to scrub smoothly.
// Upright screens only keep the middle part they show, to save memory.
export async function readFrames(source: string, portrait: boolean, signal: AbortSignal) {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = source
  const frames: Array<ImageBitmap> = []
  try {
    await once(video, 'loadeddata')
    // iPhones only give seeked frames after a play()
    await video.play().then(() => video.pause()).catch(() => undefined)
    const { videoWidth: width, videoHeight: height } = video
    const cropWidth = portrait ? Math.round(height * 0.8) : width
    const left = Math.round((width - cropWidth) * 0.54)
    for (let i = 0; i < FRAME_COUNT && !signal.aborted; i++) {
      const seeked = once(video, 'seeked')
      video.currentTime = Math.min((i + 0.5) / FPS, video.duration - 0.01)
      await seeked
      frames.push(await createImageBitmap(video, left, 0, cropWidth, height))
    }
    if (signal.aborted) throw new Error('Stopped')
    return frames
  } catch (error) {
    frames.forEach((frame) => frame.close())
    throw error
  } finally {
    video.removeAttribute('src')
    video.load()
  }
}
