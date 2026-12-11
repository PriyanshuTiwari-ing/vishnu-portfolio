/**
 * Anime.js entry point. Anime.js is reserved for self-contained micro-interactions
 * and SVG work (path drawing, morphing, small looping details) where it is simpler
 * than GSAP. It must never animate an element that GSAP or Motion also animates.
 *
 * In React, create animations inside createScope({ root }) in an effect and call
 * scope.revert() on cleanup, the same discipline as gsap.context().
 */
export { animate, createScope, createTimeline, stagger, svg, utils } from 'animejs'
