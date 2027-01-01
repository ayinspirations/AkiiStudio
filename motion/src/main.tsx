// Mounts the Remotion reel into the homepage's "Haltung" panel:
//   <div class="reel-slot" data-remotion="haltung"></div>
// Built with `npm run build` into /assets/motion/ (see README.md).
import { createRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Player, PlayerRef } from '@remotion/player'
import { DURATION, FPS, Reel } from './Reel'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

document.querySelectorAll<HTMLElement>('[data-remotion="haltung"]').forEach((el) => {
  // Phones get a squarer composition so the words stay large
  const compact = window.innerWidth < 761
  const size = compact ? { w: 900, h: 900 } : { w: 1600, h: 680 }
  el.classList.add('is-ready')
  const player = createRef<PlayerRef>()
  createRoot(el).render(
    <Player
      ref={player}
      component={Reel}
      inputProps={{ compact }}
      durationInFrames={DURATION}
      fps={FPS}
      compositionWidth={size.w}
      compositionHeight={size.h}
      style={{ width: '100%', height: '100%' }}
      autoPlay={!reduced && !document.documentElement.classList.contains('paged')}
      loop
      controls={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />,
  )

  // The reel runs only while its panel is on screen: it starts once the
  // panel has arrived and stops as soon as a glide elsewhere begins.
  // Rendering it during a glide cost the phone the frames the glide needed.
  if (reduced) return
  const panels = [...document.querySelectorAll('[data-panel]')]
  const own = panels.indexOf(el.closest('[data-panel]') as Element)
  document.addEventListener('panel-target', (e) => {
    if ((e as CustomEvent<number>).detail !== own) player.current?.pause()
  })
  document.addEventListener('panel-landed', (e) => {
    if ((e as CustomEvent<number>).detail === own) player.current?.play()
  })
})
