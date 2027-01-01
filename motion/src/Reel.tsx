import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'

// A slot-machine reel of the studio's stance. One term rests in the window,
// then the reel spins on and decelerates until a term sits exactly in the
// window, where it simply stops: no overshoot, no bounce back. Random
// order, never a visible neighbour, a new term every two seconds.

export const TERMS = ['Gutes Design', 'Zuhören', 'Verstehen', 'Maßgeschneidert', 'Wirkung']

export const FPS = 30
export const HOLD = 15 // frames a term rests in the window (0.5 s)
const SPIN = 45 // frames of one spin, slowing to a stop (1.5 s): a new term every 2 s
const N = TERMS.length

// A long, fixed "random" run of spins. Each spin passes one full turn and
// then lands 2 or 3 items further on (7 or 8 items in all), so the new term is never one of the
// two neighbours already visible above and below the window. The offsets
// add up to whole turns, so after the run the reel shows the same term
// again; the run is long (about 3 min), so the loop point almost never shows.
const STEPS = 90
const OFFSETS: number[] = (() => {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const k = Array.from({ length: STEPS }, () => (rnd() < 0.5 ? 2 : 3))
  let sum = k.reduce((a, b) => a + b, 0)
  for (let i = 0; sum % N !== 0; i++) if (k[i] === 2) { k[i] = 3; sum++ }
  return k.map((x) => N + x)
})()
// reel position at the start of each step, and the frame each step starts
const POS: number[] = [0]
const AT: number[] = [0]
for (const travel of OFFSETS) {
  POS.push(POS[POS.length - 1] + travel)
  AT.push(AT[AT.length - 1] + HOLD + SPIN)
}
export const DURATION = AT[STEPS]

// Quick to get going, then a long, even slow-down that reaches zero speed
// exactly on the target: the way a real reel runs out. Never past 1.
const runOut = Easing.bezier(0.3, 0, 0.15, 1)

export type ReelProps = { compact: boolean }

// The reel's position in items at a given frame
function positionAt(frame: number) {
  const f = ((frame % DURATION) + DURATION) % DURATION
  let step = 0
  while (AT[step + 1] <= f) step++
  const local = f - AT[step]
  const from = POS[step]
  if (local < HOLD) return from
  const spin = AT[step + 1] - AT[step] - HOLD
  const t = interpolate(local - HOLD, [0, spin], [0, 1], { easing: runOut, extrapolateRight: 'clamp' })
  return from + t * (POS[step + 1] - from)
}

export const Reel = ({ compact }: ReelProps) => {
  const frame = useCurrentFrame()
  const { height } = useVideoConfig()
  const p = positionAt(frame)
  const speed = Math.abs(p - positionAt(frame - 1)) // items per frame

  const fontSize = compact ? 104 : 156
  const itemH = fontSize * 1.18
  // the blur follows the speed all the way down to zero, so the word comes
  // to rest sharp without a visible switch from blurred to crisp
  const blur = Math.min(compact ? 9 : 12, speed * (compact ? 11 : 15))
  const center = height / 2

  const first = Math.floor(p) - 2
  const items = []
  for (let i = first; i <= first + 5; i++) {
    const d = i - p // distance from the window, in items
    const near = Math.max(0, 1 - Math.abs(d)) // 1 in the window, 0 one item away
    const opacity = Math.max(0, 1 - Math.abs(d) * 0.82)
    const term = TERMS[((i % TERMS.length) + TERMS.length) % TERMS.length]
    // cream in the window, easing to the muted tone as it moves away
    const r = Math.round(147 + (240 - 147) * near)
    const g = Math.round(129 + (228 - 129) * near)
    const b = Math.round(108 + (210 - 108) * near)
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: center - itemH / 2 + d * itemH,
          height: itemH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize,
          fontWeight: 500,
          letterSpacing: '-0.035em',
          whiteSpace: 'nowrap',
          color: `rgb(${r}, ${g}, ${b})`,
          opacity,
        }}
      >
        {term}
      </div>,
    )
  }

  const mask = `linear-gradient(to bottom, transparent ${center - itemH * 1.15}px, #000 ${center - itemH * 0.5}px, #000 ${center + itemH * 0.5}px, transparent ${center + itemH * 1.15}px)`

  return (
    <AbsoluteFill style={{ fontFamily: '"Helvetica Neue", Inter, -apple-system, "Segoe UI", Arial, sans-serif' }}>
      <AbsoluteFill
        style={{
          WebkitMaskImage: mask,
          maskImage: mask,
          // always on (also at 0 px), so the layer never switches mid-stop
          filter: `blur(${blur.toFixed(2)}px)`,
          willChange: 'filter',
        }}
      >
        {items}
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
