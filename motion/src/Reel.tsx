import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion'

// A slot-machine reel of the studio's stance. One term rests in the window,
// then the reel spins a full turn plus one and clicks onto the next term
// with a soft spring; the spin blurs with its speed. Five terms, one loop,
// and the last step lands on the first term again, so the loop is seamless.

export const TERMS = ['Gutes Design', 'Zuhören', 'Verstehen', 'Maßgeschneidert', 'Wirkung']

export const FPS = 30
export const HOLD = 48 // frames a term rests (1.6 s)
export const SPIN = 36 // frames of one spin and landing (1.2 s)
export const STEP = HOLD + SPIN
export const DURATION = STEP * TERMS.length
// One step moves the reel by a full turn plus one item: 6 ≡ 1 (mod 5), so
// the terms still arrive in order while the spin passes every other term.
const TRAVEL = TERMS.length + 1

export type ReelProps = { compact: boolean }

// The reel's position in items at a given frame
function positionAt(frame: number, fps: number) {
  const f = ((frame % DURATION) + DURATION) % DURATION
  const step = Math.floor(f / STEP)
  const local = f - step * STEP
  const base = step * TRAVEL
  if (local < HOLD) return base
  const t = spring({
    frame: local - HOLD,
    fps,
    durationInFrames: SPIN,
    config: { damping: 15, stiffness: 110, mass: 0.9 },
  })
  return base + t * TRAVEL
}

export const Reel = ({ compact }: ReelProps) => {
  const frame = useCurrentFrame()
  const { fps, width, height } = useVideoConfig()
  const p = positionAt(frame, fps)
  const speed = Math.abs(p - positionAt(frame - 1, fps)) // items per frame

  const fontSize = compact ? 104 : 156
  const itemH = fontSize * 1.18
  const blur = Math.min(compact ? 10 : 14, speed * (compact ? 14 : 20))
  const center = height * (compact ? 0.4 : 0.42)

  const first = Math.floor(p) - 2
  const items = []
  for (let i = first; i <= first + 5; i++) {
    const d = i - p // distance from the window, in items
    const opacity = Math.max(0, 1 - Math.abs(d) * 0.82)
    const term = TERMS[((i % TERMS.length) + TERMS.length) % TERMS.length]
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
          color: Math.abs(d) < 0.5 ? '#F0E4D2' : '#93816C',
          opacity,
        }}
      >
        {term}
      </div>,
    )
  }

  const line = { position: 'absolute' as const, left: width * 0.18, right: width * 0.18, height: 1, background: 'rgba(240, 228, 210, 0.16)' }

  return (
    <AbsoluteFill style={{ fontFamily: '"Helvetica Neue", Inter, -apple-system, "Segoe UI", Arial, sans-serif' }}>
      {/* the reel, masked at top and bottom like a slot window */}
      <AbsoluteFill
        style={{
          WebkitMaskImage: `linear-gradient(to bottom, transparent ${center - itemH * 1.15}px, #000 ${center - itemH * 0.5}px, #000 ${center + itemH * 0.5}px, transparent ${center + itemH * 1.15}px)`,
          maskImage: `linear-gradient(to bottom, transparent ${center - itemH * 1.15}px, #000 ${center - itemH * 0.5}px, #000 ${center + itemH * 0.5}px, transparent ${center + itemH * 1.15}px)`,
          filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        {items}
      </AbsoluteFill>
      {/* the payline: two hairlines framing the window */}
      <div style={{ ...line, top: center - itemH * 0.62 }} />
      <div style={{ ...line, top: center + itemH * 0.62 }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: center + itemH * 1.3,
          textAlign: 'center',
          fontSize: compact ? 34 : 30,
          lineHeight: 1.4,
          color: 'rgba(240, 228, 210, 0.62)',
          padding: compact ? '0 70px' : 0,
        }}
      >
        Wir hören zu, verstehen das eigentliche Problem – und bauen Lösungen, die genau passen.
      </div>
    </AbsoluteFill>
  )
}
