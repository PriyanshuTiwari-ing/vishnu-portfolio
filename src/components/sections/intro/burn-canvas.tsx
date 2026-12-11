import { useEffect, useRef } from 'react'

import { gsap } from '@/lib/gsap'
import { introMotion } from '@/lib/motion-tokens'

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

// Our own dissolve: a blood-red field burns away from the bottom edge along a
// noise front with a brighter glowing rim (the reference's look, not its code).
const FRAG = `precision mediump float;
varying vec2 vUv;
uniform float uProgress; uniform float uTime; uniform vec2 uRes;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.0; a *= 0.5; } return v; }
void main(){
  vec2 uv = vUv; uv.x *= uRes.x / uRes.y;
  float n = fbm(uv * 3.0 + vec2(0.0, -uTime * 0.25));
  float front = uProgress * 1.6 - 0.3;
  float d = vUv.y + (n - 0.5) * 0.5 - front;
  float field = smoothstep(0.0, 0.06, d);
  float rim = smoothstep(0.14, 0.0, abs(d));
  vec3 col = mix(vec3(0.6, 0.0, 0.0), vec3(0.84, 0.02, 0.03), rim);
  float alpha = max(field, rim * 0.85) * (1.0 - smoothstep(0.96, 1.0, uProgress));
  gl_FragColor = vec4(col, alpha);
}`

interface BurnCanvasProps {
  onDone: () => void
}

/**
 * Full-screen red field that burns away (reference §3: transition shader,
 * starts at 2.9 s, 3 s power2.inOut). Plain WebGL, no three.js, so the loader
 * stays small. Without WebGL the field simply fades.
 */
export default function BurnCanvas({ onDone }: BurnCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  // The burn runs once per mount, whatever the parent re-renders.
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  }, [onDone])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const state = { progress: 0 }
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false })
    const tween = gsap.to(state, {
      progress: 1,
      ...introMotion.burn,
      delay: introMotion.burnAt,
      // As on the reference, the intro counts as played once the burn starts.
      onStart: () => sessionStorage.setItem(introMotion.storageKey, 'true'),
      onComplete: () => done.current(),
    })

    if (!gl) {
      const fade = gsap.to(canvas, { autoAlpha: 0, ...introMotion.burn, delay: introMotion.burnAt })
      canvas.style.background = 'var(--color-blood)'
      return () => {
        tween.kill()
        fade.kill()
      }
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
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    // The reference caps this canvas at DPR 1.25 (1 on phones).
    const resize = () => {
      const dpr = window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio, 1.25)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const start = performance.now()
    const render = () => {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uProgress, state.progress)
      gl.uniform1f(uTime, (performance.now() - start) / 1000)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gsap.ticker.add(render)

    return () => {
      tween.kill()
      gsap.ticker.remove(render)
      window.removeEventListener('resize', resize)
      gl.deleteProgram(program)
      gl.deleteBuffer(buffer)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />
}
