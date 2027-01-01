import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'

// A slot-machine reel of the studio's stance. One term rests in the window,
// then the reel spins on and decelerates until the next term sits exactly in
// the window, where it simply stops: no overshoot, no bounce back. Five
// terms, a new one every two seconds, and the last step lands on the first
// term again, so the loop is seamless.

export const TERMS = ['Gutes Design', 'Zuhören', 'Verstehen', 'Maßgeschneidert', 'Wirkung']

export const FPS = 30
export const HOLD = 18 // frames a term rests in the window (0.6 s)
export const SPIN = 42 // frames of one spin, slowing to a stop (1.4 s) — a new term every 2 s
export const STEP = HOLD + SPIN
export const DURATION = STEP * TERMS.length
// One step moves the reel by a full turn plus one item: 6 ≡ 1 (mod 5), so
// the terms arrive in order while the spin passes every other term.
const TRAVEL = TERMS.length + 1

// Quick to get going, then a long, even slow-down that reaches zero speed
// exactly on the target: the way a real reel runs out. Never past 1.
const runOut = Easing.bezier(0.3, 0, 0.15, 1)

export type ReelProps = { compact: boolean }

// The reel's position in items at a given frame
function positionAt(frame: number) {
  const f = ((frame % DURATION) + DURATION) % DURATION
  const step = Math.floor(f / STEP)
  const local = f - step * STEP
  const base = step * TRAVEL
  if (local < HOLD) return base
  const t = interpolate(local - HOLD, [0, SPIN], [0, 1], { easing: runOut, extrapolateRight: 'clamp' })
  return base + t * TRAVEL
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
