import { useEffect, useRef } from 'react'

import { gsap } from '@/lib/gsap'

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

/*
 * Our own shader, written to behave like the reference's loader transition
 * (REFERENCE_ANALYSIS.md §3, read from its GPU trace): a #990000 plane whose
 * opacity is a bottom-to-top ramp plus three octaves of gradient noise
 * minus a threshold that climbs with uProgress, so the field dissolves
 * upward along a ragged front. The front carries a narrow glow (pow 8)
 * whose colour pulses between a dark maroon and an over-driven red, and the
 * plane has faint scanlines and grain. Noise, hashing and structure are ours.
 */
const FRAG = `precision highp float;
varying vec2 vUv;
uniform float uProgress; uniform float uTime; uniform vec2 uRes;
vec3 grad(vec3 p){
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
}
float corner(vec3 i, vec3 f, vec3 o){ return dot(grad(i + o), f - o); }
float gnoise(vec3 p){
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float z0 = mix(mix(corner(i, f, vec3(0,0,0)), corner(i, f, vec3(1,0,0)), u.x),
                 mix(corner(i, f, vec3(0,1,0)), corner(i, f, vec3(1,1,0)), u.x), u.y);
  float z1 = mix(mix(corner(i, f, vec3(0,0,1)), corner(i, f, vec3(1,0,1)), u.x),
                 mix(corner(i, f, vec3(0,1,1)), corner(i, f, vec3(1,1,1)), u.x), u.y);
  // x1.43 brings this noise to classic Perlin's spread (std 0.192 -> 0.274),
  // which the front's amplitudes assume.
  return mix(z0, z1, u.z) * 1.43;
}
void main(){
  vec2 c = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) + 0.5;
  float ramp = mix(-1.5, 1.5, c.y);
  float n = gnoise(vec3(c * 4.0, uTime * 0.15)) * 0.35
          + gnoise(vec3(c * 12.0, uTime * 0.3)) * 0.18
          + gnoise(vec3(c * 24.0, uTime * 0.5)) * 0.08;
  float d = ramp + n - mix(-3.0, 2.0, uProgress);
  float body = clamp(d, 0.0, 1.0);
  float rim = pow(clamp(1.0 - abs(d), 0.0, 1.0), 8.0) * min(uProgress, 1.0);
  // 0.3185 is #990000's red channel in linear light.
  vec3 glow = mix(vec3(0.25, 0.02, 0.02), vec3(0.3185 * 1.5, 0.0, 0.0), sin(uTime * 1.5) * 0.5 + 0.5);
  vec3 col = mix(vec3(0.6, 0.0, 0.0), glow * 6.5, rim);
  col += sin(gl_FragCoord.y * 2.5) * 0.02;
  col += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) * 0.02;
  gl_FragColor = vec4(col, max(body, rim));
}`

/** Shared with IntroLoader, which owns the clock and the burn tween. */
export interface BurnState {
  progress: number
  /** performance.now() when the intro started (uTime counts from here). */
  start: number
}

interface BurnCanvasProps {
  burn: BurnState
}

/**
 * Full-screen #990000 plane that burns away (reference §3). Plain WebGL, no
 * three.js, so the loader stays small. It only draws: IntroLoader runs the
 * timing from its own mount, so the burn starts on time even if this chunk
 * arrives late. Without WebGL the plane fades instead.
 */
export default function BurnCanvas({ burn }: BurnCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })

    if (!gl) {
      canvas.style.background = 'var(--color-blood)'
      const fade = () => {
        canvas.style.opacity = String(1 - burn.progress)
      }
      gsap.ticker.add(fade)
      return () => gsap.ticker.remove(fade)
    }

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      return shader
    }
    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(program)
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uProgress = gl.getUniformLocation(program, 'uProgress')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uRes = gl.getUniformLocation(program, 'uRes')
    gl.enable(gl.BLEND)
    // Same blending as the reference renderer: colour by alpha, alpha kept.
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    // The reference caps this canvas at DPR 1.25 (1 on phones).
    const resize = () => {
      const dpr = window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio, 1.25)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const render = () => {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uProgress, burn.progress)
      gl.uniform1f(uTime, (performance.now() - burn.start) / 1000)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gsap.ticker.add(render)

    return () => {
      gsap.ticker.remove(render)
      window.removeEventListener('resize', resize)
      gl.deleteProgram(program)
      gl.deleteBuffer(buffer)
    }
  }, [burn])

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />
}
