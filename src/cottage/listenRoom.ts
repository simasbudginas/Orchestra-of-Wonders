import { useEffect, useRef, useState } from 'react'

export class Meter {
  pulse = 0
  level = 0
  interval = 0.6
  private last = -10
  private floor = 0.006
  private gaps: number[] = []
  private peak = 0
  sample(rms: number, time: number) {
    // Detect attacks above a moving noise floor. Only the last few pulse
    // intervals are needed for the median tempo, never a history of samples.
    if (rms > Math.max(0.008, this.floor * 1.48) && rms > this.peak * 1.12 && time - this.last > 0.26) {
      this.strike(time)
    }
    this.peak = Math.max(rms, this.peak * 0.82)
    this.floor += (rms - this.floor) * 0.075
    this.level = Math.min(1, Math.max(rms - 0.002, 0) * 10)
    this.pulse = Math.max(this.level * 0.6, 1 - (time - this.last) / 0.35)
  }
  strike(time: number) {
    const gap = time - this.last
    if (gap >= 0.27 && gap <= 1.3) {
      this.gaps.push(gap)
      if (this.gaps.length > 7) this.gaps.shift()
      const sorted = this.gaps.slice().sort((a, b) => a - b)
      this.interval = sorted[Math.floor(sorted.length / 2)]
    } else if (gap > 1.3) this.gaps = []
    this.last = time
    this.pulse = 1
  }
}

type Status = 'off' | 'asking' | 'on' | 'unavailable' | 'denied'
export function useRoomMic(blocked: boolean) {
  const meter = useRef(new Meter())
  const [status, setStatus] = useState<Status>('off')
  const session = useRef(0)
  const release = useRef<() => void>(() => {})
  function stop(next: Status = 'off') {
    session.current++
    release.current()
    release.current = () => {}
    meter.current = new Meter()
    setStatus(next)
  }
  useEffect(() => {
    function hidden() {
      if (document.hidden) stop()
    }
    function leave() {
      stop()
    }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', leave)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', leave)
      session.current++
      release.current()
    }
  }, [])
  useEffect(() => {
    if (blocked) stop()
  }, [blocked])
  async function start() {
    if (blocked || !navigator.mediaDevices?.getUserMedia || !window.AudioContext) return stop('unavailable')
    stop('asking')
    const id = session.current
    try {
      const ctx = new AudioContext()
      let frame = 0
      let stream: MediaStream | undefined
      release.current = () => {
        cancelAnimationFrame(frame)
        stream?.getTracks().forEach((track) => track.stop())
        void ctx.close().catch(() => {})
      }
      const resume = ctx.resume().catch(() => {})
      const capture = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false },
        video: false,
      })
      if (id !== session.current) {
        capture.getTracks().forEach((track) => track.stop())
        return
      }
      stream = capture
      stream.getAudioTracks()[0]?.addEventListener('ended', () => {
        if (id === session.current) stop('unavailable')
      })
      await resume
      if (id !== session.current) return
      if (ctx.state !== 'running') return stop('unavailable')
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      // There is deliberately no connection to an audio output.
      ctx.createMediaStreamSource(stream).connect(analyser)
      const buffer = new Float32Array(analyser.fftSize)
      function sample() {
        if (id !== session.current) return
        analyser.getFloatTimeDomainData(buffer)
        let sum = 0
        for (const v of buffer) sum += v * v
        meter.current.sample(Math.sqrt(sum / buffer.length), ctx.currentTime)
        frame = requestAnimationFrame(sample)
      }
      setStatus('on')
      sample()
    } catch (error) {
      if (id === session.current)
        stop(error instanceof DOMException && error.name === 'NotAllowedError' ? 'denied' : 'unavailable')
    }
  }
  return { start, stop, status, meter }
}
