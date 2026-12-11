import { gsap } from '@/lib/gsap'
import { heroMotion } from '@/lib/motion-tokens'

/**
 * An endless horizontal loop of identical items, as the reference builds with
 * GSAP's `horizontalLoop` helper (speed 1 = 100 px/s, 30 px gap). The rail
 * holds several copies of the same item; moving it by one item's width and
 * wrapping is seamless.
 *
 * The tween starts far into its repeats so a negative timeScale (scrolling up
 * reverses the marquee) never runs out of room.
 */
export function createMarqueeLoop(rail: HTMLElement, item: HTMLElement) {
  const distance = item.offsetWidth + heroMotion.marquee.gap
  const tween = gsap.fromTo(
    rail,
    { x: 0 },
    {
      x: -distance,
      duration: distance / heroMotion.marquee.pixelsPerSecond,
      ease: 'none',
      repeat: -1,
    },
  )
  tween.totalTime(tween.duration() * 1000)
  return tween
}

/**
 * The reference's scroll-velocity coupling (Observer.onChangeY): on each wheel
 * or scroll change, speed up to ±6.25 over 0.2 s, then settle back to ±1 over
 * 1 s after 0.3 s. The sign follows the scroll direction.
 */
export function boostMarquee(tween: gsap.core.Tween, direction: 1 | -1) {
  const { scale, rampIn, hold, settle } = heroMotion.marqueeBoost
  gsap
    .timeline({ defaults: { ease: 'none' } })
    .to(tween, { timeScale: scale * direction, duration: rampIn, overwrite: true })
    .to(tween, { timeScale: direction, duration: settle }, `+=${hold}`)
}
