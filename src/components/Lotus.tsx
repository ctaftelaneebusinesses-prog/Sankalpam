import { useEffect, useRef, useState } from 'react'
import type { MotionValue } from 'motion/react'
import { startLake } from '../lib/lakeGl'
import { startLotus, type LotusFrame } from '../lib/lotusGl'

/** Runs a WebGL scene on a canvas; reports when the device cannot. */
function useScene(start: (c: HTMLCanvasElement) => (() => void) | null, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const stop = start(canvas)
    if (!stop) { setFailed(true); return }
    const lost = () => setFailed(true)
    canvas.addEventListener('webglcontextlost', lost)
    return () => { canvas.removeEventListener('webglcontextlost', lost); stop() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return { ref, failed }
}
/** Glass lotus. Without WebGL a rendered still of the same flower takes its place. */
export default function Lotus({ progress, still, frame = 'solo' }: { progress?: MotionValue<number>; still: boolean; frame?: LotusFrame }) {
  const { ref, failed } = useScene((c) => startLotus(c, progress, still, frame), [progress, still, frame])
  return failed ? <img className={`lotusStill ${frame}`} src="/images/lotus-4.webp" alt="" /> : <canvas ref={ref} className="gl" aria-hidden="true" />
}
/** Misty hills and water, from night (0) to morning (1). */
export function Lake({ progress, still }: { progress?: MotionValue<number>; still: boolean }) {
  const { ref, failed } = useScene((c) => startLake(c, progress, still), [progress, still])
  return failed ? <img className="gl cover" src="/images/lake-night.webp" alt="" /> : <canvas ref={ref} className="gl" aria-hidden="true" />
}
