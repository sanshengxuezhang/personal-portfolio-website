import { useEffect, useRef, useState } from 'react'
const recordings = { '森林的呼吸': '/app-demo/audio/forest-birds.mp3', '雷雨声': '/app-demo/audio/rain-thunder-close.mp3' }

// Locally generated noise: no external audio download or microphone access.
export function useNoise() {
  const graph = useRef(null)
  const request = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(25)
  const [error, setError] = useState('')
  const position = useRef(0)
  const activeKind = useRef(null)
  const stop = () => {
    request.current++
    if (graph.current) {
      position.current += Math.max(0, graph.current.context.currentTime - graph.current.started)
      graph.current.source.onended = null
      graph.current.source.stop()
      void graph.current.context.close()
      graph.current = null
    }
    setPlaying(false)
  }
  const play = async (kind = '白噪音') => {
    stop()
    const ticket = request.current
    if (activeKind.current !== kind || position.current >= 9.99) position.current = 0
    activeKind.current = kind
    try {
      const context = new AudioContext()
      const source = context.createBufferSource()
      let buffer = context.createBuffer(1, context.sampleRate * 10, context.sampleRate)
      if (recordings[kind]) {
        try {
          const response = await fetch(recordings[kind])
          if (!response.ok) throw new Error('Audio unavailable')
          buffer = await context.decodeAudioData(await response.arrayBuffer())
        } catch (error) { await context.close(); throw error }
        if (ticket !== request.current) { await context.close(); return }
      }
      const data = buffer.getChannelData(0)
      let low = 0, mid = 0
      for (let i = 0; !recordings[kind] && i < data.length; i++) {
        const t = i / context.sampleRate, n = Math.random() * 2 - 1
        low += .003 * (n - low); mid += .12 * (n - mid)
        let value = n * .25
        if (kind === '森林的呼吸') {
          const chirp = (center, pitch) => { const dt=t-center; return dt>0&&dt<.45 ? Math.sin(2*Math.PI*(pitch*dt+900*dt*dt))*Math.sin(Math.PI*dt/.45)**2 : 0 }
          // Overlapping calls at different pitches create a busier woodland chorus.
          value = low*2
          for (let bird = 0; bird < 3; bird++) {
            const interval = [1.05, 1.43, 1.81][bird]
            const phase = (t + bird*.37) % interval
            value += chirp(t-phase+.08, 1800+bird*650)*.24
            value += chirp(t-phase+.29, 2200+bird*550)*.18
          }
        } else if (kind === '风声') value = low*10*(.5+.25*Math.sin(t*1.8)+.2*Math.sin(t*.7)) + mid*.08
        else if (kind === '雷雨声') {
          let rumble = 0, crack = 0
          for (const strike of [1.4, 5.8]) {
            const elapsed = t-strike
            if (elapsed >= 0) {
              rumble += Math.min(1,elapsed/.035)*Math.exp(-elapsed*.85)
              crack += Math.min(1,elapsed/.008)*Math.exp(-elapsed*18)
            }
          }
          value=n*.12 + low*16*rumble + Math.sin(t*2*Math.PI*39)*rumble*.26 + mid*1.4*crack
        }
        else if (kind === '雨声入眠') value = n*.25+mid*.3
        else if (kind === '卧室听雨') value = mid*.7+low*2+Math.sin(t*2*Math.PI*850)*Math.exp(-((t%1.37)/.015))*.07
        else if (kind === '火车') { const beat=t%.55; value=low*5+mid*.25+Math.exp(-beat*45)*(n*.6+Math.sin(2*Math.PI*75*t)*.4)+Math.exp(-((t+.15)%.55)*55)*n*.35 }
        const fade=Math.min(1,t/.1,(10-t)/.25)
        data[i]=Math.max(-1,Math.min(1,value))*fade
      }
      source.buffer = buffer
      source.loop = false
      const filter = context.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = kind === '柔和噪音' ? 900 : 18000
      const gain = context.createGain()
      gain.gain.value = 0
      source.connect(filter).connect(gain).connect(context.destination)
      graph.current = { context, source, gain, started: context.currentTime }
      source.onended = () => { if(graph.current?.source===source){graph.current=null;position.current=10;setPlaying(false);void context.close()} }
      source.start(0, position.current)
      await context.resume()
      if (graph.current?.context !== context) return
      gain.gain.linearRampToValueAtTime(volume / 100 * (activeKind.current === '雷雨声' ? 0.85 : 0.3), context.currentTime + 0.15)
      setPlaying(true)
      setError('')
    } catch {
      stop()
      setError('播放未能启动，请再次点击播放。')
    }
  }
  useEffect(() => {
    const g = graph.current
    if (g) g.gain.gain.setTargetAtTime(volume / 100 * (activeKind.current === '雷雨声' ? 0.85 : 0.3), g.context.currentTime, 0.05)
  }, [volume])
  useEffect(() => () => {
    if (graph.current) {
      graph.current.source.stop()
      void graph.current.context.close()
    }
  }, [])
  return { playing, volume, setVolume, play, stop, error }
}
